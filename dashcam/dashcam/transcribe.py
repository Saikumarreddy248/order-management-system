from __future__ import annotations

import json
import wave
from pathlib import Path
from typing import Optional


def ensure_vosk_model(model_name: str = "vosk-model-small-en-us-0.15") -> Optional[Path]:
    """Ensure a Vosk model exists under ~/.cache/dashcam; return path or None.

    If model folder does not exist, attempt to download and extract the small EN model.
    """
    import os
    import tarfile
    import urllib.request

    cache_dir = Path(os.path.expanduser("~/.cache/dashcam"))
    cache_dir.mkdir(parents=True, exist_ok=True)
    model_dir = cache_dir / model_name
    if model_dir.exists():
        return model_dir

    url = f"https://alphacephei.com/vosk/models/{model_name}.zip"
    zip_path = cache_dir / f"{model_name}.zip"
    try:
        urllib.request.urlretrieve(url, zip_path)
    except Exception:
        return None

    # Extract zip using Python stdlib
    import zipfile

    try:
        with zipfile.ZipFile(zip_path, 'r') as z:
            z.extractall(cache_dir)
        zip_path.unlink(missing_ok=True)
    except Exception:
        return None

    if model_dir.exists():
        return model_dir
    return None


def transcribe_session_audio(session_dir: Path, model_dir: Optional[Path] = None) -> Path | None:
    """Transcribe WAV files within session_dir using Vosk. Writes transcript.jsonl.

    Returns path to transcript file or None if unavailable.
    """
    try:
        import vosk  # type: ignore
    except Exception:
        return None

    if model_dir is None:
        model_dir = ensure_vosk_model()
    if model_dir is None or not model_dir.exists():
        return None

    model = vosk.Model(str(model_dir))
    transcript_path = session_dir / "transcript.jsonl"

    wav_files = sorted(session_dir.glob("audio_*.wav"))
    with transcript_path.open("w", encoding="utf-8") as out:
        for wf in wav_files:
            with wave.open(str(wf), "rb") as w:
                if w.getnchannels() != 1 or w.getsampwidth() != 2:
                    # Vosk expects mono 16-bit; skip incompatible files
                    continue
                rec = vosk.KaldiRecognizer(model, w.getframerate())
                while True:
                    data = w.readframes(4000)
                    if len(data) == 0:
                        break
                    rec.AcceptWaveform(data)
                final = json.loads(rec.FinalResult())
                out.write(json.dumps({
                    "file": wf.name,
                    "text": final.get("text", ""),
                }))
                out.write("\n")
    return transcript_path
