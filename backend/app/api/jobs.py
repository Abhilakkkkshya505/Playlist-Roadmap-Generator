import asyncio
import json
import uuid
from collections.abc import AsyncGenerator
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.ai.provider import (
    AIProvider,
    FakeAIProvider,
    FallbackAIProvider,
    GeminiAIProvider,
    GroqAIProvider,
)
from app.core.security import RateLimiter
from app.extraction.extractor import PlaylistExtractor, YtDlpPlaylistExtractor
from app.extraction.models import ExcludedVideo, ExtractionError
from app.extraction.transcript import (
    CachedTranscriptProvider,
    TranscriptProvider,
    YtDlpTranscriptProvider,
    chunk_transcript,
)
from app.roadmap.generator import generate_roadmap
from app.roadmap.models import Assignment, Roadmap, TaskBatchResponse
from app.roadmap.quality import score_assignment
from app.roadmap.sources import match_curated_sources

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


def get_transcript_provider() -> TranscriptProvider:
    return CachedTranscriptProvider(YtDlpTranscriptProvider())


def _supabase_headers() -> dict[str, str]:
    from app.main import settings

    return {
        "apikey": settings.supabase_service_role_key,
        "Authorization": f"Bearer {settings.supabase_service_role_key}",
        "Content-Type": "application/json",
    }


def _load_cached_roadmap(playlist_id: str) -> Roadmap | None:
    from app.main import settings

    if not settings.supabase_url or not settings.supabase_service_role_key:
        return None
    try:
        import httpx

        url = f"{settings.supabase_url.rstrip('/')}/rest/v1/playlist_cache"
        res = httpx.get(
            url,
            headers=_supabase_headers(),
            params={
                "playlist_id": f"eq.{playlist_id}",
                "schema_version": "eq.2",
                "select": "roadmap",
                "limit": "1",
            },
            timeout=5.0,
        )
        if res.status_code == 200:
            rows = res.json()
            if rows and isinstance(rows, list) and rows[0].get("roadmap"):
                return Roadmap.model_validate(rows[0]["roadmap"])
    except Exception as exc:  # noqa: BLE001
        import logging

        logging.getLogger(__name__).warning("playlist_cache_load_failed err=%s", exc)
    return None


def _save_cached_roadmap(playlist_id: str, roadmap: Roadmap) -> None:
    from app.main import settings

    if not settings.supabase_url or not settings.supabase_service_role_key:
        return
    try:
        import httpx

        url = f"{settings.supabase_url.rstrip('/')}/rest/v1/playlist_cache"
        headers = {**_supabase_headers(), "Prefer": "resolution=merge-duplicates"}
        httpx.post(
            url,
            headers=headers,
            json={
                "playlist_id": playlist_id,
                "schema_version": 2,
                "roadmap": roadmap.model_dump(mode="json"),
            },
            timeout=5.0,
        )
    except Exception as exc:  # noqa: BLE001
        import logging

        logging.getLogger(__name__).warning("playlist_cache_save_failed err=%s", exc)


def get_ai_provider() -> AIProvider:
    from app.main import settings

    if settings.ai_provider == "fake":
        return FakeAIProvider()

    providers: list[AIProvider] = []
    if settings.gemini_api_key:
        providers.append(
            GeminiAIProvider(api_key=settings.gemini_api_key, model=settings.gemini_model)
        )
    if settings.groq_api_key:
        providers.append(
            GroqAIProvider(api_key=settings.groq_api_key, model=settings.ai_model)
        )
    if not providers:
        raise RuntimeError("No AI provider key is configured on the server.")
    return providers[0] if len(providers) == 1 else FallbackAIProvider(providers)


def _run_job(
    job_id: str,
    extractor: PlaylistExtractor,
    ai: AIProvider,
    transcript_provider: TranscriptProvider,
) -> None:
    job = job_store.get(job_id)
    if not job:
        return
    try:
        job.status = "running"
        job.stage = "extracting"
        job.message = "Extracting playlist metadata"
        playlist = extractor.extract(job.url)
        job.excluded_videos = playlist.excluded

        cached = _load_cached_roadmap(playlist.playlist_id)
        if cached is not None:
            job.roadmap = cached
            job.status = "done"
            job.stage = "done"
            job.message = "Roadmap ready (cached)"
            return

        def on_progress(stage: str, msg: str) -> None:
            job.stage = stage
            job.message = msg

        roadmap = generate_roadmap(
            playlist,
            ai,
            on_progress=on_progress,
            transcript_provider=transcript_provider,
        )
        _save_cached_roadmap(playlist.playlist_id, roadmap)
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
            msg = "Groq rate limit reached (429). Please wait a few seconds and retry."
        elif "GROQ_API_KEY" in msg:
            msg = "AI provider key is not configured on the server."
        else:
            msg = f"Failed to generate roadmap: {msg[:180]}"
        job.error = ApiError(
            code="GENERATION_FAILED",
            message=msg,
            retryable=True,
        )


class RegenerateAssignmentRequest(BaseModel):
    video_id: str
    video_title: str
    duration_seconds: int = Field(ge=1)
    direction: str = Field(default="regenerate", pattern="^(regenerate|harder|easier)$")
    current_title: str = ""


@router.post("/assignments/regenerate")
def regenerate_assignment(req: RegenerateAssignmentRequest, request: Request) -> dict[str, object]:
    _roadmap_limiter.check(request)
    try:
        ai = get_ai_provider()
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail={"code": "AI_NOT_CONFIGURED", "message": str(exc), "retryable": False},
        ) from exc

    tr = get_transcript_provider().get_transcript(req.video_id)
    chunks = chunk_transcript(tr.segments, max_chars=2500)
    excerpt = "\n...\n".join(chunks[:2]) if chunks else ""
    mins = max(1, round(req.duration_seconds / 60))
    hint = (
        "Make the assignment noticeably harder with deeper edge cases."
        if req.direction == "harder"
        else (
            "Make the assignment gentler and easier to start."
            if req.direction == "easier"
            else "Write a fresh, different assignment type and scenario."
        )
    )
    prompt = (
        f"Phase: Single Assignment Regeneration\n"
        f"{hint} Avoid repeating: {req.current_title}\n"
        f"ITEM:1:{mins}: <video_title>{req.video_title}</video_title> (target_assignments=1)\n"
    )
    if excerpt:
        prompt += f"<transcript>\n{excerpt}\n</transcript>\n"

    res = ai.generate_structured(prompt, TaskBatchResponse)
    draft = res.items[0].assignments[0]
    if req.direction == "harder":
        draft.difficulty = "hard"
    elif req.direction == "easier":
        draft.difficulty = "easy"

    has_tr = tr.source != "none"
    built = Assignment(
        **draft.model_dump(),
        id=f"regen-{req.video_id}",
        sources=match_curated_sources(f"{req.video_title} {draft.title} {' '.join(draft.concepts)}"),
        quality=score_assignment(draft, req.video_title, [req.current_title], has_tr),
    )
    return {"assignment": built.model_dump(), "transcript_source": tr.source}


@router.post("/roadmaps", status_code=202)
def create_roadmap(
    req: CreateRoadmapRequest,
    request: Request,
    background_tasks: BackgroundTasks,
) -> dict[str, str]:
    _roadmap_limiter.check(request)
    try:
        ai = get_ai_provider()
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail={"code": "AI_NOT_CONFIGURED", "message": str(exc), "retryable": False},
        ) from exc
    job = job_store.create(req.url)
    background_tasks.add_task(_run_job, job.job_id, get_extractor(), ai, get_transcript_provider())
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
