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


def test_feedback_rate_limit() -> None:
    for _ in range(5):
        r = client.post("/api/feedback", json={"rating": 5, "message": "Great app!"})
        assert r.status_code in {201, 429}
    r_limited = client.post("/api/feedback", json={"rating": 5, "message": "Great app!"})
    assert r_limited.status_code == 429
