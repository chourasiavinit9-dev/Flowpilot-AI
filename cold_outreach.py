"""
WORKFLOW 1: Cold Outreach
Reads new lead rows from the Leads tab, scores fit against the ICP,
drafts a personalized pitch, and sends it — fully autonomous for
qualified leads.

Leads sheet columns: Timestamp | Name | Email | Company | What They Need | Status | Fit Score | Notes
"""
import config
import gemini_engine
import gmail_client
import sheets_client

COL_NAME, COL_EMAIL, COL_COMPANY, COL_NEED, COL_STATUS, COL_FIT, COL_NOTES = 1, 2, 3, 4, 5, 6, 7

FIT_PROMPT_TEMPLATE = """You are qualifying an inbound freelance lead against this ICP:
{icp}

Lead details:
- Name: {name}
- Company: {company}
- What they need: {need}

Respond as strict JSON, no markdown fences:
{{"fit_score": <int 0-10>, "reasoning": "<one sentence>"}}"""

PITCH_PROMPT_TEMPLATE = """You are {your_name} from {your_business}, writing a warm, professional
first outreach email to a qualified lead. Keep it short (under 120 words), reference their
specific need, propose a concrete next step (a 15-min call), and sign off with your name.
Do not sound like a template — be specific to what they described.

Lead: {name} at {company}
What they need: {need}

Respond as strict JSON, no markdown fences:
{{"subject": "<subject line>", "body": "<email body>"}}"""


def process_new_leads(sheets_service, gmail_service):
    rows = sheets_client.get_rows(sheets_service, config.TAB_LEADS)
    new_leads = [
        (i + 2, row) for i, row in enumerate(rows)
        if len(row) <= COL_STATUS or not row[COL_STATUS].strip()
    ]

    if not new_leads:
        print("[Cold Outreach] No new leads.")
        return

    print(f"[Cold Outreach] Found {len(new_leads)} new lead(s).")
    for row_num, row in new_leads:
        name = row[COL_NAME] if len(row) > COL_NAME else ""
        email = row[COL_EMAIL] if len(row) > COL_EMAIL else ""
        company = row[COL_COMPANY] if len(row) > COL_COMPANY else ""
        need = row[COL_NEED] if len(row) > COL_NEED else ""

        fit = gemini_engine.classify(
            FIT_PROMPT_TEMPLATE.format(icp=config.ICP_CRITERIA, name=name, company=company, need=need),
            fallback={"fit_score": 0, "reasoning": "Could not evaluate — flagged for manual review."},
        )
        fit_score = fit.get("fit_score", 0)
        print(f"  {name} ({company}): fit_score={fit_score} — {fit.get('reasoning')}")

        if fit_score < config.MIN_FIT_SCORE_TO_SEND:
            sheets_client.update_row(
                sheets_service, config.TAB_LEADS, row_num, "F", "H",
                ["needs_review", fit_score, fit.get("reasoning", "")],
            )
            continue

        pitch = gemini_engine.draft_email(
            PITCH_PROMPT_TEMPLATE.format(
                your_name=config.YOUR_NAME, your_business=config.YOUR_BUSINESS,
                name=name, company=company, need=need,
            ),
            fallback_subject=f"Following up on your project at {company}",
            fallback_body=f"Hi {name}, I'd love to help with what you described. Can we set up a quick call?",
        )

        gmail_client.send_email(gmail_service, email, pitch["subject"], pitch["body"])
        sheets_client.update_row(
            sheets_service, config.TAB_LEADS, row_num, "F", "H",
            ["sent", fit_score, fit.get("reasoning", "")],
        )
