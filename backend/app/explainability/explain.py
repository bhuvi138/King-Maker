from __future__ import annotations

CLASSIFICATION_LABELS = {
    "likely_real": "Likely authentic",
    "suspicious": "Suspicious / uncertain",
    "likely_deepfake": "Likely manipulated",
}


def build_explanation(
    classification: str,
    visual_score: float | None,
    temporal_score: float | None,
    audio_score: float | None,
    sync_score: float | None,
    indicators: list[str],
) -> list[str]:
    """Builds a plain-language, non-absolute explanation of the result.
    Never claims certainty - always frames findings as indicators/probability."""
    lines: list[str] = []

    label = CLASSIFICATION_LABELS.get(classification, classification)
    lines.append(f"Overall assessment: {label} (probabilistic, not definitive proof).")

    def describe(name: str, score: float | None, high_msg: str, low_msg: str) -> None:
        if score is None:
            return
        if score >= 0.7:
            lines.append(f"{high_msg} ({score * 100:.1f}%).")
        elif score <= 0.3:
            lines.append(f"{low_msg} ({score * 100:.1f}%).")

    describe(
        "visual",
        visual_score,
        "Strong facial/visual manipulation indicators detected",
        "Visual analysis found little evidence of manipulation",
    )
    describe(
        "temporal",
        temporal_score,
        "High temporal inconsistency across frames",
        "Frame-to-frame consistency looks typical of authentic video",
    )
    describe(
        "audio",
        audio_score,
        "Synthetic voice characteristics detected",
        "Voice characteristics look typical of natural speech",
    )
    describe(
        "sync",
        sync_score,
        "Possible audio/video synchronization anomaly",
        "Audio and video appear well synchronized",
    )

    for indicator in indicators:
        lines.append(f"Indicator: {indicator}.")

    if not any(s is not None and s >= 0.7 for s in [visual_score, temporal_score, audio_score, sync_score]):
        if classification == "likely_real":
            lines.append("No strong manipulation indicators were found in this analysis.")

    return lines
