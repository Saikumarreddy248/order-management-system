from __future__ import annotations

import time
from dataclasses import dataclass
from typing import Iterator

from pynput import mouse, keyboard

from .schemas import MouseEvent, KeyboardEvent


@dataclass
class InputEventResult:
    event: MouseEvent | KeyboardEvent


def listen_user_input() -> Iterator[InputEventResult]:
    start_t = time.monotonic()

    def monotonic_ts() -> float:
        return time.monotonic() - start_t

    queue: list[InputEventResult] = []

    def on_move(x, y):
        queue.append(InputEventResult(event=MouseEvent(t=monotonic_ts(), action="move", x=int(x), y=int(y))))

    def on_click(x, y, button, pressed):
        action = "click"
        btn = str(button).split(".")[-1]
        queue.append(InputEventResult(event=MouseEvent(t=monotonic_ts(), action=action, x=int(x), y=int(y), button=btn)))

    def on_scroll(x, y, dx, dy):
        queue.append(InputEventResult(event=MouseEvent(t=monotonic_ts(), action="scroll", x=int(x), y=int(y), dx=int(dx), dy=int(dy))))

    def on_press(key):
        try:
            k = key.char  # type: ignore[attr-defined]
        except Exception:
            k = str(key)
        queue.append(InputEventResult(event=KeyboardEvent(t=monotonic_ts(), action="press", key=str(k))))

    def on_release(key):
        try:
            k = key.char  # type: ignore[attr-defined]
        except Exception:
            k = str(key)
        queue.append(InputEventResult(event=KeyboardEvent(t=monotonic_ts(), action="release", key=str(k))))

    m_listener = mouse.Listener(on_move=on_move, on_click=on_click, on_scroll=on_scroll)
    k_listener = keyboard.Listener(on_press=on_press, on_release=on_release)

    m_listener.start()
    k_listener.start()

    try:
        while True:
            if queue:
                item = queue.pop(0)
                yield item
            else:
                time.sleep(0.01)
    finally:
        m_listener.stop()
        k_listener.stop()
