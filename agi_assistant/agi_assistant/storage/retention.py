from __future__ import annotations

import re
import time
from dataclasses import dataclass
from pathlib import Path

from ..utils.config import AppConfig


@dataclass
class Policy:
    days: int
    recent_hours: int
    granularity_hours: int


_DEF = Policy(days=14, recent_hours=24, granularity_hours=4)


def parse_policy(s: str | None) -> Policy:
    if not s:
        return _DEF
    # format "14d:24h:4h"
    m = re.fullmatch(r"(\d+)d:(\d+)h:(\d+)h", s)
    if not m:
        return _DEF
    d, r, g = map(int, m.groups())
    return Policy(days=d, recent_hours=r, granularity_hours=g)


def apply_retention(cfg: AppConfig) -> None:
    policy = parse_policy(cfg.retention_policy)
    root = Path(cfg.data_root) / "sessions"
    now = time.time()
    cutoff_days = now - policy.days * 86400
    for session in root.glob("*"):
        if not session.is_dir():
            continue
        # delete orphan tmp
        tmp = session / "tmp"
        if tmp.exists():
            for f in tmp.glob("**/*"):
                try:
                    f.unlink(missing_ok=True)
                except Exception:
                    pass
        # prune screenshots by granularity beyond recent_hours
        shots = session / "screenshots"
        if not shots.exists():
            continue
        for img in sorted(shots.glob("*.png")):
            try:
                ts_ms = int(img.stem)
            except ValueError:
                continue
            ts = ts_ms / 1000.0
            if ts < cutoff_days:
                img.unlink(missing_ok=True)
                continue
            age_h = (now - ts) / 3600.0
            if age_h > policy.recent_hours:
                bucket = int(ts // (policy.granularity_hours * 3600))
                # keep one image per bucket; others remove
                siblings = [p for p in shots.glob(f"*.png") if int(p.stem) // int(policy.granularity_hours * 3600) == bucket]
                for s in siblings[1:]:
                    try:
                        s.unlink(missing_ok=True)
                    except Exception:
                        pass
