from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image
import pytesseract

from ..utils.logging import setup_logger
from .stt import transcribe_audio
from .summarize import summarize_timeline

logger = setup_logger("agi.processing")


def process_session(session_dir: Path, stt_model: str = "base", llm_id: str = "tiny-llama", enable_ocr: bool = True) -> dict[str, Any]:
    screenshots = sorted((session_dir / "screenshots").glob("*.png"))
    audio_file = session_dir / "audio" / "audio.npy"
    events_file = session_dir / "events" / "timestamps.txt"

    timestamps = [int(x) for x in events_file.read_text().split()] if events_file.exists() else []

    ocr_results: list[dict[str, Any]] = []
    if enable_ocr:
        for img_path in screenshots[:50]:  # cap for speed
            try:
                img = Image.open(img_path)
                text = pytesseract.image_to_string(img)
            except Exception:
                text = ""
            ocr_results.append({"ts": int(img_path.stem), "ocr": text})

    transcript = ""
    if audio_file.exists():
        try:
            audio = np.load(audio_file)
            transcript = transcribe_audio(audio, model_size=stt_model)
        except Exception as e:
            logger.warning(f"STT failed: {e}")

    timeline = {
        "timestamps": timestamps,
        "ocr": ocr_results,
        "transcript": transcript,
    }

    summary, structured = summarize_timeline(timeline, llm_id=llm_id)
    out = {
        "summary": summary,
        "structured": structured,
        "stats": {
            "frames": len(screenshots),
            "ocr_items": len(ocr_results),
            "has_audio": audio_file.exists(),
        },
    }

    (session_dir / "processed.json").write_text(json.dumps(out, indent=2))
    return out
