from __future__ import annotations

import time
from pathlib import Path
from typing import Optional

import numpy as np
from mss import mss
from PIL import Image

try:
    import sounddevice as sd
except Exception:  # pragma: no cover
    sd = None  # type: ignore

from ..utils.logging import setup_logger


logger = setup_logger("agi.capture")


def capture_session(session_dir: Path, duration: int, fps: int = 3, audio: bool = False) -> None:
    """Capture screenshots at FPS and optional raw audio WAV chunks.

    Outputs under session_dir:
      screenshots/ts.png
      audio/ts.npy (float32 PCM chunks)
      events/timestamps.txt (frame timestamps)
    """
    session_dir.mkdir(parents=True, exist_ok=True)
    shots = session_dir / "screenshots"
    audio_dir = session_dir / "audio"
    events = session_dir / "events"
    shots.mkdir(exist_ok=True)
    audio_dir.mkdir(exist_ok=True)
    events.mkdir(exist_ok=True)

    timestamps = []
    interval = 1.0 / max(1, fps)
    end_time = time.time() + duration

    samplerate = 16000
    audio_buffer: list[np.ndarray] = []
    stream = None

    if audio and sd is not None:
        try:
            stream = sd.InputStream(samplerate=samplerate, channels=1, dtype="float32")
            stream.start()
        except Exception as e:
            logger.warning(f"Audio capture unavailable: {e}")
            stream = None

    with mss() as sct:
        monitor = sct.monitors[1]
        while time.time() < end_time:
            t0 = time.time()
            frame = sct.grab(monitor)
            img = Image.frombytes("RGB", frame.size, frame.rgb)
            ts = int(t0 * 1000)
            img.save(shots / f"{ts}.png")
            timestamps.append(ts)

            if stream is not None:
                try:
                    audio_chunk, _ = stream.read(int(samplerate * interval))
                    audio_buffer.append(audio_chunk.copy())
                except Exception:
                    pass

            dt = time.time() - t0
            sleep_for = max(0.0, interval - dt)
            time.sleep(sleep_for)

    # Persist timestamps
    (events / "timestamps.txt").write_text("\n".join(map(str, timestamps)))

    # Persist audio
    if audio_buffer:
        arr = np.concatenate(audio_buffer, axis=0)
        np.save(audio_dir / "audio.npy", arr)
