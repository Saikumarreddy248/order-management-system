from __future__ import annotations

from pathlib import Path
from datetime import datetime
from .config import STORAGE


def ensure_dirs(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)


def get_sessions_dir() -> Path:
    base = STORAGE.base_dir / STORAGE.sessions_dir_name
    ensure_dirs(base)
    return base


def new_session_dir(prefix: str | None = None) -> Path:
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    name = f"{prefix + '_' if prefix else ''}{ts}"
    session = get_sessions_dir() / name
    ensure_dirs(session)
    ensure_dirs(session / "screens")
    return session
