"""
WORKFLOW 2: Payment Delay Chasing
Checks Stripe for open invoices, decides the escalation tier based on days
overdue, drafts a tone-matched reminder, sends it, applies a late fee at
the final tier, and verifies resolution by re-checking Stripe status.
"""
from datetime import datetime, timezone

import config
import gemini_engine
import gmail_client
import sheets_client
import stripe_client

REMINDER_PROMPT_TEMPLATE = """You are {your_name} from {your_business}, writing a payment reminder
email. Tone instruction: {tone}. Keep it under 100 words, be professional, state the amount owed
(${amount}) and days overdue ({days_overdue}), and a clear next step.

Client: {client_name}

Respond as strict JSON, no markdown fences:
{{"subject": "<subject line>", "body": "<email body>"}}"""


def _select_tier(days_overdue: int):
    selected = None
    for tier in config.ESCALATION_TIERS:
        if days_overdue >= tier["days_overdue"]:
            selected = tier
    return selected


def process_overdue_invoices(sheets_service, gmail_service):
    invoices = stripe_client.list_open_invoices()
    if not invoices:
        print("[Payment Chasing] No open invoices.")
        return

    print(f"[Payment Chasing] Found {len(invoices)} open invoice(s).")
    for invoice in invoices:
        due_date = invoice.due_date
        if not due_date:
            continue
        days_overdue = (datetime.now(timezone.utc) - datetime.fromtimestamp(due_date, tz=timezone.utc)).days
        if days_overdue < config.ESCALATION_TIERS[0]["days_overdue"]:
            continue  # not yet overdue enough to act

        tier = _select_tier(days_overdue)
        if not tier:
            continue

        amount = invoice.amount_due / 100
        client_email = invoice.customer_email or ""
        client_name = invoice.customer_name or client_email

        print(f"  Invoice {invoice.id}: {client_name}, ${amount:.2f}, {days_overdue}d overdue -> tier={tier['name']}")

        reminder = gemini_engine.draft_email(
            REMINDER_PROMPT_TEMPLATE.format(
                your_name=config.YOUR_NAME, your_business=config.YOUR_BUSINESS,
                tone=tier["tone"], amount=f"{amount:.2f}", days_overdue=days_overdue, client_name=client_name,
            ),
            fallback_subject=f"Payment reminder: Invoice {invoice.id}",
            fallback_body=f"Hi {client_name}, this is a reminder that ${amount:.2f} is {days_overdue} days overdue.",
        )
        gmail_client.send_email(gmail_service, client_email, reminder["subject"], reminder["body"])

        late_fee_applied = False
        if tier["name"] == "final":
            fee = min(amount * config.LATE_FEE_PERCENT, config.LATE_FEE_CAP_DOLLARS)
            stripe_client.apply_late_fee(invoice.id, fee)
            late_fee_applied = True

        # VERIFY: re-check status right after acting (won't have changed yet,
        # but this is where the daily poll loop picks up the resolution later)
        status = stripe_client.get_invoice_status(invoice.id)

        sheets_client.append_row(
            sheets_service, config.TAB_INVOICES,
            [invoice.id, client_name, client_email, amount, days_overdue, tier["name"], status, late_fee_applied],
        )
