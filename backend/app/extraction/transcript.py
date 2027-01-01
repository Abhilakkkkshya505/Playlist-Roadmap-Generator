import json
import re
from typing import Any, Literal, Protocol

import httpx
import yt_dlp
from pydantic import BaseModel

_NOISE_RE = re.compile(r"\[(music|applause|laughter|cheering|intro|outro)\]", re.IGNORECASE)
_FILLER_RE = re.compile(r"\b(um+|uh+|er+|ah+)\b", re.IGNORECASE)
_SPONSOR_RE = re.compile(
    r"(this video is sponsored by|check out our sponsor|use promo code|like and subscribe|hit the bell|subscribe to the channel|thanks for watching)",
    re.IGNORECASE,
)


class TranscriptSegment(BaseModel):
    start_seconds: int
    text: str


class TranscriptResult(BaseModel):
    video_id: str
    language: str = "en"
    segments: list[TranscriptSegment] = []
    source: Literal["manual", "auto", "none"] = "none"


class TranscriptProvider(Protocol):
    def get_transcript(self, video_id: str, language: str = "en") -> TranscriptResult: ...


def format_timestamp(seconds: int) -> str:
    mins, secs = divmod(max(0, seconds), 60)
    hrs, mins = divmod(mins, 60)
    if hrs > 0:
        return f"{hrs:02d}:{mins:02d}:{secs:02d}"
    return f"{mins:02d}:{secs:02d}"


def clean_transcript_text(text: str) -> str:
    cleaned = _NOISE_RE.sub("", text)
    cleaned = _FILLER_RE.sub("", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def clean_segments(segments: list[TranscriptSegment]) -> list[TranscriptSegment]:
    out: list[TranscriptSegment] = []
    for seg in segments:
        if _SPONSOR_RE.search(seg.text):
            continue
        cleaned = clean_transcript_text(seg.text)
        if cleaned:
            out.append(TranscriptSegment(start_seconds=seg.start_seconds, text=cleaned))
    return out


def chunk_transcript(segments: list[TranscriptSegment], max_chars: int = 4000) -> list[str]:
    """Chunk timestamped transcript segments without silently truncating long videos."""
    chunks: list[str] = []
    current: list[str] = []
    current_len = 0
    for seg in clean_segments(segments):
        line = f"[{format_timestamp(seg.start_seconds)}] {seg.text}"
        if current and current_len + len(line) + 1 > max_chars:
            chunks.append("\n".join(current))
            current = [line]
            current_len = len(line)
        else:
            current.append(line)
            current_len += len(line) + 1
    if current:
        chunks.append("\n".join(current))
    return chunks


class CachedTranscriptProvider:
    """In-memory cache wrapper keyed by (video_id, language)."""

    def __init__(self, inner: TranscriptProvider) -> None:
        self._inner = inner
        self._cache: dict[tuple[str, str], TranscriptResult] = {}

    def get_transcript(self, video_id: str, language: str = "en") -> TranscriptResult:
        key = (video_id, language)
        if key not in self._cache:
            self._cache[key] = self._inner.get_transcript(video_id, language)
        return self._cache[key]


class UnavailableTranscriptProvider:
    """Default safe provider when no transcript backend is configured."""

    def get_transcript(self, video_id: str, language: str = "en") -> TranscriptResult:
        return TranscriptResult(video_id=video_id, language=language, segments=[], source="none")


class YtDlpTranscriptProvider:
    """Fetches manual captions first, then auto-generated captions via yt-dlp."""

    def __init__(self) -> None:
        self._bot_blocked = False

    def get_transcript(self, video_id: str, language: str = "en") -> TranscriptResult:
        if self._bot_blocked:
            return TranscriptResult(video_id=video_id, language=language, segments=[], source="none")

        url = f"https://www.youtube.com/watch?v={video_id}"
        opts: dict[str, Any] = {
            "skip_download": True,
            "writesubtitles": True,
            "writeautomaticsub": True,
            "subtitleslangs": [language],
            "quiet": True,
            "no_warnings": True,
            "socket_timeout": 10,
        }
        try:
            with yt_dlp.YoutubeDL(opts) as ydl:
                info = ydl.extract_info(url, download=False)
        except Exception as exc:  # noqa: BLE001
            # Stop hammering YouTube for remaining videos once a cloud IP is bot-blocked.
            msg = str(exc).lower()
            if "sign in to confirm" in msg or "not a bot" in msg:
                self._bot_blocked = True
            return TranscriptResult(video_id=video_id, language=language, segments=[], source="none")

        if not isinstance(info, dict):
            return TranscriptResult(video_id=video_id, language=language, segments=[], source="none")

        manual_subs = info.get("subtitles") or {}
        auto_subs = info.get("automatic_captions") or {}
        chosen_tracks = manual_subs.get(language)
        source: Literal["manual", "auto", "none"] = "manual" if chosen_tracks else "none"
        if not chosen_tracks:
            chosen_tracks = auto_subs.get(language)
            source = "auto" if chosen_tracks else "none"

        if not isinstance(chosen_tracks, list) or not chosen_tracks:
            return TranscriptResult(video_id=video_id, language=language, segments=[], source="none")

        json3_track = next((t for t in chosen_tracks if isinstance(t, dict) and t.get("ext") == "json3"), None)
        if not json3_track or not json3_track.get("url"):
            return TranscriptResult(video_id=video_id, language=language, segments=[], source="none")

        try:
            with httpx.Client(timeout=10.0) as client:
                res = client.get(str(json3_track["url"]))
                res.raise_for_status()
                payload = json.loads(res.text)
        except Exception:  # noqa: BLE001
            return TranscriptResult(video_id=video_id, language=language, segments=[], source="none")

        segments: list[TranscriptSegment] = []
        for ev in payload.get("events") or []:
            segs = ev.get("segs") or []
            text = "".join(str(s.get("utf8") or "") for s in segs).strip()
            if not text:
                continue
            start_ms = int(ev.get("tStartMs") or 0)
            segments.append(TranscriptSegment(start_seconds=start_ms // 1000, text=text))

        return TranscriptResult(
            video_id=video_id,
            language=language,
            segments=clean_segments(segments),
            source=source,
        )
