from __future__ import annotations

import json
from pathlib import Path
from typing import Any, List, Dict


def suggest_workflows(session_dir: Path) -> Dict[str, Any]:
    processed = session_dir / "processed.json"
    workflows: List[Dict[str, Any]] = []

    if processed.exists():
        data = json.loads(processed.read_text())
        candidates = data.get("structured", {}).get("candidates", [])
        for c in candidates:
            if c.get("confidence", 0) >= 0.25:
                workflows.append({
                    "name": c.get("name", "workflow"),
                    "steps": c.get("steps", []),
                    "source_session": session_dir.name,
                })

    return {"workflows": workflows}
