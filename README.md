# FreelancerOps 🤖✉️
**One autonomous email agent, three real business functions:** cold outreach, payment collection, and customer support — all sharing the same trustworthy core engine (classify → decide → draft → send → verify → log).

## Why one engine, not three separate bots
Every workflow here is the same shape: a situation comes in, gets classified, a policy decides what's safe to do autonomously, Gemini drafts the language, Gmail sends it, and a Sheet logs the outcome. `gemini_engine.py` and `sheets_client.py`/`gmail_client.py` are shared — each `workflows/*.py` file is thin because it only defines *what's different* (the prompt, the policy, the trigger). This is also your strongest architecture talking point to judges: one audited decision core, three business-critical use cases, not three fragile one-off scripts.

## Setup (~30–40 min, do this first — shared across all three workflows)

### 1. Install
```bash
pip install -r requirements.txt
```

### 2. Google Cloud
Enable **Sheets API** and **Gmail API**, download OAuth `credentials.json` into the project root, get a **Gemini API key** from aistudio.google.com/apikey.

### 3. Stripe (test mode — free)
Sign up at stripe.com, stay in test mode, copy your test secret key into `config.py`. Create 2-3 test customers and invoices in the Stripe dashboard with due dates in the past (for the payment-chasing demo).

### 4. Google Sheet — one spreadsheet, three tabs
- **`Leads`**: `Timestamp | Name | Email | Company | What They Need | Status | Fit Score | Notes`
- **`Invoices`**: `Invoice ID | Client | Email | Amount | Days Overdue | Tier | Stripe Status | Late Fee Applied` (this tab is written by the agent, not read — Stripe is the source of truth for invoices)
- **`SupportLog`**: `Message ID | From | Category | Severity | Summary | Resolution | Credit Issued`

### 5. Gmail label
In Gmail, create a label called `Support`. Any email you manually apply this label to becomes a "ticket" the agent will pick up.

### 6. Configure `config.py`
Fill in `GEMINI_API_KEY`, `SPREADSHEET_ID`, `STRIPE_API_KEY`, and your name/business. Set `SEND_REAL_EMAILS = False` while testing to avoid sending real mail, flip to `True` before the live demo.

## 4-Hour Timebox (even split, as decided)

| Time | Task |
|---|---|
| 0:00–0:40 | Shared setup above (Cloud, Stripe, Sheet, Gmail label, config) |
| 0:40–1:40 | **Cold Outreach**: add 3-4 test rows to `Leads` tab, run `python main.py leads`, debug fit scoring + email drafting |
| 1:40–2:40 | **Payment Chasing**: create test invoices in Stripe with past due dates, run `python main.py invoices`, verify tier selection + late fee logic |
| 2:40–3:40 | **Support Triage**: label 3-4 test emails (delivery delay, software glitch, a refund request that should escalate), run `python main.py support`, verify auto-resolve vs. escalate logic |
| 3:40–4:00 | Full run (`python main.py`), rehearse demo script, record backup video |

**If you're behind schedule at any checkpoint**, cut scope, don't cut polish — better to demo 2 workflows working perfectly than 3 working shakily. Support Triage is the most novel (cut it last); Cold Outreach's "research" step is simplified to reading the lead's own form input rather than live web lookup specifically to keep it reliable under time pressure — don't add scraping back in.

## Demo script
1. **Cold Outreach**: submit a fake lead live → show the agent scoring fit and sending a personalized pitch, and one deliberately low-fit lead getting flagged instead of spammed — this is your "bounded autonomy" proof point.
2. **Payment Chasing**: show a Stripe test invoice overdue by 12 days → agent sends the "firm" tier reminder → mark it paid in the Stripe dashboard mid-demo → next run shows it's no longer chased (VERIFY step, live).
3. **Support Triage**: label a "my order was late" email → agent auto-resolves with an apology + credit. Then label a "I want a refund" email → agent escalates instead of auto-resolving — say out loud: "refunds always go to a human, that's a policy line the agent won't cross on its own."
4. Close by showing the three Sheet tabs as one unified audit trail — every autonomous action, one place, timestamped.

## Files
- `config.py` — all keys + the three workflows' policies in one place
- `gemini_engine.py`, `sheets_client.py`, `gmail_client.py`, `stripe_client.py` — shared core
- `workflows/cold_outreach.py`, `workflows/payment_chaser.py`, `workflows/support_triage.py` — the three thin workflow modules
- `main.py` — run all three, or one at a time via `python main.py leads|invoices|support`

## Security/safety notes worth stating to judges
- Every category has a hard-coded ceiling the LLM cannot override: fit-score threshold before a cold email sends, escalation-tier gating before a late fee applies, severity/category bounds before a support ticket auto-resolves, and refunds are **never** auto-approved.
- Gemini only ever controls *language*; every money- or policy-affecting decision lives in plain, auditable Python.
- Every autonomous action is logged with a reason before it happens, not just its outcome.
