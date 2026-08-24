"""
Run with: cd backend && ./venv/bin/python -m pytest ../tests -v
(add `pytest` to requirements.txt / pip install it in the venv first)
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

import pytest
from fastapi import HTTPException

from app.pipelines.fusion.fusion import fuse
from app.services.file_service import detect_media_type


def test_fuse_likely_real():
    result = fuse(visual_score=0.1, temporal_score=0.1, audio_score=0.1, sync_score=0.1)
    assert result.classification == "likely_real"
    assert result.risk_level == "LOW"


def test_fuse_likely_deepfake():
    result = fuse(visual_score=0.95, temporal_score=0.9, audio_score=0.92, sync_score=0.97)
    assert result.classification == "likely_deepfake"
    assert result.risk_level == "HIGH"


def test_fuse_suspicious_midrange():
    result = fuse(visual_score=0.5, temporal_score=0.5, audio_score=0.5, sync_score=0.5)
    assert result.classification == "suspicious"
    assert result.risk_level == "MEDIUM"


def test_fuse_partial_scores_image_only():
    # A standalone image analysis has no temporal/audio/sync score.
    result = fuse(visual_score=0.8)
    assert 0.0 <= result.overall_score <= 1.0
    assert result.classification == "likely_deepfake"


def test_fuse_requires_at_least_one_score():
    with pytest.raises(ValueError):
        fuse()


def test_detect_media_type_image():
    assert detect_media_type("photo.JPG") == "image"
    assert detect_media_type("clip.mp4") == "video"
    assert detect_media_type("voice.wav") == "audio"


def test_detect_media_type_rejects_unsupported():
    with pytest.raises(HTTPException):
        detect_media_type("payload.exe")
