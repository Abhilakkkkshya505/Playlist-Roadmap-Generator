import re
from dataclasses import dataclass

_TS_RE = re.compile(r"(?:^|\s)(\d{1,2}:)?(\d{1,2}):(\d{2})(?:\s*[-–—]?\s*(.+))?")


@dataclass
class VideoSection:
    title: str
    start_seconds: int
    end_seconds: int
    is_approximate: bool = False


def parse_description_timestamps(description: str, duration_seconds: int) -> list[VideoSection]:
    """Extract ordered timestamped sections from a YouTube video description."""
    if not description or duration_seconds <= 0:
        return []
    raw: list[tuple[int, str]] = []
    for line in description.splitlines():
        m = _TS_RE.search(line.strip())
        if not m:
            continue
        hrs = int(m.group(1).rstrip(":")) if m.group(1) else 0
        mins = int(m.group(2))
        secs = int(m.group(3))
        if mins >= 60 or secs >= 60:
            continue
        start = hrs * 3600 + mins * 60 + secs
        if start >= duration_seconds:
            continue
        title = (m.group(4) or "").strip(" -–—|:")
        if title:
            raw.append((start, title))

    if len(raw) < 2:
        return []
    raw.sort(key=lambda x: x[0])
    # Deduplicate identical start times
    deduped: list[tuple[int, str]] = []
    for start, title in raw:
        if not deduped or start > deduped[-1][0]:
            deduped.append((start, title))
    if deduped[0][0] > 0:
        deduped.insert(0, (0, "Introduction"))

    sections: list[VideoSection] = []
    for idx, (start, title) in enumerate(deduped):
        end = deduped[idx + 1][0] if idx + 1 < len(deduped) else duration_seconds
        if end > start:
            sections.append(VideoSection(title=title, start_seconds=start, end_seconds=end))
    return sections


def equal_time_blocks(duration_seconds: int, target_seconds: int = 1200) -> list[VideoSection]:
    """Split a video into equal 10-30 min approximate blocks without inventing topic names."""
    if duration_seconds <= 0:
        return []
    if duration_seconds < 600:
        return [VideoSection(title="Part 1 (Approximate)", start_seconds=0, end_seconds=duration_seconds, is_approximate=True)]

    count = max(2, round(duration_seconds / target_seconds))
    block = duration_seconds // count
    sections: list[VideoSection] = []
    for i in range(count):
        start = i * block
        end = duration_seconds if i == count - 1 else (i + 1) * block
        sections.append(
            VideoSection(
                title=f"Part {i + 1} (Approximate)",
                start_seconds=start,
                end_seconds=end,
                is_approximate=True,
            )
        )
    return sections


def normalize_sections(
    sections: list[VideoSection],
    duration_seconds: int,
    min_seconds: int = 600,
    max_seconds: int = 1800,
) -> list[VideoSection]:
    """Ensure sections are ordered, non-overlapping, cover 0..duration, and target 10-30 min."""
    if duration_seconds <= 0:
        return []
    if duration_seconds < min_seconds:
        title = sections[0].title if sections else "Part 1 (Approximate)"
        approx = sections[0].is_approximate if sections else True
        return [VideoSection(title=title, start_seconds=0, end_seconds=duration_seconds, is_approximate=approx)]

    if not sections:
        return equal_time_blocks(duration_seconds)

    # Split any section longer than max_seconds
    split_out: list[VideoSection] = []
    for sec in sorted(sections, key=lambda s: s.start_seconds):
        span = sec.end_seconds - sec.start_seconds
        if span <= max_seconds:
            split_out.append(sec)
        else:
            parts = max(2, round(span / 1200))
            step = span // parts
            for i in range(parts):
                s = sec.start_seconds + i * step
                e = sec.end_seconds if i == parts - 1 else sec.start_seconds + (i + 1) * step
                split_out.append(
                    VideoSection(
                        title=f"{sec.title} ({i + 1}/{parts})",
                        start_seconds=s,
                        end_seconds=e,
                        is_approximate=sec.is_approximate,
                    )
                )

    # Merge tiny sections (< min_seconds) into neighbors
    merged: list[VideoSection] = []
    for sec in split_out:
        if merged and (sec.end_seconds - sec.start_seconds) < min_seconds:
            prev = merged[-1]
            merged[-1] = VideoSection(
                title=prev.title,
                start_seconds=prev.start_seconds,
                end_seconds=sec.end_seconds,
                is_approximate=prev.is_approximate and sec.is_approximate,
            )
        else:
            merged.append(sec)

    # Ensure full coverage 0..duration_seconds
    merged[0] = VideoSection(
        title=merged[0].title,
        start_seconds=0,
        end_seconds=merged[0].end_seconds,
        is_approximate=merged[0].is_approximate,
    )
    merged[-1] = VideoSection(
        title=merged[-1].title,
        start_seconds=merged[-1].start_seconds,
        end_seconds=duration_seconds,
        is_approximate=merged[-1].is_approximate,
    )
    return merged
