from __future__ import annotations

import json
import sys
import threading
import time
from datetime import datetime
from pathlib import Path
from typing import Optional

import typer

from .config import STORAGE, CAPTURE
from .paths import new_session_dir
from .schemas import SessionMetadata, Event
from .logger import JsonlLogger
from .analyze import load_events, mine_patterns, suggest_simple_workflow
from .automate import run_workflow

app = typer.Typer(add_completion=False)


@app.command()
def observe(prefix: Optional[str] = typer.Option(None, help="Prefix name for session folder"), duration: Optional[int] = typer.Option(None, help="Stop after N seconds")):
    """Record screen, audio, and input into a session folder."""
    session_dir = new_session_dir(prefix)
    events_path = session_dir / "events.jsonl"
    meta_path = session_dir / "meta.json"
    logger = JsonlLogger(path=events_path)

    started = time.time()
    meta = SessionMetadata(
        session_name=session_dir.name,
        started_at_iso=datetime.utcfromtimestamp(started).isoformat() + "Z",
        platform=sys.platform,
    )
    meta_path.write_text(meta.model_dump_json(indent=2), encoding="utf-8")

    stop_signal = threading.Event()

    def screen_thread():
        try:
            from .capture_screen import capture_screenshots  # type: ignore
        except Exception:
            return
        for result in capture_screenshots(
            session_dir,
            fps=CAPTURE.screenshots_fps,
            image_format=CAPTURE.screenshot_format,
        ):
            logger.append([result.event])
            if stop_signal.is_set():
                break

    def audio_thread():
        # Lazy import so environments without PortAudio can still use CLI
        try:
            from .capture_audio import stream_microphone  # type: ignore
        except Exception:
            return
        try:
            for chunk in stream_microphone(
                session_dir,
                sample_rate=CAPTURE.audio_sample_rate,
                channels=CAPTURE.audio_channels,
                dtype=CAPTURE.audio_dtype,
            ):
                logger.append([chunk.event])
                if stop_signal.is_set():
                    break
        except Exception:
            # Skip audio errors to keep MVP robust
            pass

    def input_thread():
        try:
            from .capture_input import listen_user_input  # type: ignore
        except Exception:
            return
        for item in listen_user_input():
            logger.append([item.event])
            if stop_signal.is_set():
                break

    threads = [
        threading.Thread(target=screen_thread, daemon=True),
        threading.Thread(target=audio_thread, daemon=True),
        threading.Thread(target=input_thread, daemon=True),
    ]

    for t in threads:
        t.start()

    try:
        if duration:
            time.sleep(duration)
            stop_signal.set()
        else:
            while True:
                time.sleep(0.2)
    except KeyboardInterrupt:
        stop_signal.set()

    for t in threads:
        t.join(timeout=2.0)

    # Update duration
    meta.duration_s = time.time() - started
    meta_path.write_text(meta.model_dump_json(indent=2), encoding="utf-8")

    typer.echo(f"Saved session to {session_dir}")


@app.command()
def analyze(session: Path = typer.Argument(..., exists=True, file_okay=False)):
    """Generate pattern suggestions and a quick workflow."""
    events = load_events(session / "events.jsonl")
    # Try to produce a transcript if possible (optional)
    try:
        from .transcribe import transcribe_session_audio  # type: ignore
        transcribe_session_audio(session)
    except Exception:
        pass
    suggestions = mine_patterns(events)
    workflow = suggest_simple_workflow(events)
    out = {
        "suggestions": [s.model_dump() for s in suggestions],
        "workflow": workflow.model_dump() if workflow else None,
    }
    (session / "analysis.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
    typer.echo("analysis.json written")


@app.command()
def automate(workflow_path: Path = typer.Argument(..., exists=True, dir_okay=False)):
    """Run a workflow JSON file."""
    data = json.loads(workflow_path.read_text(encoding="utf-8"))
    workflow = None
    if isinstance(data, dict) and "steps" in data:
        from .schemas import Workflow
        workflow = Workflow(**data)
    if workflow is None:
        typer.echo("Invalid workflow file")
        raise typer.Exit(code=1)
    run_workflow(workflow)


@app.command()
def retain(max_sessions: Optional[int] = typer.Option(None), max_total_gb: Optional[float] = typer.Option(None)):
    """Apply retention policy to session storage."""
    base = STORAGE.base_dir / STORAGE.sessions_dir_name
    if not base.exists():
        return
    max_sessions = max_sessions or STORAGE.max_sessions
    max_total_gb = max_total_gb or STORAGE.max_total_gb

    sessions = sorted([p for p in base.iterdir() if p.is_dir()], key=lambda p: p.stat().st_mtime, reverse=True)

    # Trim by count
    for p in sessions[max_sessions:]:
        for child in p.rglob("*"):
            if child.is_file():
                child.unlink(missing_ok=True)
        p.rmdir()

    # Trim by size
    def dir_size(path: Path) -> int:
        return sum((f.stat().st_size for f in path.rglob("*") if f.is_file()), 0)

    sessions = sorted([p for p in base.iterdir() if p.is_dir()], key=lambda p: p.stat().st_mtime, reverse=True)
    total = sum(dir_size(p) for p in sessions)
    limit = int(max_total_gb * (1024 ** 3))
    for p in reversed(sessions):
        if total <= limit:
            break
        size = dir_size(p)
        for child in p.rglob("*"):
            if child.is_file():
                child.unlink(missing_ok=True)
        p.rmdir()
        total -= size


if __name__ == "__main__":
    app()