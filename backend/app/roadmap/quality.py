from app.roadmap.models import AssignmentDraft, QualityScore

_VAGUE_PREFIXES = ("learn ", "create a simple ", "build a small example", "practice what you learned")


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
    lower = title.strip().lower()
    if any(lower.startswith(p) for p in _VAGUE_PREFIXES):
        errors.append("Task title is too generic.")
    for prev in existing_titles:
        if is_too_similar(title, prev, threshold=0.8):
            errors.append(f"Task '{title}' is too similar to '{prev}'.")
            break
    return errors


def score_assignment(
    draft: AssignmentDraft,
    video_title: str,
    existing_titles: list[str],
    has_transcript: bool,
) -> QualityScore:
    errs = validate_task_quality(draft.title, draft.done_when, video_title, existing_titles)
    specificity = 4.8 if len(draft.steps) >= 3 and len(draft.done_when) >= 20 else 3.2
    novelty = 2.0 if any("similar" in e for e in errs) else 4.6
    realism = 4.7 if len(draft.scenario.strip()) >= 15 else 3.0
    grounding = 4.8 if has_transcript else 3.8
    learning_value = 4.8 if draft.goal.strip() and draft.concepts else 3.5
    difficulty = 4.5
    hallucination_risk = 0.2 if has_transcript else 0.8
    if errs:
        specificity = min(specificity, 2.5)
    return QualityScore(
        novelty=novelty,
        difficulty=difficulty,
        specificity=specificity,
        learning_value=learning_value,
        grounding=grounding,
        realism=realism,
        hallucination_risk=hallucination_risk,
    )


def passes_quality_threshold(score: QualityScore) -> bool:
    avg = (score.novelty + score.specificity + score.learning_value + score.realism) / 4
    return avg >= 3.8 and score.hallucination_risk <= 1.5
