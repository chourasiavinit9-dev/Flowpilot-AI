"""
FreelancerOps configuration. Fill in before running.
All three workflows (cold outreach, payment chasing, support triage)
share this single config and the same core engine.
"""

# --- Gemini ---
GEMINI_API_KEY = "PASTE_YOUR_GEMINI_API_KEY_HERE"
GEMINI_MODEL = "gemini-1.5-flash"

# --- Google Sheets (single spreadsheet, multiple tabs act as tables) ---
SPREADSHEET_ID = "PASTE_YOUR_SHEET_ID_HERE"
TAB_LEADS = "Leads"                 # cold outreach queue
TAB_INVOICES = "Invoices"           # payment chasing ledger
TAB_SUPPORT = "SupportLog"          # support ticket audit trail

# --- Gmail ---
YOUR_NAME = "Alex"                  # used in email sign-offs
YOUR_BUSINESS = "Alex Freelance Design"
SUPPORT_LABEL = "Support"           # Gmail label the agent polls for new tickets
SUPPORT_PROCESSED_LABEL = "Support/AutoHandled"
SEND_REAL_EMAILS = False            # False = print/draft instead of sending automatically

# --- Stripe (test mode) ---
STRIPE_API_KEY = "PASTE_YOUR_STRIPE_TEST_SECRET_KEY_HERE"

# ============================================================
# WORKFLOW 1: COLD OUTREACH POLICY
# ============================================================
ICP_CRITERIA = """
Ideal client: needs freelance design/dev work, budget-aware but not
lowest-bidder shoppers, project scope between $500-$10,000, clear
description of what they need (not vague inquiries).
"""
MIN_FIT_SCORE_TO_SEND = 6   # out of 10; below this, flag for human review instead of auto-sending

# ============================================================
# WORKFLOW 2: PAYMENT CHASING POLICY
# ============================================================
ESCALATION_TIERS = [
    {"name": "gentle", "days_overdue": 3, "tone": "friendly reminder, assume oversight"},
    {"name": "firm", "days_overdue": 10, "tone": "clear and direct, restate terms"},
    {"name": "final", "days_overdue": 20, "tone": "formal final notice, mention late fee"},
]
LATE_FEE_PERCENT = 0.02          # applied only at final tier
LATE_FEE_CAP_DOLLARS = 100.0     # never charge more than this regardless of invoice size

# ============================================================
# WORKFLOW 3: CUSTOMER SUPPORT POLICY
# ============================================================
SUPPORT_CATEGORIES = ["delivery_delay", "software_glitch", "billing_issue", "refund_request", "other"]

# Auto-resolve rules: (category, max_severity) the agent may resolve without a human.
# Anything not matching gets escalated.
AUTO_RESOLVE_RULES = {
    "delivery_delay": {"max_severity": "medium", "credit_dollars": 10.0},
    "software_glitch": {"max_severity": "medium", "credit_dollars": 0.0},  # apology + fix note, no credit
    "billing_issue": {"max_severity": "low", "credit_dollars": 0.0},
    "refund_request": {"max_severity": "none", "credit_dollars": 0.0},  # always escalate refunds to human
    "other": {"max_severity": "none", "credit_dollars": 0.0},
}
MAX_AUTO_CREDIT_DOLLARS = 25.0   # hard ceiling regardless of rule above
