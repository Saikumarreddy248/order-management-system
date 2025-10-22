# AGI Assistant (Local AI Dashcam)

Offline, privacy-first assistant that watches your desktop (screen + audio), understands actions, mines patterns, and automates repetitive workflows.

## Features
- Screen and audio capture to rolling clips
- Local STT (Whisper variants) and OCR (Tesseract)
- Structured event timeline (JSON) + natural-language summaries
- Pattern mining to propose automations
- YAML-based automation DSL + executor (PyAutoGUI)
- Storage management with retention policies

## Quick start
```bash
python -m venv .venv && source .venv/bin/activate
pip install -e ./agi_assistant
agi --help
```

## Dev commands
```bash
agi capture --session demo
agi process --session demo
agi suggest --session demo
agi run-workflow workflows/example.yaml
```
