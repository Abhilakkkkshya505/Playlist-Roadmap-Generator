from fastapi.testclient import TestClient

from app.ai.provider import FakeAIProvider
from app.api import jobs as jobs_api
from app.extraction.models import ExtractedPlaylist, ExtractedVideo
from app.extraction.transcript import UnavailableTranscriptProvider
from app.main import app
from app.roadmap.generator import generate_roadmap


class FakeExtractor:
    def extract(self, raw_url: str, max_videos: int = 300) -> ExtractedPlaylist:
        return ExtractedPlaylist(
            playlist_id="PL1234567890",
            title="Test Course",
            channel="Test Channel",
            source_url=raw_url,
            videos=[
                ExtractedVideo(
                    position=1,
                    video_id="v1",
                    title="Intro to Python",
                    url="https://www.youtube.com/watch?v=v1",
                    duration_seconds=300,
                ),
                ExtractedVideo(
                    position=2,
                    video_id="v2",
                    title="FastAPI Routing",
                    url="https://www.youtube.com/watch?v=v2",
                    duration_seconds=1500,
                ),
            ],
            excluded=[],
        )


class FailingAIProvider:
    def generate_structured(self, prompt: str, response_model):
        raise RuntimeError("429 Too Many Requests")


def test_generate_roadmap_invariants() -> None:
    playlist = FakeExtractor().extract("https://www.youtube.com/playlist?list=PL1234567890")
    roadmap = generate_roadmap(playlist, FakeAIProvider())
    assert len(roadmap.items) == 2
    assert len(roadmap.items[0].assignments) == 1
    assert len(roadmap.items[1].assignments) == 2
    phase_item_ids = [item_id for p in roadmap.phases for item_id in p.item_ids]
    assert phase_item_ids == [item.id for item in roadmap.items]


def test_api_create_and_get_job(monkeypatch) -> None:
    monkeypatch.setattr(jobs_api, "get_extractor", lambda: FakeExtractor())
    monkeypatch.setattr(jobs_api, "get_ai_provider", lambda: FakeAIProvider())
    monkeypatch.setattr(jobs_api, "get_transcript_provider", lambda: UnavailableTranscriptProvider())
    jobs_api._roadmap_limiter._hits.clear()

    client = TestClient(app)
    res = client.post("/api/roadmaps", json={"url": "https://www.youtube.com/playlist?list=PL1234567890"})
    assert res.status_code == 202
    job_id = res.json()["jobId"]

    job_res = client.get(f"/api/jobs/{job_id}")
    assert job_res.status_code == 200
    body = job_res.json()
    assert body["status"] == "done"
    assert len(body["roadmap"]["items"]) == 2
    assert len(body["roadmap"]["items"][1]["assignments"]) == 2


def test_api_surfaces_ai_failure_instead_of_silent_fallback(monkeypatch) -> None:
    monkeypatch.setattr(jobs_api, "get_extractor", lambda: FakeExtractor())
    monkeypatch.setattr(jobs_api, "get_ai_provider", lambda: FailingAIProvider())
    monkeypatch.setattr(jobs_api, "get_transcript_provider", lambda: UnavailableTranscriptProvider())
    jobs_api._roadmap_limiter._hits.clear()

    client = TestClient(app)
    res = client.post("/api/roadmaps", json={"url": "https://www.youtube.com/playlist?list=PL1234567890"})
    assert res.status_code == 202
    job_id = res.json()["jobId"]

    job_res = client.get(f"/api/jobs/{job_id}")
    assert job_res.status_code == 200
    body = job_res.json()
    assert body["status"] == "failed"
    assert body["roadmap"] is None
    assert body["error"]["retryable"] is True
    assert "429" in body["error"]["message"]


def test_api_regenerate_assignment(monkeypatch) -> None:
    monkeypatch.setattr(jobs_api, "get_ai_provider", lambda: FakeAIProvider())
    monkeypatch.setattr(jobs_api, "get_transcript_provider", lambda: UnavailableTranscriptProvider())
    jobs_api._roadmap_limiter._hits.clear()

    client = TestClient(app)
    res = client.post(
        "/api/assignments/regenerate",
        json={
            "video_id": "v1",
            "video_title": "HTML Links",
            "duration_seconds": 300,
            "direction": "harder",
            "current_title": "Old Task",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["assignment"]["difficulty"] == "hard"
