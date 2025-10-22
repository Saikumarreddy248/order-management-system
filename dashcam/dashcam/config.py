from __future__ import annotations

from pathlib import Path
from dataclasses import dataclass


@dataclass(frozen=True)
class StorageConfig:
    base_dir: Path = Path.cwd() / "dashcam_data"
    sessions_dir_name: str = "sessions"
    max_sessions: int = 20
    max_total_gb: float = 5.0


@dataclass(frozen=True)
class CaptureConfig:
    screenshots_fps: int = 1  # frames per second for screenshots
    screenshot_format: str = "png"
    audio_sample_rate: int = 16000
    audio_channels: int = 1
    audio_dtype: str = "float32"


STORAGE = StorageConfig()
CAPTURE = CaptureConfig()
