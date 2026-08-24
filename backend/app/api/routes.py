from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_model_registry
from app.database.db import get_db
from app.database.models import Analysis
from app.limiter import limiter
from app.schemas.analysis import (
    AnalysisCreatedResponse,
    AnalysisStatusResponse,
    FramesResponse,
    HealthResponse,
)
from app.services.analysis_service import run_analysis
from app.services.file_service import save_upload

router = APIRouter(prefix="/api")


async def _create_and_launch(
    request: Request,
    background_tasks: BackgroundTasks,
    db: AsyncSession,
    file: UploadFile,
    media_type: str,
) -> AnalysisCreatedResponse:
    stored_path, safe_name = await save_upload(file, media_type)

    analysis = Analysis(
        media_type=media_type,
        original_filename=safe_name,
        stored_path=stored_path,
        status="queued",
    )
    db.add(analysis)
    await db.commit()
    await db.refresh(analysis)

    background_tasks.add_task(run_analysis, analysis.id, stored_path, media_type)

    return AnalysisCreatedResponse(analysis_id=analysis.id, status="processing", media_type=media_type)


@router.post("/analyze/image", response_model=AnalysisCreatedResponse)
@limiter.limit("20/minute")
async def analyze_image(
    request: Request,
    background_tasks: BackgroundTasks,
    file: UploadFile,
    db: AsyncSession = Depends(get_db),
):
    return await _create_and_launch(request, background_tasks, db, file, "image")


@router.post("/analyze/video", response_model=AnalysisCreatedResponse)
@limiter.limit("20/minute")
async def analyze_video(
    request: Request,
    background_tasks: BackgroundTasks,
    file: UploadFile,
    db: AsyncSession = Depends(get_db),
):
    return await _create_and_launch(request, background_tasks, db, file, "video")


@router.post("/analyze/audio", response_model=AnalysisCreatedResponse)
@limiter.limit("20/minute")
async def analyze_audio(
    request: Request,
    background_tasks: BackgroundTasks,
    file: UploadFile,
    db: AsyncSession = Depends(get_db),
):
    return await _create_and_launch(request, background_tasks, db, file, "audio")


def _to_status_response(row: Analysis) -> AnalysisStatusResponse:
    return AnalysisStatusResponse(
        analysis_id=row.id,
        status=row.status,
        current_stage=row.current_stage,
        media_type=row.media_type,
        original_filename=row.original_filename,
        visual_score=row.visual_score,
        temporal_score=row.temporal_score,
        audio_score=row.audio_score,
        sync_score=row.sync_score,
        overall_score=row.overall_score,
        classification=row.classification,
        risk_level=row.risk_level,
        indicators=row.indicators,
        explanation=row.explanation,
        model_versions=row.model_versions,
        error_message=row.error_message,
        created_at=row.created_at,
        completed_at=row.completed_at,
    )


@router.get("/analysis/{analysis_id}", response_model=AnalysisStatusResponse)
async def get_analysis(analysis_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    row = result.scalar_one_or_none()
    if row is None:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return _to_status_response(row)


@router.get("/analysis/{analysis_id}/frames", response_model=FramesResponse)
async def get_frames(analysis_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    row = result.scalar_one_or_none()
    if row is None:
        raise HTTPException(status_code=404, detail="Analysis not found")
    if row.media_type != "video":
        raise HTTPException(status_code=400, detail="Frame evidence is only available for video analyses")
    frames = [
        {"frame_number": f["frame_number"], "timestamp_seconds": f["timestamp_seconds"], "fake_probability": f["fake_probability"]}
        for f in (row.frame_scores or [])
    ]
    return FramesResponse(analysis_id=analysis_id, frames=frames)


@router.get("/health", response_model=HealthResponse)
async def health():
    registry = get_model_registry()
    return HealthResponse(status="ok", models=registry)
