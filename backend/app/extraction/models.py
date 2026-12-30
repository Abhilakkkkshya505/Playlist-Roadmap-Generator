from enum import Enum

from pydantic import BaseModel


class ExtractionErrorCode(str, Enum):
    INVALID_URL = "INVALID_URL"
    PRIVATE_PLAYLIST = "PRIVATE_PLAYLIST"
    EMPTY_PLAYLIST = "EMPTY_PLAYLIST"
    MIX_PLAYLIST = "MIX_PLAYLIST"
    OVERSIZED_PLAYLIST = "OVERSIZED_PLAYLIST"
    TIMEOUT = "TIMEOUT"
    NETWORK_ERROR = "NETWORK_ERROR"
    BLOCKED_BY_YOUTUBE = "BLOCKED_BY_YOUTUBE"


class ExtractionError(Exception):
    def __init__(self, code: ExtractionErrorCode, message: str, retryable: bool = False) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.retryable = retryable


class ExtractedVideo(BaseModel):
    position: int
    video_id: str
    title: str
    url: str
    duration_seconds: int


class ExcludedVideo(BaseModel):
    position: int
    title: str
    reason: str


class ExtractedPlaylist(BaseModel):
    playlist_id: str
    title: str
    channel: str
    source_url: str
    videos: list[ExtractedVideo]
    excluded: list[ExcludedVideo]
