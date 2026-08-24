from __future__ import annotations

import hashlib
import random
from dataclasses import dataclass, field


@dataclass
class AudioResult:
    audio_score: float  # 0-1 probability of synthetic speech
    indicators: list[str] = field(default_factory=list)


# --- Extension point -------------------------------------------------------
# Phase 4 replaces `run()` with: noise handling -> resampling -> VAD ->
# mel-spectrogram/acoustic feature extraction -> voice deepfake model
# (e.g. AASIST-style). Same signature/shape, so nothing downstream changes.
# ----------------------------------------------------------------------------


def run(file_path: str) -> AudioResult:
    """Phase 1 MOCK. Deterministic pseudo-random score derived from file
    bytes. This is a placeholder for a real, probability-based voice model
    and must always be labeled as such to the user."""
    seed = _seed_from_file(file_path)
    rng = random.Random(seed)

    score = rng.uniform(0.05, 0.95)

    possible_indicators = [
        "Spectral flatness inconsistent with natural speech",
        "Abnormal pitch micro-jitter",
        "Spectral band-limiting artifact",
        "Unnatural silence-gap pattern",
    ]
    n = 0 if score < 0.3 else (1 if score < 0.6 else rng.randint(2, 3))
    indicators = rng.sample(possible_indicators, k=min(n, len(possible_indicators)))

    return AudioResult(audio_score=round(score, 4), indicators=indicators)


def _seed_from_file(file_path: str) -> int:
    h = hashlib.sha256()
    with open(file_path, "rb") as f:
        h.update(f.read(1024 * 1024))
    return int(h.hexdigest()[:8], 16)
