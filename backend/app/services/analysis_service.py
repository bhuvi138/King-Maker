from __future__ import annotations

import asyncio
from dataclasses import asdict
from datetime import datetime

from sqlalchemy import select

from app.config import get_model_registry
from app.database.db import AsyncSessionLocal
from app.database.models import Analysis
from app.explainability.explain import build_explanation
from app.pipelines.audio import pipeline as audio_pipeline
from app.pipelines.fusion import fusion as fusion_module
from app.pipelines.image import pipeline as image_pipeline
from app.pipelines.video import pipeline as video_pipeline
from app.pipelines.video import sync as sync_pipeline

STAGES_BY_TYPE = {
    "image": ["uploading", "extracting_media", "detecting_faces", "analyzing_visual_artifacts", "generating_result"],
    "audio": ["uploading", "extracting_media", "analyzing_audio", "generating_result"],
    "video": [
        "uploading",
        "extracting_media",
        "detecting_faces",
        "analyzing_visual_artifacts",
        "analyzing_audio",
        "checking_synchronization",
        "generating_result",
    ],
}


async def _set_stage(analysis_id: str, stage: str, status: str = "processing") -> None:
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Analysis).where(Analysis.id == analysis_id))
        row = result.scalar_one_or_none()
        if row is None:
            return
        row.current_stage = stage
        row.status = status
        await session.commit()


async def run_analysis(analysis_id: str, file_path: str, media_type: str) -> None:
    """Background task: runs the appropriate pipeline(s), fuses scores, and
    writes the final result. Wrapped so a pipeline error marks the analysis
    'failed' with a message rather than leaving it stuck in 'processing'."""
    try:
        registry = get_model_registry()
        visual = temporal = audio = sync = None
        indicators: list[str] = []
        frame_scores_json = None

        for stage in STAGES_BY_TYPE[media_type]:
            await _set_stage(analysis_id, stage)
            await asyncio.sleep(0.3)  # lets the frontend's stage tracker visibly progress

            if stage == "analyzing_visual_artifacts" and media_type == "image":
                r = image_pipeline.run(file_path)
                visual = r.visual_score
                indicators += r.indicators
            elif stage == "analyzing_visual_artifacts" and media_type == "video":
                r = video_pipeline.run(file_path)
                temporal = r.temporal_score
                indicators += r.indicators
                frame_scores_json = [asdict(f) for f in r.frame_scores]
                visual = round(sum(f["fake_probability"] for f in frame_scores_json) / len(frame_scores_json), 4)
            elif stage == "analyzing_audio":
                r = audio_pipeline.run(file_path)
                audio = r.audio_score
                indicators += r.indicators
            elif stage == "checking_synchronization":
                sync = sync_pipeline.run(file_path, video_seed_hint=(visual or 0.5))

        fusion_result = fusion_module.fuse(
            visual_score=visual, temporal_score=temporal, audio_score=audio, sync_score=sync
        )
        explanation = build_explanation(
            fusion_result.classification, visual, temporal, audio, sync, indicators
        )

        async with AsyncSessionLocal() as session:
            result = await session.execute(select(Analysis).where(Analysis.id == analysis_id))
            row = result.scalar_one_or_none()
            if row is None:
                return
            row.visual_score = visual
            row.temporal_score = temporal
            row.audio_score = audio
            row.sync_score = sync
            row.overall_score = fusion_result.overall_score
            row.classification = fusion_result.classification
            row.risk_level = fusion_result.risk_level
            row.indicators = indicators
            row.explanation = explanation
            row.frame_scores = frame_scores_json
            row.model_versions = {
                "image": f"{registry['image']['name']}@{registry['image']['version']}",
                "video": f"{registry['video']['name']}@{registry['video']['version']}",
                "audio": f"{registry['audio']['name']}@{registry['audio']['version']}",
                "fusion": f"{registry['fusion']['name']}@{registry['fusion']['version']}",
            }
            row.status = "completed"
            row.current_stage = "generating_result"
            row.completed_at = datetime.utcnow()
            await session.commit()

    except Exception as exc:  # noqa: BLE001 - top-level background task guard
        async with AsyncSessionLocal() as session:
            result = await session.execute(select(Analysis).where(Analysis.id == analysis_id))
            row = result.scalar_one_or_none()
            if row is not None:
                row.status = "failed"
                row.error_message = str(exc)
                await session.commit()
