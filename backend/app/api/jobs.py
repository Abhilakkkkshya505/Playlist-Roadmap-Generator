import asyncio
import json
import uuid
from collections.abc import AsyncGenerator
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.ai.provider import AIProvider, FakeAIProvider, GroqAIProvider
from app.core.security import RateLimiter
from app.extraction.extractor import PlaylistExtractor, YtDlpPlaylistExtractor
from app.extraction.models import ExcludedVideo, ExtractionError
from app.roadmap.generator import generate_roadmap
from app.roadmap.models import Roadmap

router = APIRouter(prefix="/api")


class CreateRoadmapRequest(BaseModel):
    url: str = Field(min_length=10, max_length=500)


_roadmap_limiter = RateLimiter(max_requests=5, window_seconds=60)


class ApiError(BaseModel):
    code: str
    message: str
    retryable: bool = False


@dataclass
class JobRecord:
    job_id: str
    url: str
    status: str = "queued"
    stage: str = "queued"
    message: str = "Queued"
    roadmap: Roadmap | None = None
    excluded_videos: list[ExcludedVideo] = field(default_factory=list)
    error: ApiError | None = None
    expires_at: datetime = field(default_factory=lambda: datetime.now(UTC) + timedelta(hours=1))


class InMemoryJobStore:
    """Single-process in-memory job store with 1-hour expiry."""

    def __init__(self) -> None:
        self._jobs: dict[str, JobRecord] = {}

    def create(self, url: str) -> JobRecord:
        self._prune()
        job_id = str(uuid.uuid4())
        rec = JobRecord(job_id=job_id, url=url)
        self._jobs[job_id] = rec
        return rec

    def get(self, job_id: str) -> JobRecord | None:
        self._prune()
        return self._jobs.get(job_id)

    def _prune(self) -> None:
        now = datetime.now(UTC)
        expired = [k for k, v in self._jobs.items() if v.expires_at < now]
        for k in expired:
            del self._jobs[k]


job_store = InMemoryJobStore()


def get_extractor() -> PlaylistExtractor:
    return YtDlpPlaylistExtractor()


def get_ai_provider() -> AIProvider:
    from app.main import settings

    if settings.ai_provider == "fake" or not settings.groq_api_key:
        return FakeAIProvider()
    return GroqAIProvider(api_key=settings.groq_api_key, model=settings.ai_model)


def _run_job(job_id: str, extractor: PlaylistExtractor, ai: AIProvider) -> None:
    job = job_store.get(job_id)
    if not job:
        return
    try:
        job.status = "running"
        job.stage = "extracting"
        job.message = "Extracting playlist metadata"
        playlist = extractor.extract(job.url)
        job.excluded_videos = playlist.excluded

        def on_progress(stage: str, msg: str) -> None:
            job.stage = stage
            job.message = msg

        try:
            roadmap = generate_roadmap(playlist, ai, on_progress=on_progress)
        except Exception:
            if isinstance(ai, FakeAIProvider):
                raise
            on_progress("structuring", "AI provider unavailable; using local roadmap generator")
            roadmap = generate_roadmap(playlist, FakeAIProvider(), on_progress=on_progress)
        job.roadmap = roadmap
        job.status = "done"
        job.stage = "done"
        job.message = "Roadmap ready"
    except ExtractionError as exc:
        job.status = "failed"
        job.stage = "failed"
        job.error = ApiError(code=exc.code.value, message=exc.message, retryable=exc.retryable)
    except Exception as exc:  # noqa: BLE001
        job.status = "failed"
        job.stage = "failed"
        msg = str(exc)
        if "429" in msg:
            msg = "Groq rate limit reached (429). Please wait a few seconds and try again."
        else:
            msg = "Failed to generate roadmap. Please try again."
        job.error = ApiError(
            code="GENERATION_FAILED",
            message=msg,
            retryable=True,
        )


@router.post("/roadmaps", status_code=202)
def create_roadmap(
    req: CreateRoadmapRequest,
    request: Request,
    background_tasks: BackgroundTasks,
) -> dict[str, str]:
    _roadmap_limiter.check(request)
    job = job_store.create(req.url)
    background_tasks.add_task(_run_job, job.job_id, get_extractor(), get_ai_provider())
    return {"jobId": job.job_id}


@router.get("/jobs/{job_id}")
def get_job(job_id: str) -> dict[str, object]:
    job = job_store.get(job_id)
    if not job:
        raise HTTPException(
            status_code=404,
            detail={"code": "JOB_NOT_FOUND", "message": "Job not found or expired.", "retryable": False},
        )
    return {
        "jobId": job.job_id,
        "status": job.status,
        "stage": job.stage,
        "message": job.message,
        "roadmap": job.roadmap.model_dump() if job.roadmap else None,
        "excludedVideos": [e.model_dump() for e in job.excluded_videos],
        "error": job.error.model_dump() if job.error else None,
    }


@router.get("/jobs/{job_id}/events")
async def job_events(job_id: str) -> StreamingResponse:
    async def event_stream() -> AsyncGenerator[str, None]:
        last_stage = ""
        for _ in range(120):
            job = job_store.get(job_id)
            if not job:
                yield f"data: {json.dumps({'stage': 'failed', 'message': 'Job not found'})}\n\n"
                return
            if job.stage != last_stage:
                last_stage = job.stage
                yield f"data: {json.dumps({'stage': job.stage, 'message': job.message})}\n\n"
            if job.status in {"done", "failed"}:
                return
            await asyncio.sleep(0.25)

    return StreamingResponse(event_stream(), media_type="text/event-stream")
