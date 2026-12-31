import json
from datetime import UTC, datetime
from pathlib import Path

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from app.core.security import RateLimiter

router = APIRouter(prefix="/api")
_feedback_limiter = RateLimiter(max_requests=5, window_seconds=60)

_DATA_DIR = Path(__file__).resolve().parents[2] / "data"
_FEEDBACK_FILE = _DATA_DIR / "feedback.jsonl"


class FeedbackRequest(BaseModel):
    rating: int = Field(ge=1, le=5)
    message: str = Field(min_length=3, max_length=2000)
    email: str | None = Field(default=None, max_length=254)
    website: str = ""  # honeypot field


@router.post("/feedback", status_code=201)
def submit_feedback(req: FeedbackRequest, request: Request) -> dict[str, str]:
    _feedback_limiter.check(request)
    if req.website.strip():
        raise HTTPException(status_code=400, detail="Invalid submission.")

    _DATA_DIR.mkdir(parents=True, exist_ok=True)
    entry = {
        "timestamp": datetime.now(UTC).isoformat(),
        "rating": req.rating,
        "message": req.message.strip(),
        "email": req.email.strip() if req.email else None,
    }
    with _FEEDBACK_FILE.open("a", encoding="utf-8") as f:
        f.write(json.dumps(entry) + "\n")

    return {"status": "ok", "message": "Thank you for your feedback!"}
