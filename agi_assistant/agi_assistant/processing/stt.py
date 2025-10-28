from __future__ import annotations

import numpy as np

# Minimal stub that can be upgraded to Faster-Whisper / WhisperX

def transcribe_audio(audio: np.ndarray, model_size: str = "base") -> str:
    # Placeholder: perform naive VAD-less chunk pass
    # In real use, integrate faster-whisper or vosk
    duration_s = audio.shape[0] / 16000.0
    return f"[stub transcript] {duration_s:.1f}s of audio captured"
