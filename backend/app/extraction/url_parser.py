import re
from urllib.parse import parse_qs, urlparse

from app.extraction.models import ExtractionError, ExtractionErrorCode

_ALLOWED_HOSTS = {
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "youtu.be",
}
_PLAYLIST_ID_RE = re.compile(r"^[A-Za-z0-9_-]{10,}$")


def parse_playlist_id(raw_url: str) -> str:
    """Validate a YouTube URL and return its playlist ID."""
    text = raw_url.strip()
    if not text:
        raise ExtractionError(ExtractionErrorCode.INVALID_URL, "Please enter a YouTube playlist URL.")

    parsed = urlparse(text)
    host = (parsed.hostname or "").lower()
    if parsed.scheme not in {"http", "https"} or host not in _ALLOWED_HOSTS:
        raise ExtractionError(
            ExtractionErrorCode.INVALID_URL,
            "URL must be a valid youtube.com or youtu.be link.",
        )

    params = parse_qs(parsed.query)
    playlist_ids = params.get("list")
    if not playlist_ids or not playlist_ids[0]:
        raise ExtractionError(
            ExtractionErrorCode.INVALID_URL,
            "This link does not contain a playlist ID (missing ?list=...).",
        )

    playlist_id = playlist_ids[0].strip()
    if playlist_id.startswith("RD"):
        raise ExtractionError(
            ExtractionErrorCode.MIX_PLAYLIST,
            "Auto-generated YouTube Mixes (RD...) are not supported.",
        )

    if not _PLAYLIST_ID_RE.match(playlist_id):
        raise ExtractionError(
            ExtractionErrorCode.INVALID_URL,
            "The playlist ID in this URL looks invalid.",
        )

    return playlist_id


def canonical_playlist_url(playlist_id: str) -> str:
    return f"https://www.youtube.com/playlist?list={playlist_id}"
