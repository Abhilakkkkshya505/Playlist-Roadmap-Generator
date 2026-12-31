from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_submit_feedback_success() -> None:
    res = client.post(
        "/api/feedback",
        json={"rating": 5, "message": "Very helpful for DSA prep!", "email": "student@example.com"},
    )
    assert res.status_code == 201
    assert res.json()["status"] == "ok"


def test_submit_feedback_honeypot_blocked() -> None:
    res = client.post(
        "/api/feedback",
        json={"rating": 5, "message": "Spam", "website": "https://spam.example.com"},
    )
    assert res.status_code == 400
