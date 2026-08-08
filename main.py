"""
FreelancerOps main entry point.

Run all three workflows:
    python main.py

Run just one (useful for demoing/debugging individually):
    python main.py leads
    python main.py invoices
    python main.py support
"""
import sys

import auth
from workflows import cold_outreach, payment_chaser, support_triage


def run_all():
    sheets_service, gmail_service = auth.get_services()

    print("\n=== FreelancerOps run starting ===")

    print("\n--- Cold Outreach ---")
    cold_outreach.process_new_leads(sheets_service, gmail_service)

    print("\n--- Payment Chasing ---")
    payment_chaser.process_overdue_invoices(sheets_service, gmail_service)

    print("\n--- Support Triage ---")
    support_triage.process_support_inbox(sheets_service, gmail_service)

    print("\n=== FreelancerOps run complete ===")


def run_single(workflow_name: str):
    sheets_service, gmail_service = auth.get_services()
    if workflow_name == "leads":
        cold_outreach.process_new_leads(sheets_service, gmail_service)
    elif workflow_name == "invoices":
        payment_chaser.process_overdue_invoices(sheets_service, gmail_service)
    elif workflow_name == "support":
        support_triage.process_support_inbox(sheets_service, gmail_service)
    else:
        print(f"Unknown workflow: {workflow_name}. Use: leads | invoices | support")


if __name__ == "__main__":
    if len(sys.argv) > 1:
        run_single(sys.argv[1])
    else:
        run_all()
