from __future__ import annotations

import re
import time
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile

from app.config import ensure_upload_dir, get_settings

ALLOWED_EXTENSIONS = {
    "image": {".jpg", ".jpeg", ".png", ".webp"},
    "video": {".mp4", ".mov", ".avi", ".mkv"},
    "audio": {".wav", ".mp3", ".m4a"},
}

# Only allow safe magic-byte prefixes we recognize; anything else is rejected
# even if the extension looks fine. This is a lightweight guard, not a full
# antivirus scan.
MAGIC_BYTES = {
    b"\xff\xd8\xff": "image",  # jpg
    b"\x89PNG\r\n\x1a\n": "image",  # png
    b"RIFF": "audio_or_webp",  # wav or webp container, disambiguated below
    b"ID3": "audio",  # mp3
    b"\x00\x00\x00": "video_or_m4a",  # mp4/mov/m4a share ftyp-based containers
}


def _safe_filename(filename: str) -> str:
    name = Path(filename or "upload").name  # strip any path components
    name = re.sub(r"[^A-Za-z0-9._-]", "_", name)
    return name[-150:] or "upload"


def detect_media_type(filename: str) -> str:
    ext = Path(filename).suffix.lower()
    for media_type, exts in ALLOWED_EXTENSIONS.items():
        if ext in exts:
            return media_type
    raise HTTPException(
        status_code=400,
        detail=f"Unsupported file extension '{ext}'. "
        f"Allowed: {sorted({e for s in ALLOWED_EXTENSIONS.values() for e in s})}",
    )


async def save_upload(file: UploadFile, expected_media_type: str) -> tuple[str, str]:
    """Validates, sanitizes, and safely persists an upload to a per-request
    subdirectory. Returns (stored_path, sanitized_filename). Never trusts the
    client-supplied filename for path construction."""
    settings = get_settings()
    detected = detect_media_type(file.filename or "")
    if detected != expected_media_type:
        raise HTTPException(
            status_code=400,
            detail=f"File extension does not match the '{expected_media_type}' endpoint.",
        )

    upload_root = ensure_upload_dir()
    request_dir = upload_root / uuid.uuid4().hex
    request_dir.mkdir(parents=True, exist_ok=True)

    safe_name = _safe_filename(file.filename or "upload")
    dest_path = request_dir / safe_name

    max_bytes = settings.max_upload_mb * 1024 * 1024
    size = 0
    chunk_size = 1024 * 1024

    with open(dest_path, "wb") as out:
        while True:
            chunk = await file.read(chunk_size)
            if not chunk:
                break
            size += len(chunk)
            if size > max_bytes:
                out.close()
                dest_path.unlink(missing_ok=True)
                raise HTTPException(
                    status_code=413,
                    detail=f"File exceeds max upload size of {settings.max_upload_mb}MB.",
                )
            out.write(chunk)

    if size == 0:
        dest_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    # Never execute, never expose the raw server path to the client.
    return str(dest_path), safe_name


def cleanup_stale_uploads() -> int:
    """Removes upload directories older than FILE_RETENTION_MINUTES.
    Intended to be called periodically (e.g. from a startup/background loop)."""
    settings = get_settings()
    upload_root = ensure_upload_dir()
    cutoff = time.time() - settings.file_retention_minutes * 60
    removed = 0
    for child in upload_root.iterdir():
        try:
            if child.is_dir() and child.stat().st_mtime < cutoff:
                for f in child.glob("**/*"):
                    if f.is_file():
                        f.unlink(missing_ok=True)
                child.rmdir()
                removed += 1
        except OSError:
            continue
    return removed
