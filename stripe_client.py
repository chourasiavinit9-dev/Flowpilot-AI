"""
Stripe helpers (test mode). Used by payment_chaser (invoice status, late fees)
and support_triage (issuing small goodwill credits).
"""
import stripe
import config

stripe.api_key = config.STRIPE_API_KEY


def list_open_invoices():
    """Returns Stripe invoice objects with status 'open' (unpaid)."""
    invoices = stripe.Invoice.list(status="open", limit=50)
    return invoices.data


def get_invoice_status(invoice_id: str) -> str:
    invoice = stripe.Invoice.retrieve(invoice_id)
    return invoice.status  # 'open', 'paid', 'void', 'uncollectible'


def apply_late_fee(invoice_id: str, amount_dollars: float):
    """Adds a one-off invoice item for the late fee (test mode)."""
    invoice = stripe.Invoice.retrieve(invoice_id)
    stripe.InvoiceItem.create(
        customer=invoice.customer,
        amount=int(amount_dollars * 100),
        currency="usd",
        description="Late payment fee",
    )
    print(f"Applied ${amount_dollars:.2f} late fee to invoice {invoice_id}")


def issue_credit(customer_id: str, amount_dollars: float, reason: str):
    """Issues a customer balance credit (test mode) — used for support goodwill credits."""
    stripe.Customer.create_balance_transaction(
        customer_id,
        amount=-int(amount_dollars * 100),  # negative = credit to customer
        currency="usd",
        description=reason,
    )
    print(f"Issued ${amount_dollars:.2f} credit to {customer_id}: {reason}")
