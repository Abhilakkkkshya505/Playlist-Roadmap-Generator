import re
from typing import Any, Protocol

import httpx
from fastapi import APIRouter, HTTPException, Query, Request
from pydantic import BaseModel, Field, field_validator

from app.core.security import RateLimiter

router = APIRouter(prefix="/api")
_feedback_limiter = RateLimiter(max_requests=5, window_seconds=60)
_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class FeedbackRequest(BaseModel):
    rating: int = Field(ge=1, le=5)
    message: str = Field(min_length=5, max_length=1000)
    display_name: str | None = Field(default=None, max_length=80)
    email: str | None = Field(default=None, max_length=254)
    allow_public: bool = False
    website: str = ""  # honeypot field

    @field_validator("message")
    @classmethod
    def strip_and_check_message(cls, v: str) -> str:
        s = v.strip()
        if len(s) < 5:
            raise ValueError("Message must be at least 5 characters.")
        if len(s) > 1000:
            raise ValueError("Message must be at most 1000 characters.")
        return s

    @field_validator("display_name")
    @classmethod
    def clean_display_name(cls, v: str | None) -> str | None:
        if v is None:
            return None
        s = v.strip()
        return s if s else None

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str | None) -> str | None:
        if v is None:
            return None
        s = v.strip()
        if not s:
            return None
        if not _EMAIL_RE.match(s):
            raise ValueError("Please enter a valid email address.")
        return s


class PublicFeedbackItem(BaseModel):
    rating: int
    message: str
    display_name: str | None = None
    created_at: str


class PublicFeedbackResponse(BaseModel):
    items: list[PublicFeedbackItem]
    total: int
    average_rating: float | None = None
    has_more: bool


class FeedbackStore(Protocol):
    def insert(self, payload: dict[str, Any]) -> None: ...
    def list_public(self, limit: int, offset: int) -> PublicFeedbackResponse: ...


class SupabaseFeedbackStore:
    def __init__(self, url: str, service_role_key: str) -> None:
        self._base = f"{url.rstrip('/')}/rest/v1/feedback"
        self._headers = {
            "apikey": service_role_key,
            "Authorization": f"Bearer {service_role_key}",
            "Content-Type": "application/json",
        }

    def insert(self, payload: dict[str, Any]) -> None:
        with httpx.Client(timeout=10.0) as client:
            res = client.post(
                self._base,
                headers={**self._headers, "Prefer": "return=minimal"},
                json=payload,
            )
            res.raise_for_status()

    def list_public(self, limit: int, offset: int) -> PublicFeedbackResponse:
        with httpx.Client(timeout=10.0) as client:
            res = client.get(
                self._base,
                headers={**self._headers, "Prefer": "count=exact"},
                params={
                    "select": "rating,message,display_name,created_at",
                    "status": "eq.approved",
                    "allow_public": "eq.true",
                    "order": "created_at.desc",
                    "limit": str(limit),
                    "offset": str(offset),
                },
            )
            res.raise_for_status()
            rows = res.json()
            content_range = res.headers.get("content-range", "*/0")
            total = int(content_range.split("/")[-1]) if "/" in content_range and content_range.split("/")[-1].isdigit() else len(rows)

            avg: float | None = None
            if total > 0:
                avg_res = client.get(
                    self._base,
                    headers=self._headers,
                    params={
                        "select": "rating",
                        "status": "eq.approved",
                        "allow_public": "eq.true",
                    },
                )
                avg_res.raise_for_status()
                ratings = [int(r["rating"]) for r in avg_res.json()]
                if ratings:
                    avg = round(sum(ratings) / len(ratings), 1)

        items = [
            PublicFeedbackItem(
                rating=int(r["rating"]),
                message=str(r["message"]),
                display_name=r.get("display_name"),
                created_at=str(r["created_at"]),
            )
            for r in rows
        ]
        return PublicFeedbackResponse(
            items=items,
            total=total,
            average_rating=avg,
            has_more=(offset + len(items)) < total,
        )


def get_feedback_store() -> FeedbackStore:
    from app.main import settings

    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise HTTPException(
            status_code=503,
            detail={
                "code": "FEEDBACK_NOT_CONFIGURED",
                "message": "Feedback storage is not configured on the server.",
                "retryable": False,
            },
        )
    return SupabaseFeedbackStore(
        url=settings.supabase_url,
        service_role_key=settings.supabase_service_role_key,
    )


@router.post("/feedback", status_code=201)
def submit_feedback(req: FeedbackRequest, request: Request) -> dict[str, str]:
    _feedback_limiter.check(request)
    if req.website.strip():
        raise HTTPException(status_code=400, detail="Invalid submission.")

    store = get_feedback_store()
    try:
        store.insert(
            {
                "rating": req.rating,
                "message": req.message,
                "display_name": req.display_name,
                "email": req.email,
                "allow_public": req.allow_public,
                "status": "pending",
            }
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "code": "FEEDBACK_SAVE_FAILED",
                "message": "Could not save your feedback. Please try again.",
                "retryable": True,
            },
        ) from exc

    return {"status": "ok", "message": "Thank you! Your feedback has been submitted for review."}


@router.get("/feedback", response_model=PublicFeedbackResponse)
def list_public_feedback(
    limit: int = Query(default=6, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
) -> PublicFeedbackResponse:
    store = get_feedback_store()
    try:
        return store.list_public(limit=limit, offset=offset)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail={
                "code": "FEEDBACK_FETCH_FAILED",
                "message": "Could not load feedback right now.",
                "retryable": True,
            },
        ) from exc
