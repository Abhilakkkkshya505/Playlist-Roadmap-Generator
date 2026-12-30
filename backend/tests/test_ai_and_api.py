from fastapi.testclient import TestClient

from app.ai.provider import FakeAIProvider
from app.api import jobs as jobs_api
from app.extraction.models import ExtractedPlaylist, ExtractedVideo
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
                    title="Intro",
                    url="https://www.youtube.com/watch?v=v1",
                    duration_seconds=600,
                ),
                ExtractedVideo(
                    position=2,
                    video_id="v2",
                    title="Core Concepts",
                    url="https://www.youtube.com/watch?v=v2",
                    duration_seconds=1200,
                ),
            ],
            excluded=[],
        )


def test_generate_roadmap_invariants() -> None:
    playlist = FakeExtractor().extract("https://www.youtube.com/playlist?list=PL1234567890")
    roadmap = generate_roadmap(playlist, FakeAIProvider())
    assert len(roadmap.items) == 2
    phase_item_ids = [item_id for p in roadmap.phases for item_id in p.item_ids]
    assert phase_item_ids == [item.id for item in roadmap.items]


def test_api_create_and_get_job(monkeypatch) -> None:
    monkeypatch.setattr(jobs_api, "get_extractor", lambda: FakeExtractor())
    monkeypatch.setattr(jobs_api, "get_ai_provider", lambda: FakeAIProvider())

    client = TestClient(app)
    res = client.post("/api/roadmaps", json={"url": "https://www.youtube.com/playlist?list=PL1234567890"})
    assert res.status_code == 202
    job_id = res.json()["jobId"]

    job_res = client.get(f"/api/jobs/{job_id}")
    assert job_res.status_code == 200
    body = job_res.json()
    assert body["status"] == "done"
    assert len(body["roadmap"]["items"]) == 2
