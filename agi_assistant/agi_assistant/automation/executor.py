from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, List

import time
import yaml
import pyautogui

pyautogui.FAILSAFE = True


def run_step(step: Dict[str, Any]) -> None:
    action = step.get("action")
    if action == "click":
        x = step.get("x")
        y = step.get("y")
        if x is not None and y is not None:
            pyautogui.click(x, y)
    elif action == "move":
        x = step.get("x")
        y = step.get("y")
        if x is not None and y is not None:
            pyautogui.moveTo(x, y, duration=step.get("duration", 0))
    elif action == "type":
        text = step.get("text", "")
        pyautogui.typewrite(text, interval=step.get("interval", 0.02))
    elif action == "press":
        keys = step.get("keys", [])
        if isinstance(keys, list) and len(keys) > 1:
            pyautogui.hotkey(*keys)
        elif keys:
            pyautogui.press(keys[0] if isinstance(keys, list) else keys)
    elif action == "wait":
        time.sleep(step.get("seconds", 1))


def run_workflow(steps: List[Dict[str, Any]]) -> None:
    for step in steps:
        run_step(step)


def run_workflow_file(path: Path) -> None:
    with open(path, "r", encoding="utf-8") as f:
        data = yaml.safe_load(f)
    steps = data.get("steps", [])
    run_workflow(steps)
