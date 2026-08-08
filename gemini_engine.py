"""
The reusable core: one classify() function and one draft_email() function
that every workflow calls with different prompts/schemas. This is what
makes three workflows buildable in one time-boxed session instead of three.
"""
import json
import google.generativeai as genai

import config

genai.configure(api_key=config.GEMINI_API_KEY)


def _clean_json(text: str) -> str:
    return text.strip().replace("```json", "").replace("```", "").strip()


def classify(prompt: str, fallback: dict) -> dict:
    """
    Generic classification call. `prompt` must instruct the model to return
    strict JSON. Returns `fallback` if parsing fails, so a bad LLM response
    never crashes a workflow — it just falls back to the safest option
    (typically 'escalate to human').
    """
    model = genai.GenerativeModel(config.GEMINI_MODEL)
    response = model.generate_content(prompt)
    try:
        return json.loads(_clean_json(response.text))
    except (json.JSONDecodeError, AttributeError):
        return fallback


def draft_email(prompt: str, fallback_subject: str, fallback_body: str) -> dict:
    """
    Generic email drafting call. `prompt` must instruct the model to return
    strict JSON: {"subject": ..., "body": ...}.
    """
    model = genai.GenerativeModel(config.GEMINI_MODEL)
    response = model.generate_content(prompt)
    try:
        result = json.loads(_clean_json(response.text))
        if "subject" in result and "body" in result:
            return result
    except (json.JSONDecodeError, AttributeError):
        pass
    return {"subject": fallback_subject, "body": fallback_body}
