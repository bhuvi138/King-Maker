from __future__ import annotations

import hashlib
import random
from dataclasses import dataclass, field


@dataclass
class ImageResult:
    visual_score: float  # 0-1 probability of manipulation
    face_detected: bool
    indicators: list[str] = field(default_factory=list)


# --- Extension point -------------------------------------------------------
# Phase 2 replaces the body of `run()` with a real pipeline:
#   preprocessing -> face detection (OpenCV) -> alignment -> feature
#   extraction -> classification (EfficientNet/ConvNeXt/ViT via model_backend.py)
# Nothing outside this file needs to change: `run()` keeps the same
# signature and ImageResult shape.
# ----------------------------------------------------------------------------


def run(file_path: str) -> ImageResult:
    """Phase 1 MOCK. Deterministic pseudo-random score derived from file
    bytes so repeated runs on the same file are stable (useful for demoing
    the UI/API flow), but this is NOT a trained model and must never be
    presented to a user as a real detection result."""
    seed = _seed_from_file(file_path)
    rng = random.Random(seed)

    score = rng.uniform(0.05, 0.95)
    face_detected = rng.random() > 0.15

    possible_indicators = [
        "Facial boundary inconsistencies",
        "Texture over-smoothing in face region",
        "Lighting-gradient discontinuity",
        "Blending seam artifacts",
        "Noise-residual inconsistency",
    ]
    n = 0 if score < 0.3 else (1 if score < 0.6 else rng.randint(2, 3))
    indicators = rng.sample(possible_indicators, k=min(n, len(possible_indicators)))

    return ImageResult(visual_score=round(score, 4), face_detected=face_detected, indicators=indicators)


def _seed_from_file(file_path: str) -> int:
    h = hashlib.sha256()
    with open(file_path, "rb") as f:
        h.update(f.read(1024 * 1024))
    return int(h.hexdigest()[:8], 16)
