from __future__ import annotations

import queue
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Iterator

import numpy as np
import sounddevice as sd
import soundfile as sf

from .schemas import AudioEvent


@dataclass
class AudioChunkResult:
    event: AudioEvent
    path: Path


def stream_microphone(session_dir: Path, sample_rate: int = 16000, channels: int = 1, dtype: str = "float32", seconds_per_file: float = 10.0) -> Iterator[AudioChunkResult]:
    buffer: "queue.Queue[np.ndarray]" = queue.Queue()
    bytes_per_sample = np.dtype(dtype).itemsize
    frames_per_chunk = int(sample_rate * seconds_per_file)

    def callback(indata, frames, time_info, status):  # type: ignore[no-redef]
        if status:
            pass
        buffer.put(indata.copy())

    stream = sd.InputStream(samplerate=sample_rate, channels=channels, dtype=dtype, callback=callback)
    stream.start()
    try:
        while True:
            audio_bufs = []
            total_frames = 0
            start_monotonic = time.monotonic()
            while total_frames < frames_per_chunk:
                try:
                    data = buffer.get(timeout=0.1)
                    audio_bufs.append(data)
                    total_frames += data.shape[0]
                except queue.Empty:
                    if (time.monotonic() - start_monotonic) > seconds_per_file:
                        break
            if not audio_bufs:
                continue
            audio = np.concatenate(audio_bufs, axis=0)
            ts_ms = int(time.time() * 1000)
            path = session_dir / f"audio_{ts_ms}.wav"
            sf.write(path, audio, sample_rate)
            event = AudioEvent(
                t=time.monotonic(),
                path=str(path),
                sample_rate=sample_rate,
                channels=channels,
            )
            yield AudioChunkResult(event=event, path=path)
    finally:
        stream.stop()
        stream.close()
