from __future__ import annotations

import hashlib
import random
from dataclasses import dataclass, field


@dataclass
class FrameScore:
    frame_number: int
    timestamp_seconds: float
    fake_probability: float


@dataclass
class VideoResult:
    temporal_score: float
    frame_scores: list[FrameScore]
    indicators: list[str] = field(default_factory=list)
    duration_seconds: float = 0.0


# --- Extension point -------------------------------------------------------
# Phase 3 replaces `run()` with: metadata extraction -> intelligent frame
# sampling -> per-frame face/manipulation scoring -> temporal-consistency /
# flicker analysis. Signature and VideoResult shape stay the same so the
# API layer and frontend need no changes.
# ----------------------------------------------------------------------------


def run(file_path: str, sample_count: int = 12) -> VideoResult:
    """Phase 1 MOCK. Produces a plausible frame-score timeline so the UI's
    frame-by-frame evidence view and stage tracker can be built and tested
    end-to-end before a real model is wired in."""
    seed = _seed_from_file(file_path)
    rng = random.Random(seed)

    duration = rng.uniform(4, 30)
    base = rng.uniform(0.1, 0.85)
    frames: list[FrameScore] = []
    for i in range(sample_count):
        t = duration * i / max(sample_count - 1, 1)
        drift = rng.uniform(-0.15, 0.15)
        prob = min(max(base + drift, 0.0), 1.0)
        frames.append(FrameScore(frame_number=i + 1, timestamp_seconds=round(t, 2), fake_probability=round(prob, 4)))

    temporal_score = round(sum(f.fake_probability for f in frames) / len(frames), 4)

    possible_indicators = [
        "Frame-to-frame flicker in facial region",
        "Inconsistent expression transitions",
        "Frame artifact clustering near mouth region",
        "Temporal discontinuity between sampled frames",
    ]
    n = 0 if temporal_score < 0.3 else (1 if temporal_score < 0.6 else rng.randint(2, 3))
    indicators = rng.sample(possible_indicators, k=min(n, len(possible_indicators)))

    return VideoResult(
        temporal_score=temporal_score,
        frame_scores=frames,
        indicators=indicators,
        duration_seconds=round(duration, 2),
    )


def _seed_from_file(file_path: str) -> int:
    h = hashlib.sha256()
    with open(file_path, "rb") as f:
        h.update(f.read(1024 * 1024))
    return int(h.hexdigest()[:8], 16)
