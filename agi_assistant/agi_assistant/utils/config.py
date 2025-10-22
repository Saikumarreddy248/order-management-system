from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


@dataclass
class AppConfig:
    data_root: str = str(Path("/workspace/agi_data"))
    tmp_dir: str = str(Path("/workspace/agi_assistant/tmp"))
    retention_policy: str = "14d:24h:4h"  # keep daily/24h, 4h granularity for recent


def ensure_dirs(cfg: AppConfig) -> None:
    Path(cfg.data_root).mkdir(parents=True, exist_ok=True)
    Path(cfg.tmp_dir).mkdir(parents=True, exist_ok=True)
    Path(cfg.data_root, "sessions").mkdir(parents=True, exist_ok=True)
