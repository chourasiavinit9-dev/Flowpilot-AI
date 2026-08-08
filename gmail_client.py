"""
Generic Gmail helpers: sending (used by all 3 workflows) and reading/labeling
a support inbox (used by the support triage workflow).
"""
import base64
from email.mime.text import MIMEText

import config


def send_email(gmail_service, to_email: str, subject: str, body: str):
    if not config.SEND_REAL_EMAILS:
        print(f"[DRY RUN] To: {to_email}\nSubject: {subject}\n{body}\n")
        return

    message = MIMEText(body)
    message["to"] = to_email
    message["subject"] = subject
    raw = base64.urlsafe_b64encode(message.as_bytes()).decode()
    gmail_service.users().messages().send(userId="me", body={"raw": raw}).execute()
    print(f"Email sent to {to_email}: {subject}")


def _get_label_id(gmail_service, label_name: str):
    labels = gmail_service.users().labels().list(userId="me").execute().get("labels", [])
    for label in labels:
        if label["name"] == label_name:
            return label["id"]
    return None


def get_labeled_messages(gmail_service, label_name: str, max_results: int = 10):
    """Returns list of {id, from, subject, body} for unread messages under a label."""
    label_id = _get_label_id(gmail_service, label_name)
    if not label_id:
        print(f"Label '{label_name}' not found — create it in Gmail first.")
        return []

    results = (
        gmail_service.users()
        .messages()
        .list(userId="me", labelIds=[label_id], maxResults=max_results)
        .execute()
    )
    messages = results.get("messages", [])

    parsed = []
    for m in messages:
        msg = gmail_service.users().messages().get(userId="me", id=m["id"], format="full").execute()
        headers = {h["name"]: h["value"] for h in msg["payload"].get("headers", [])}
        body = _extract_body(msg["payload"])
        parsed.append(
            {
                "id": m["id"],
                "from": headers.get("From", ""),
                "subject": headers.get("Subject", ""),
                "body": body,
            }
        )
    return parsed


def _extract_body(payload) -> str:
    if "parts" in payload:
        for part in payload["parts"]:
            if part.get("mimeType") == "text/plain":
                data = part["body"].get("data", "")
                if data:
                    return base64.urlsafe_b64decode(data).decode("utf-8", errors="ignore")
        return ""
    data = payload.get("body", {}).get("data", "")
    return base64.urlsafe_b64decode(data).decode("utf-8", errors="ignore") if data else ""


def mark_processed(gmail_service, message_id: str, from_label: str, to_label: str):
    from_id = _get_label_id(gmail_service, from_label)
    to_id = _get_label_id(gmail_service, to_label)
    body = {}
    if from_id:
        body.setdefault("removeLabelIds", []).append(from_id)
    if to_id:
        body.setdefault("addLabelIds", []).append(to_id)
    if body:
        gmail_service.users().messages().modify(userId="me", id=message_id, body=body).execute()
