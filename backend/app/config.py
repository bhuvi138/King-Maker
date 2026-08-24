from __future__ import annotations

import os
from functools import lru_cache
from pathlib import Path

import yaml
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    database_url: str = "sqlite+aiosqlite:///./unmaskai.db"
    upload_dir: str = "./tmp_uploads"
    max_upload_mb: int = 250
    file_retention_minutes: int = 60
    frontend_origin: str = "http://localhost:5173"
    rate_limit: str = "20/minute"

    model_config = SettingsConfigDict(env_file=str(BASE_DIR / ".env"), extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()


@lru_cache
def get_model_registry() -> dict:
    """Loads models.yaml. This is the single source of truth for which
    model name/version/type backs each pipeline. Every analysis response
    stamps its results with these values so the frontend/API consumer
    always knows whether a score came from a real trained model, a
    heuristic, or a Phase-1 mock."""
    registry_path = BASE_DIR / "models.yaml"
    with open(registry_path, "r") as f:
        return yaml.safe_load(f)


def ensure_upload_dir() -> Path:
    settings = get_settings()
    path = Path(settings.upload_dir)
    path.mkdir(parents=True, exist_ok=True)
    return path
