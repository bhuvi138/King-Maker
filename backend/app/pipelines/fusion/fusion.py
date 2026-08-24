from __future__ import annotations

from dataclasses import dataclass

from app.config import get_model_registry


@dataclass
class FusionResult:
    overall_score: float
    classification: str  # likely_real | suspicious | likely_deepfake
    risk_level: str  # LOW | MEDIUM | HIGH


def fuse(
    visual_score: float | None = None,
    temporal_score: float | None = None,
    audio_score: float | None = None,
    sync_score: float | None = None,
) -> FusionResult:
    """Weighted fusion over whichever component scores are available (a
    standalone image analysis has no temporal/audio/sync score, for
    example). Weights and thresholds come from models.yaml so they can be
    retuned without touching this code."""
    registry = get_model_registry()["fusion"]
    weights = registry["weights"]
    thresholds = registry["thresholds"]

    components = {
        "visual": visual_score,
        "temporal": temporal_score,
        "audio": audio_score,
        "sync": sync_score,
    }
    present = {k: v for k, v in components.items() if v is not None}
    if not present:
        raise ValueError("fuse() requires at least one component score")

    weight_sum = sum(weights[k] for k in present)
    overall = sum(present[k] * weights[k] for k in present) / weight_sum
    overall = round(overall, 4)

    if overall <= thresholds["likely_real_max"]:
        classification = "likely_real"
        risk_level = "LOW"
    elif overall <= thresholds["suspicious_max"]:
        classification = "suspicious"
        risk_level = "MEDIUM"
    else:
        classification = "likely_deepfake"
        risk_level = "HIGH"

    return FusionResult(overall_score=overall, classification=classification, risk_level=risk_level)
