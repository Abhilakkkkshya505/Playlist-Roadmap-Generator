import itertools

from app.extraction.video_splitter import (
    VideoSection,
    equal_time_blocks,
    normalize_sections,
    parse_description_timestamps,
)


def test_parse_description_timestamps() -> None:
    desc = """
    00:00 Intro
    12:30 Variables and Types
    35:00 Control Flow
    """
    secs = parse_description_timestamps(desc, duration_seconds=3600)
    assert len(secs) == 3
    assert secs[0].start_seconds == 0
    assert secs[1].title == "Variables and Types"
    assert secs[2].end_seconds == 3600


def test_equal_time_blocks_short_and_long() -> None:
    short = equal_time_blocks(420)
    assert len(short) == 1
    assert short[0].title == "Part 1 (Approximate)"

    long = equal_time_blocks(7200)
    assert len(long) >= 4
    assert long[0].start_seconds == 0
    assert long[-1].end_seconds == 7200
    for a, b in itertools.pairwise(long):
        assert a.end_seconds == b.start_seconds


def test_normalize_sections_splits_long_and_merges_tiny() -> None:
    raw = [
        VideoSection(title="Setup", start_seconds=0, end_seconds=120),
        VideoSection(title="Core", start_seconds=120, end_seconds=4200),
    ]
    norm = normalize_sections(raw, duration_seconds=4200)
    assert norm[0].start_seconds == 0
    assert norm[-1].end_seconds == 4200
    assert all(s.end_seconds > s.start_seconds for s in norm)
