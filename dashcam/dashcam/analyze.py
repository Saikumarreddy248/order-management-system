from __future__ import annotations

import json
from collections import Counter
from pathlib import Path
from typing import Iterable

from .schemas import Event, PatternSuggestion, Workflow, WorkflowStep


def load_events(jsonl_path: Path) -> list[Event]:
    events: list[Event] = []
    if not jsonl_path.exists():
        return events
    with jsonl_path.open("r", encoding="utf-8") as f:
        for line in f:
            obj = json.loads(line)
            events.append(obj)
    return events


def mine_patterns(events: Iterable[dict]) -> list[PatternSuggestion]:
    tokens: list[str] = []
    for ev in events:
        t = ev.get("type")
        if t == "keyboard":
            tokens.append(f"key:{ev.get('action')}:{ev.get('key')}")
        elif t == "mouse":
            if ev.get("action") == "click":
                tokens.append(f"click:{ev.get('button')}:{ev.get('x')}:{ev.get('y')}")
            elif ev.get("action") == "scroll":
                tokens.append(f"scroll:{ev.get('dy')}")
            elif ev.get("action") == "move":
                # downsample heavy move stream
                if tokens and not tokens[-1].startswith("move:"):
                    tokens.append("move:*")
                elif not tokens:
                    tokens.append("move:*")
        elif t == "window":
            tokens.append(f"window:{ev.get('action')}:{ev.get('title')}")
    # n-gram counts
    suggestions: list[PatternSuggestion] = []
    for n in (2, 3, 4):
        grams = [tuple(tokens[i : i + n]) for i in range(0, max(0, len(tokens) - n + 1))]
        counts = Counter(grams)
        for gram, cnt in counts.most_common(5):
            if cnt < 2:
                continue
            suggestions.append(
                PatternSuggestion(
                    pattern=list(gram),
                    count=cnt,
                    description=f"Repeated sequence (n={n}) occurring {cnt} times",
                )
            )
    return suggestions


def suggest_simple_workflow(events: Iterable[dict]) -> Workflow | None:
    steps: list[WorkflowStep] = []
    have_click = False
    have_type = False
    for ev in events:
        if ev.get("type") == "mouse" and ev.get("action") == "click" and not have_click:
            steps.append(WorkflowStep(op="click", x=int(ev["x"]), y=int(ev["y"])) )
            have_click = True
        elif ev.get("type") == "keyboard" and ev.get("action") == "press" and not have_type:
            key = ev.get("key")
            if isinstance(key, str) and len(key) == 1:
                steps.append(WorkflowStep(op="type", text=key))
                have_type = True
        if len(steps) >= 3:
            break
    if not steps:
        return None
    return Workflow(name="quick_suggested_workflow", steps=steps)
