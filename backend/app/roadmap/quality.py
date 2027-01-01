def expected_task_count(duration_seconds: int) -> int:
    mins = duration_seconds / 60
    if mins < 10:
        return 1
    if mins < 30:
        return 2
    if mins < 60:
        return 3
    return 4


def _normalize(text: str) -> set[str]:
    return {w for w in text.lower().split() if len(w) > 2}


def is_too_similar(a: str, b: str, threshold: float = 0.8) -> bool:
    sa, sb = _normalize(a), _normalize(b)
    if not sa or not sb:
        return False
    overlap = len(sa & sb) / max(len(sa | sb), 1)
    return overlap >= threshold


def validate_task_quality(
    title: str,
    done_when: str,
    video_title: str,
    existing_titles: list[str],
) -> list[str]:
    errors: list[str] = []
    if len(done_when.strip()) < 10:
        errors.append("Task must include a concrete, checkable 'done_when' condition.")
    if is_too_similar(title, video_title, threshold=0.85):
        errors.append("Task title only repeats the video title.")
    for prev in existing_titles:
        if is_too_similar(title, prev, threshold=0.8):
            errors.append(f"Task '{title}' is too similar to '{prev}'.")
            break
    return errors
