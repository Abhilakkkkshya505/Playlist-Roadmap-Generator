from typing import Self

from app.extraction.transcript import (
    CachedTranscriptProvider,
    TranscriptResult,
    TranscriptSegment,
    YtDlpTranscriptProvider,
    chunk_transcript,
    clean_segments,
    format_timestamp,
)
from app.roadmap.quality import expected_task_count, validate_task_quality
from app.roadmap.sources import match_curated_sources


class CountingProvider:
    def __init__(self) -> None:
        self.calls = 0

    def get_transcript(self, video_id: str, language: str = "en") -> TranscriptResult:
        self.calls += 1
        return TranscriptResult(
            video_id=video_id,
            language=language,
            source="manual",
            segments=[TranscriptSegment(start_seconds=5, text="Hello [Music] um world")],
        )


def test_clean_and_chunk_transcript() -> None:
    segs = [
        TranscriptSegment(start_seconds=0, text="Um hello [Music] world"),
        TranscriptSegment(start_seconds=10, text="This video is sponsored by Acme VPN"),
        TranscriptSegment(start_seconds=20, text="Now we learn Flexbox alignment"),
    ]
    cleaned = clean_segments(segs)
    assert len(cleaned) == 2
    assert cleaned[0].text == "hello world"
    assert format_timestamp(65) == "01:05"

    chunks = chunk_transcript(cleaned, max_chars=40)
    assert len(chunks) >= 1
    assert "[00:20]" in "\n".join(chunks)


def test_cached_transcript_provider() -> None:
    inner = CountingProvider()
    cached = CachedTranscriptProvider(inner)
    cached.get_transcript("abc", "en")
    cached.get_transcript("abc", "en")
    assert inner.calls == 1


def test_expected_task_count() -> None:
    assert expected_task_count(300) == 1
    assert expected_task_count(1200) == 2
    assert expected_task_count(2400) == 3
    assert expected_task_count(4200) == 4


def test_validate_task_quality() -> None:
    errs = validate_task_quality(
        title="Learn HTML hyperlinks",
        done_when="ok",
        video_title="Learn HTML hyperlinks",
        existing_titles=[],
    )
    assert len(errs) == 3

    dup_errs = validate_task_quality(
        title="Build a validated contact form",
        done_when="Submitting empty fields triggers browser validation.",
        video_title="HTML forms crash course",
        existing_titles=["Build a validated contact form"],
    )
    assert any("too similar" in e for e in dup_errs)


def test_match_curated_sources() -> None:
    links = match_curated_sources("Learn HTML hyperlinks and Flexbox")
    urls = [link.url for link in links]
    assert any("developer.mozilla.org" in u for u in urls)
    assert len(links) <= 3


def test_ytdlp_transcript_provider_circuit_breaks_on_bot_block(monkeypatch) -> None:
    calls = 0

    class FakeYDL:
        def __init__(self, _opts: dict) -> None:
            pass

        def __enter__(self) -> Self:
            return self

        def __exit__(self, *_args: object) -> None:
            pass

        def extract_info(self, _url: str, download: bool = False) -> dict:
            nonlocal calls
            calls += 1
            raise RuntimeError("Sign in to confirm you're not a bot")

    monkeypatch.setattr("app.extraction.transcript.yt_dlp.YoutubeDL", FakeYDL)
    provider = YtDlpTranscriptProvider()
    assert provider.get_transcript("vid1").source == "none"
    assert provider.get_transcript("vid2").source == "none"
    assert calls == 1
