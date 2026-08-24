from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class AnalysisCreatedResponse(BaseModel):
    analysis_id: str
    status: str
    media_type: str


class FrameScore(BaseModel):
    frame_number: int
    timestamp_seconds: float
    fake_probability: float
    thumbnail_url: Optional[str] = None


class AnalysisStatusResponse(BaseModel):
    analysis_id: str
    status: str
    current_stage: Optional[str] = None
    media_type: str
    original_filename: str

    visual_score: Optional[float] = None
    temporal_score: Optional[float] = None
    audio_score: Optional[float] = None
    sync_score: Optional[float] = None
    overall_score: Optional[float] = None
    classification: Optional[str] = None
    risk_level: Optional[str] = None

    indicators: Optional[list[str]] = None
    explanation: Optional[list[str]] = None
    model_versions: Optional[dict] = None
    error_message: Optional[str] = None

    created_at: datetime
    completed_at: Optional[datetime] = None

    disclaimer: str = (
        "AI-generated media detection is probabilistic and can produce false "
        "positives and false negatives. Results should not be treated as "
        "definitive proof of manipulation."
    )

    class Config:
        from_attributes = True
        protected_namespaces = ()


class FramesResponse(BaseModel):
    analysis_id: str
    frames: list[FrameScore]


class HealthResponse(BaseModel):
    status: str
    models: dict
