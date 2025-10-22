from __future__ import annotations

import time
from dataclasses import dataclass
from pathlib import Path
from typing import Iterator

import mss
from PIL import Image

from .schemas import ScreenEvent


@dataclass
class ScreenCaptureResult:
    event: ScreenEvent
    image_path: Path


def capture_screenshots(session_dir: Path, fps: int = 1, image_format: str = "png") -> Iterator[ScreenCaptureResult]:
    interval = 1.0 / max(1, fps)
    with mss.mss() as sct:
        monitor = sct.monitors[1]
        while True:
            start = time.monotonic()
            img = sct.grab(monitor)
            img_pil = Image.frombytes("RGB", img.size, img.rgb)
            ts_ms = int(time.time() * 1000)
            file_path = session_dir / "screens" / f"screen_{ts_ms}.{image_format}"
            img_pil.save(file_path)
            event = ScreenEvent(
                t=time.monotonic(),
                path=str(file_path),
                width=img.width,
                height=img.height,
            )
            yield ScreenCaptureResult(event=event, image_path=file_path)
            elapsed = time.monotonic() - start
            sleep_for = max(0.0, interval - elapsed)
            time.sleep(sleep_for)
