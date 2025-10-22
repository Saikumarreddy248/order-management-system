from __future__ import annotations

import time
from typing import Iterable

from .schemas import Workflow, WorkflowStep

try:  # Lazy import to avoid DISPLAY errors when just importing CLI
    import pyautogui  # type: ignore
    pyautogui.FAILSAFE = True
except Exception:  # pragma: no cover
    pyautogui = None  # type: ignore


def run_workflow(workflow: Workflow) -> None:
    for step in workflow.steps:
        execute_step(step)


def execute_step(step: WorkflowStep) -> None:
    if step.op == "click":
        if step.x is None or step.y is None:
            return
        if pyautogui is None:
            return
        pyautogui.moveTo(step.x, step.y, duration=0.2)
        pyautogui.click()
    elif step.op == "type":
        if not step.text:
            return
        if pyautogui is None:
            return
        pyautogui.typewrite(step.text)
    elif step.op == "wait":
        time.sleep(step.seconds or 1.0)
