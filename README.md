# UnmaskAI

Multimodal deepfake detection platform. Upload an image, video, or audio clip and get back
an explainable, probability-based assessment — not a bare "real/fake" verdict.

> **This is Phase 1 of the build.** The application architecture, API, database, background
> job processing, multimodal fusion, and explainability layer are all real and fully wired
> end-to-end. The three analysis pipelines (image, video, audio) currently return
> **deterministic mock scores**, clearly labeled as such in every API response
> (`model_versions` + `type: mock` in `models.yaml`), because no pretrained deepfake-detection
> weights are bundled in this environment. See [Development phases](#development-phases) for
> the path to real models.

## Quick start (local, no Docker)

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs
Health check: http://localhost:8000/api/health

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api/*` to `http://127.0.0.1:8000`.

### Tests

```bash
cd backend
pip install -r requirements.txt   # includes pytest
python -m pytest ../tests -v
```

## Quick start (Docker)

```bash
docker compose up --build
```

Frontend: http://localhost:5173 (nginx, proxies `/api` to the backend container)
Backend: http://localhost:8000

By default this uses SQLite. To use Postgres instead, uncomment the `postgres` service in
`docker-compose.yml` and point `DATABASE_URL` at it (see the comment in that file).

## Architecture

```
                    UNMASKAI
                       │
                 Web Frontend (React + TS + Tailwind)
                       │
                    REST API
                       │
                 FastAPI Backend
                       │
        ┌──────────────┼──────────────┐
        │              │              │
   Image Pipeline  Video Pipeline  Audio Pipeline
        │              │              │
        └──────────────┼──────────────┘
                       │
                Multimodal Fusion
                       │
                Explainable Results
```

- **Backend**: FastAPI, async SQLAlchemy (SQLite by default, Postgres via `DATABASE_URL`),
  background task processing for uploads, rate limiting (slowapi), file validation/sanitization.
- **Frontend**: React + TypeScript + Tailwind, "forensic console" dark UI (Space Grotesk /
  Inter / IBM Plex Mono, cyan/amber/red/green signal-status palette). Polls the analysis
  status endpoint to drive a live stage tracker, then renders a results dashboard with score
  gauges, a frame-by-frame evidence timeline (video), detected indicators, and a plain-language
  explanation.
- **Model registry** (`backend/models.yaml`): every pipeline's name/version/type lives here,
  decoupled from application code, so models can be swapped without touching the pipeline logic.
  `type` is one of `pretrained | fine_tuned | heuristic | mock` and is surfaced in every API
  response so results are never presented with more certainty than they've earned.

## API

| Method | Path | Description |
|---|---|---|
| POST | `/api/analyze/image` | Upload an image (`multipart/form-data`, field `file`) |
| POST | `/api/analyze/video` | Upload a video |
| POST | `/api/analyze/audio` | Upload an audio file |
| GET | `/api/analysis/{id}` | Poll status/result |
| GET | `/api/analysis/{id}/frames` | Frame-level scores (video only) |
| GET | `/api/health` | Health check + active model registry |

### Example

```bash
curl -X POST http://localhost:8000/api/analyze/image -F "file=@photo.jpg"
# {"analysis_id": "e4c8139965b2", "status": "processing", "media_type": "image"}

curl http://localhost:8000/api/analysis/e4c8139965b2
# {
#   "status": "completed",
#   "visual_score": 0.0621,
#   "overall_score": 0.0621,
#   "classification": "likely_real",
#   "risk_level": "LOW",
#   "indicators": [],
#   "explanation": ["Overall assessment: Likely authentic (probabilistic, not definitive proof).", ...],
#   "disclaimer": "AI-generated media detection is probabilistic and can produce false positives ..."
# }
```

Supported formats: images (`jpg`, `jpeg`, `png`, `webp`), video (`mp4`, `mov`, `avi`, `mkv`),
audio (`wav`, `mp3`, `m4a`). Max upload size and file retention window are configured in `.env`.

## Project structure

```
unmaskai/
├── frontend/           React + TS + Tailwind dashboard
├── backend/
│   ├── app/
│   │   ├── api/         Routes
│   │   ├── database/    SQLAlchemy models + session
│   │   ├── schemas/     Pydantic request/response models
│   │   ├── services/    File handling, analysis orchestration
│   │   ├── pipelines/   image/ video/ audio/ fusion/ (mock in Phase 1)
│   │   └── explainability/
│   ├── models.yaml       Model registry (name/version/type per pipeline)
│   └── requirements.txt
├── tests/                pytest unit tests (fusion logic, file validation)
├── docker/                Dockerfiles + nginx config
└── docker-compose.yml
```

## Development phases

This project is built incrementally, per the original brief:

- [x] **Phase 1** — Application architecture, working upload → analysis → results flow, mock scores
- [ ] Phase 2 — Real image deepfake detection (face detection + forensic signal extraction)
- [ ] Phase 3 — Real video pipeline (frame sampling, per-frame scoring, temporal consistency)
- [ ] Phase 4 — Real audio/voice pipeline (acoustic features, voice deepfake model)
- [ ] Phase 5 — Real audio-video synchronization scoring
- [ ] Phase 6 — Retune multimodal fusion against real component scores
- [ ] Phase 7 — Richer explainability (heatmaps, spectrograms, click-to-inspect frames)
- [ ] Phase 8 — Model evaluation (accuracy/precision/recall/F1/ROC-AUC on a held-out set)
- [ ] Phase 9 — Security hardening, performance optimization
- [ ] Phase 10 — Production deployment

Each pipeline module (`app/pipelines/{image,video,audio}/pipeline.py`) documents its extension
point: replacing `run()`'s mock body with a real model requires no changes anywhere else in the
codebase, since the function signature and result shape are already the contract the rest of the
system depends on.

## Important disclaimer

AI-generated media detection is probabilistic and can produce false positives and false
negatives. Results from this system should not be treated as definitive proof of manipulation.
