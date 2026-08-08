"""
WORKFLOW 3: Customer Support Triage
Polls a Gmail label for new support emails, classifies issue type +
severity, decides whether it's safe to auto-resolve per policy, drafts
and sends a resolution email (with an optional goodwill credit), or
escalates to the human for anything outside policy bounds.
"""
import re

import config
import gemini_engine
import gmail_client
import sheets_client
import stripe_client

CLASSIFY_PROMPT_TEMPLATE = """You are triaging a customer support email for a freelance business.
Classify it into exactly one category from this list: {categories}
Also assess severity: "low", "medium", or "high" (high = angry customer, financial harm,
repeated issue, or legal/safety concern).

Email subject: {subject}
Email body: {body}

Respond as strict JSON, no markdown fences:
{{"category": "<one of the categories>", "severity": "<low/medium/high>", "summary": "<one sentence>"}}"""

RESOLUTION_PROMPT_TEMPLATE = """You are {your_name} from {your_business}, responding to a customer
support issue. Tone: empathetic, professional, solution-focused. Keep it under 120 words.
Issue category: {category}
Issue summary: {summary}
{credit_instruction}

Respond as strict JSON, no markdown fences:
{{"subject": "<subject line>", "body": "<email body>"}}"""


def _extract_email(from_header: str) -> str:
    match = re.search(r"<(.+?)>", from_header)
    return match.group(1) if match else from_header


def _severity_within_bound(severity: str, max_severity: str) -> bool:
    order = {"none": -1, "low": 0, "medium": 1, "high": 2}
    return order.get(severity, 2) <= order.get(max_severity, -1)


def process_support_inbox(sheets_service, gmail_service):
    messages = gmail_client.get_labeled_messages(gmail_service, config.SUPPORT_LABEL)
    if not messages:
        print("[Support Triage] No new support tickets.")
        return

    print(f"[Support Triage] Found {len(messages)} new ticket(s).")
    for msg in messages:
        from_email = _extract_email(msg["from"])
        classification = gemini_engine.classify(
            CLASSIFY_PROMPT_TEMPLATE.format(
                categories=", ".join(config.SUPPORT_CATEGORIES), subject=msg["subject"], body=msg["body"]
            ),
            fallback={"category": "other", "severity": "high", "summary": "Could not classify — escalate."},
        )
        category = classification.get("category", "other")
        severity = classification.get("severity", "high")
        summary = classification.get("summary", "")

        print(f"  Ticket {msg['id']}: {category}/{severity} — {summary}")

        rule = config.AUTO_RESOLVE_RULES.get(category, {"max_severity": "none", "credit_dollars": 0.0})
        can_auto_resolve = _severity_within_bound(severity, rule["max_severity"])

        if not can_auto_resolve:
            sheets_client.append_row(
                sheets_service, config.TAB_SUPPORT,
                [msg["id"], from_email, category, severity, summary, "escalated_to_human", 0],
            )
            gmail_client.mark_processed(gmail_service, msg["id"], config.SUPPORT_LABEL, config.SUPPORT_PROCESSED_LABEL)
            print("    -> Escalated to human (outside auto-resolve policy).")
            continue

        credit = min(rule.get("credit_dollars", 0.0), config.MAX_AUTO_CREDIT_DOLLARS)
        credit_instruction = (
            f"You are issuing a ${credit:.2f} goodwill credit — mention it in the email."
            if credit > 0 else "No credit is being issued — focus on the fix/explanation and apology."
        )

        resolution = gemini_engine.draft_email(
            RESOLUTION_PROMPT_TEMPLATE.format(
                your_name=config.YOUR_NAME, your_business=config.YOUR_BUSINESS,
                category=category, summary=summary, credit_instruction=credit_instruction,
            ),
            fallback_subject="We're on it",
            fallback_body=f"Hi, thanks for flagging this — we're looking into {summary} right away.",
        )

        gmail_client.send_email(gmail_service, from_email, resolution["subject"], resolution["body"])

        # NOTE: issue_credit requires a Stripe customer_id, not just an email.
        # In production, look up the Stripe customer by email first; omitted
        # here to keep the demo path simple and reliable.
        if credit > 0:
            print(f"    -> Would issue ${credit:.2f} credit (wire up customer lookup for live demo if time allows).")

        sheets_client.append_row(
            sheets_service, config.TAB_SUPPORT,
            [msg["id"], from_email, category, severity, summary, "auto_resolved", credit],
        )
        gmail_client.mark_processed(gmail_service, msg["id"], config.SUPPORT_LABEL, config.SUPPORT_PROCESSED_LABEL)
