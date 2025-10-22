from __future__ import annotations

from enum import Enum
from typing import Literal, Optional
from pydantic import BaseModel, Field


class EventType(str, Enum):
    mouse = "mouse"
    keyboard = "keyboard"
    screen = "screen"
    audio = "audio"
    window = "window"


class BaseEvent(BaseModel):
    t: float = Field(..., description="Monotonic timestamp seconds since start")
    type: EventType


class MouseEvent(BaseEvent):
    type: Literal[EventType.mouse] = EventType.mouse
    action: Literal["move", "click", "scroll"]
    x: int
    y: int
    button: Optional[str] = None
    dx: Optional[int] = None
    dy: Optional[int] = None


class KeyboardEvent(BaseEvent):
    type: Literal[EventType.keyboard] = EventType.keyboard
    action: Literal["press", "release", "type"]
    key: str


class ScreenEvent(BaseEvent):
    type: Literal[EventType.screen] = EventType.screen
    path: str
    width: int
    height: int


class AudioEvent(BaseEvent):
    type: Literal[EventType.audio] = EventType.audio
    path: str
    sample_rate: int
    channels: int


class WindowEvent(BaseEvent):
    type: Literal[EventType.window] = EventType.window
    action: Literal["activate", "open", "close", "title"]
    title: Optional[str] = None


Event = MouseEvent | KeyboardEvent | ScreenEvent | AudioEvent | WindowEvent


class SessionMetadata(BaseModel):
    session_name: str
    started_at_iso: str
    duration_s: float | None = None
    platform: str | None = None
    notes: str | None = None


class PatternSuggestion(BaseModel):
    pattern: list[str]
    count: int
    description: str


class WorkflowStep(BaseModel):
    op: Literal["click", "type", "wait"]
    x: Optional[int] = None
    y: Optional[int] = None
    text: Optional[str] = None
    seconds: Optional[float] = None


class Workflow(BaseModel):
    name: str
    steps: list[WorkflowStep]
