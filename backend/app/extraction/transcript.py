import re
from typing import Literal, Protocol

from pydantic import BaseModel

_NOISE_RE = re.compile(r"\[(music|applause|laughter|cheering|intro|outro)\]", re.IGNORECASE)
_FILLER_RE = re.compile(r"\b(um+|uh+|er+|ah+)\b", re.IGNORECASE)
_SPONSOR_RE = re.compile(r"(this video is sponsored by|check out our sponsor|use promo code)", re.IGNORECASE)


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
