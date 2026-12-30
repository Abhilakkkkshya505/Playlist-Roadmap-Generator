from typing import Any, Protocol

import yt_dlp

from app.extraction.models import (
    ExcludedVideo,
    ExtractedPlaylist,
    ExtractedVideo,
    ExtractionError,
    ExtractionErrorCode,
)
from app.extraction.url_parser import canonical_playlist_url, parse_playlist_id

_UNAVAILABLE_TITLES = {"[private video]", "[deleted video]", "private video", "deleted video"}


class PlaylistExtractor(Protocol):
    def extract(self, raw_url: str, max_videos: int = 300) -> ExtractedPlaylist: ...


def normalize_playlist_data(
    playlist_id: str, raw_info: dict[str, Any], max_videos: int = 300
) -> ExtractedPlaylist:
    entries = raw_info.get("entries") or []
    if not entries:
        raise ExtractionError(
            ExtractionErrorCode.EMPTY_PLAYLIST,
            "This playlist has no videos.",
        )

    if len(entries) > max_videos:
        raise ExtractionError(
            ExtractionErrorCode.OVERSIZED_PLAYLIST,
            f"Playlist has {len(entries)} videos, which exceeds the {max_videos}-video limit.",
        )

    videos: list[ExtractedVideo] = []
    excluded: list[ExcludedVideo] = []

    for idx, entry in enumerate(entries, start=1):
        if not isinstance(entry, dict):
            excluded.append(ExcludedVideo(position=idx, title="Unknown", reason="unavailable"))
            continue

        title = str(entry.get("title") or "").strip()
        video_id = str(entry.get("id") or "").strip()
        duration = entry.get("duration")
        live_status = entry.get("live_status")

        if not video_id or title.lower() in _UNAVAILABLE_TITLES:
            excluded.append(
                ExcludedVideo(position=idx, title=title or "Unavailable video", reason="private_or_deleted")
            )
            continue

        if live_status in {"is_live", "is_upcoming"} or duration is None or int(duration) <= 0:
            excluded.append(
                ExcludedVideo(position=idx, title=title or video_id, reason="live_or_missing_duration")
            )
            continue

        videos.append(
            ExtractedVideo(
                position=idx,
                video_id=video_id,
                title=title or f"Video {idx}",
                url=f"https://www.youtube.com/watch?v={video_id}",
                duration_seconds=int(duration),
            )
        )

    if not videos:
        raise ExtractionError(
            ExtractionErrorCode.EMPTY_PLAYLIST,
            "No playable videos with durations were found in this playlist.",
        )

    return ExtractedPlaylist(
        playlist_id=playlist_id,
        title=str(raw_info.get("title") or "Untitled Playlist").strip(),
        channel=str(raw_info.get("uploader") or raw_info.get("channel") or "Unknown").strip(),
        source_url=canonical_playlist_url(playlist_id),
        videos=videos,
        excluded=excluded,
    )


class YtDlpPlaylistExtractor:
    def extract(self, raw_url: str, max_videos: int = 300) -> ExtractedPlaylist:
        playlist_id = parse_playlist_id(raw_url)
        url = canonical_playlist_url(playlist_id)
        ydl_opts: dict[str, Any] = {
            "extract_flat": "in_playlist",
            "quiet": True,
            "no_warnings": True,
            "ignoreerrors": True,
            "socket_timeout": 15,
        }

        try:
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(url, download=False)
        except yt_dlp.utils.DownloadError as exc:
            msg = str(exc).lower()
            if "private" in msg:
                raise ExtractionError(ExtractionErrorCode.PRIVATE_PLAYLIST, "This playlist is private.") from exc
            if "timed out" in msg or "timeout" in msg:
                raise ExtractionError(
                    ExtractionErrorCode.TIMEOUT, "YouTube took too long to respond.", retryable=True
                ) from exc
            if "429" in msg or "sign in" in msg or "blocked" in msg:
                raise ExtractionError(
                    ExtractionErrorCode.BLOCKED_BY_YOUTUBE,
                    "YouTube blocked this request. Try again later.",
                    retryable=True,
                ) from exc
            raise ExtractionError(
                ExtractionErrorCode.NETWORK_ERROR, "Failed to reach YouTube.", retryable=True
            ) from exc

        if not isinstance(info, dict):
            raise ExtractionError(
                ExtractionErrorCode.PRIVATE_PLAYLIST,
                "Could not read this playlist (it may be private or deleted).",
            )

        return normalize_playlist_data(playlist_id, info, max_videos=max_videos)
