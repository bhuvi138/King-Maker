from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import JSON, DateTime, Float, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database.db import Base


def gen_id() -> str:
    return uuid.uuid4().hex[:12]


class Analysis(Base):
    __tablename__ = "analyses"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=gen_id)
    media_type: Mapped[str] = mapped_column(String)  # image | video | audio
    original_filename: Mapped[str] = mapped_column(String)
    stored_path: Mapped[str] = mapped_column(String, nullable=True)
    status: Mapped[str] = mapped_column(String, default="queued")
    # queued -> processing -> completed | failed
    current_stage: Mapped[str] = mapped_column(String, nullable=True)

    visual_score: Mapped[float] = mapped_column(Float, nullable=True)
    temporal_score: Mapped[float] = mapped_column(Float, nullable=True)
    audio_score: Mapped[float] = mapped_column(Float, nullable=True)
    sync_score: Mapped[float] = mapped_column(Float, nullable=True)
    overall_score: Mapped[float] = mapped_column(Float, nullable=True)
    classification: Mapped[str] = mapped_column(String, nullable=True)
    risk_level: Mapped[str] = mapped_column(String, nullable=True)

    indicators: Mapped[list] = mapped_column(JSON, nullable=True)
    explanation: Mapped[list] = mapped_column(JSON, nullable=True)
    frame_scores: Mapped[list] = mapped_column(JSON, nullable=True)
    model_versions: Mapped[dict] = mapped_column(JSON, nullable=True)
    error_message: Mapped[str] = mapped_column(String, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    completed_at: Mapped[datetime] = mapped_column(DateTime, nullable=True)
