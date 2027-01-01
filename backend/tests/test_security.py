from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_security_headers_present() -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.headers["X-Content-Type-Options"] == "nosniff"
    assert res.headers["X-Frame-Options"] == "DENY"
    assert "Referrer-Policy" in res.headers
    assert "Permissions-Policy" in res.headers


def test_oversized_url_rejected() -> None:
    res = client.post("/api/roadmaps", json={"url": "https://youtube.com/playlist?list=" + "a" * 500})
    assert res.status_code == 422


def test_feedback_rate_limit(monkeypatch) -> None:
    from app.api import feedback as feedback_api
    from tests.test_feedback import FakeFeedbackStore

    monkeypatch.setattr(feedback_api, "get_feedback_store", lambda: FakeFeedbackStore())
    feedback_api._feedback_limiter._hits.clear()  # noqa: SLF001
    for _ in range(5):
        r = client.post("/api/feedback", json={"rating": 5, "message": "Great app!"})
        assert r.status_code == 201
    r_limited = client.post("/api/feedback", json={"rating": 5, "message": "Great app!"})
    assert r_limited.status_code == 429
