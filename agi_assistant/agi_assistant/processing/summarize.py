from __future__ import annotations

from typing import Any, Tuple

# For offline summarization, you could integrate a small local model via transformers
# Here we produce heuristic summaries and a structured timeline schema

def summarize_timeline(timeline: dict[str, Any], llm_id: str = "tiny-llama") -> Tuple[str, dict[str, Any]]:
    transcript = timeline.get("transcript", "")
    ocr_texts = [item.get("ocr", "") for item in timeline.get("ocr", [])]
    ocr_preview = " ".join(t.strip() for t in ocr_texts[:5] if t).strip()

    summary_parts = []
    if transcript:
        summary_parts.append(f"Heard speech: {transcript[:120]}...")
    if ocr_preview:
        summary_parts.append(f"On-screen text included: {ocr_preview[:120]}...")
    if not summary_parts:
        summary_parts.append("Observed desktop activity with limited visible text.")

    structured = {
        "events": [
            {
                "type": "observation",
                "ts": timeline.get("timestamps", [None])[0],
                "text": ocr_preview[:200] if ocr_preview else None,
                "speech": transcript[:200] if transcript else None,
            }
        ],
        "candidates": [
            {
                "name": "open_app_and_type",
                "steps": [
                    {"action": "press", "keys": ["super"]},
                    {"action": "type", "text": "app name"},
                    {"action": "press", "keys": ["enter"]},
                ],
                "confidence": 0.3,
            }
        ],
    }
    return " ".join(summary_parts), structured
