import os
import json
import time
from pathlib import Path
import click

from .utils.config import AppConfig, ensure_dirs
from .capture.screen_audio import capture_session
from .processing.pipeline import process_session
from .patterns.miner import suggest_workflows
from .automation.executor import run_workflow_file
from .storage.retention import apply_retention


@click.group()
def main() -> None:
    """AGI Assistant CLI"""


@main.command()
@click.option("--session", required=True, help="Session name/id")
@click.option("--duration", default=60, type=int, help="Duration seconds")
@click.option("--fps", default=3, type=int, help="Capture FPS")
@click.option("--audio", is_flag=True, help="Enable mic capture")
@click.option("--retention", default=None, help="Retention policy, e.g., '7d:4h:1h'")
def capture(session: str, duration: int, fps: int, audio: bool, retention: str | None) -> None:
    cfg = AppConfig()
    ensure_dirs(cfg)
    if retention:
        cfg.retention_policy = retention
    session_dir = Path(cfg.data_root) / "sessions" / session
    session_dir.mkdir(parents=True, exist_ok=True)
    click.echo(f"Starting capture for {duration}s at {fps} FPS. Audio={audio}")
    capture_session(session_dir, duration=duration, fps=fps, audio=audio)
    apply_retention(cfg)
    click.echo(f"Saved to {session_dir}")


@main.command()
@click.option("--session", required=True, help="Session name/id")
@click.option("--model", default="base", help="Whisper model size or path")
@click.option("--llm", default="tiny-llama", help="Local LLM id/hf name")
@click.option("--ocr", is_flag=True, help="Enable OCR on screenshots")
def process(session: str, model: str, llm: str, ocr: bool) -> None:
    cfg = AppConfig()
    ensure_dirs(cfg)
    session_dir = Path(cfg.data_root) / "sessions" / session
    out = process_session(session_dir, stt_model=model, llm_id=llm, enable_ocr=ocr)
    click.echo(json.dumps(out, indent=2))


@main.command()
@click.option("--session", required=True, help="Session name/id")
def suggest(session: str) -> None:
    cfg = AppConfig()
    session_dir = Path(cfg.data_root) / "sessions" / session
    suggestions = suggest_workflows(session_dir)
    click.echo(json.dumps(suggestions, indent=2))


@main.command("run-workflow")
@click.argument("workflow_file")
def run_workflow_cmd(workflow_file: str) -> None:
    run_workflow_file(Path(workflow_file))


@main.command("apply-retention")
def retention_cmd() -> None:
    cfg = AppConfig()
    apply_retention(cfg)
    click.echo("Retention applied")


if __name__ == "__main__":
    main()
