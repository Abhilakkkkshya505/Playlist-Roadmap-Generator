import pytest

from app.extraction.extractor import normalize_playlist_data
from app.extraction.models import ExtractionError, ExtractionErrorCode
from app.extraction.url_parser import canonical_playlist_url, parse_playlist_id


def test_parse_valid_playlist_urls() -> None:
    pid = "PLKnIA16_RmvYsvB8qkUQuJmJNuiCUJFPL"
    assert parse_playlist_id(f"https://www.youtube.com/playlist?list={pid}") == pid
    assert parse_playlist_id(f"https://youtu.be/abc123?list={pid}") == pid
    assert canonical_playlist_url(pid) == f"https://www.youtube.com/playlist?list={pid}"


def test_reject_mix_and_invalid_urls() -> None:
    with pytest.raises(ExtractionError) as exc1:
        parse_playlist_id("https://www.youtube.com/watch?v=abc&list=RDMM1234567890")
    assert exc1.value.code == ExtractionErrorCode.MIX_PLAYLIST

    with pytest.raises(ExtractionError) as exc2:
        parse_playlist_id("https://example.com/playlist?list=PL1234567890")
    assert exc2.value.code == ExtractionErrorCode.INVALID_URL


def test_normalize_excludes_unavailable_and_keeps_duplicates() -> None:
    raw = {
        "title": "LangGraph Course",
        "uploader": "CampusX",
        "entries": [
            {"id": "v1", "title": "Intro", "duration": 600},
            {"id": "v2", "title": "[Private video]", "duration": None},
            {"id": "v1", "title": "Intro", "duration": 600},
            {"id": "v3", "title": "Live stream", "duration": 0, "live_status": "is_live"},
        ],
    }
    result = normalize_playlist_data("PL1234567890", raw)
    assert len(result.videos) == 2
    assert result.videos[0].position == 1
    assert result.videos[1].position == 3
    assert len(result.excluded) == 2


def test_oversized_playlist_rejected() -> None:
    raw = {"entries": [{"id": f"v{i}", "title": f"V{i}", "duration": 60} for i in range(5)]}
    with pytest.raises(ExtractionError) as exc:
        normalize_playlist_data("PL1234567890", raw, max_videos=3)
    assert exc.value.code == ExtractionErrorCode.OVERSIZED_PLAYLIST
