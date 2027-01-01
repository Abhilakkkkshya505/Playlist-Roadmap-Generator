from typing import Any

from fastapi.testclient import TestClient

from app.api import feedback as feedback_api
from app.api.feedback import PublicFeedbackItem, PublicFeedbackResponse
from app.main import app

client = TestClient(app)


class FakeFeedbackStore:
    def __init__(self) -> None:
        self.rows: list[dict[str, Any]] = []

    def insert(self, payload: dict[str, Any]) -> None:
        self.rows.append({**payload, "created_at": "2027-01-01T12:00:00Z"})

    def list_public(self, limit: int, offset: int) -> PublicFeedbackResponse:
        visible = [r for r in self.rows if r["status"] == "approved" and r["allow_public"]]
        page = visible[offset : offset + limit]
        avg = round(sum(r["rating"] for r in visible) / len(visible), 1) if visible else None
        return PublicFeedbackResponse(
            items=[
                PublicFeedbackItem(
                    rating=r["rating"],
                    message=r["message"],
                    display_name=r.get("display_name"),
                    created_at=r["created_at"],
                )
                for r in page
            ],
            total=len(visible),
            average_rating=avg,
            has_more=(offset + len(page)) < len(visible),
        )


def test_feedback_validation_and_pending_privacy(monkeypatch) -> None:
    store = FakeFeedbackStore()
    monkeypatch.setattr(feedback_api, "get_feedback_store", lambda: store)
    feedback_api._feedback_limiter._hits.clear()  # noqa: SLF001

    # Too short message
    bad_msg = client.post("/api/feedback", json={"rating": 5, "message": "Hi"})
    assert bad_msg.status_code == 422

    # Invalid email
    bad_email = client.post("/api/feedback", json={"rating": 5, "message": "Great tool!", "email": "not-an-email"})
    assert bad_email.status_code == 422

    # Valid submission is stored as pending
    ok = client.post(
        "/api/feedback",
        json={
            "rating": 5,
            "message": "Very helpful for DSA prep!",
            "display_name": "Asha",
            "email": "private@example.com",
            "allow_public": True,
        },
    )
    assert ok.status_code == 201
    assert store.rows[0]["status"] == "pending"

    # Pending entry must NOT appear in GET /api/feedback
    res_empty = client.get("/api/feedback")
    assert res_empty.status_code == 200
    assert res_empty.json()["items"] == []
    assert res_empty.json()["total"] == 0

    # Approve row and confirm email is NEVER returned
    store.rows[0]["status"] = "approved"
    res_pub = client.get("/api/feedback")
    assert res_pub.status_code == 200
    body = res_pub.json()
    assert body["total"] == 1
    assert body["average_rating"] == 5.0
    assert "email" not in body["items"][0]
    assert "private@example.com" not in res_pub.text


def test_submit_feedback_honeypot_blocked(monkeypatch) -> None:
    store = FakeFeedbackStore()
    monkeypatch.setattr(feedback_api, "get_feedback_store", lambda: store)
    feedback_api._feedback_limiter._hits.clear()  # noqa: SLF001

    res = client.post(
        "/api/feedback",
        json={"rating": 5, "message": "Spam message", "website": "https://spam.example.com"},
    )
    assert res.status_code == 400
    assert store.rows == []
