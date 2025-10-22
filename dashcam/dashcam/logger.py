from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

from .schemas import Event


@dataclass
class JsonlLogger:
    path: Path

    def append(self, events: Iterable[Event]) -> None:
        if not events:
            return
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.path.open("a", encoding="utf-8") as f:
            for ev in events:
                f.write(ev.model_dump_json())
                f.write("\n")

    def iter(self):
        if not self.path.exists():
            return
        with self.path.open("r", encoding="utf-8") as f:
            for line in f:
                yield json.loads(line)
