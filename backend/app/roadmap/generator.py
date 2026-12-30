import uuid
from collections.abc import Callable
from datetime import UTC, datetime

from app.ai.provider import AIProvider
from app.extraction.models import ExtractedPlaylist
from app.roadmap.models import (
    Item,
    Phase,
    Roadmap,
    StructureResponse,
    TaskBatchResponse,
    TaskItem,
)

ProgressCallback = Callable[[str, str], None]


def validate_structure(structure: StructureResponse, total_videos: int) -> list[str]:
    errors: list[str] = []
    expected_start = 1
    for idx, phase in enumerate(structure.phases, start=1):
        if phase.start_index != expected_start:
            errors.append(
                f"Phase {idx} must start at {expected_start}, got {phase.start_index}."
            )
        if phase.end_index < phase.start_index:
            errors.append(
                f"Phase {idx} end_index ({phase.end_index}) < start_index ({phase.start_index})."
            )
        expected_start = phase.end_index + 1

    if expected_start - 1 != total_videos:
        errors.append(
            f"Phases must cover 1..{total_videos}, but ended at {expected_start - 1}."
        )
    return errors


def _build_structure_prompt(playlist: ExtractedPlaylist, feedback: str = "") -> str:
    lines = [
        f"Playlist: {playlist.title} by {playlist.channel}",
        f"COUNT:{len(playlist.videos)}",
        "Group these videos into 1 to 12 contiguous topic phases (using 1-based list indices):",
    ]
    for idx, video in enumerate(playlist.videos, start=1):
        mins = max(1, round(video.duration_seconds / 60))
        lines.append(f"{idx}. <video_title>{video.title}</video_title> ({mins}m)")
    if feedback:
        lines.append(f"\nFix these validation errors from your previous attempt:\n{feedback}")
    return "\n".join(lines)


def _build_batch_prompt(
    phase_name: str,
    batch: list[tuple[int, str, int]],
    feedback: str = "",
) -> str:
    lines = [
        f"Phase: {phase_name}",
        "For each video below, write a 1-sentence takeaway, a concrete practice task, and practice_minutes (5..120).",
        "Videos:",
    ]
    for pos, title, secs in batch:
        mins = max(1, round(secs / 60))
        lines.append(f"ITEM:{pos}: <video_title>{title}</video_title> ({mins}m)")
    if feedback:
        lines.append(f"\nFix these validation errors:\n{feedback}")
    return "\n".join(lines)


def generate_roadmap(
    playlist: ExtractedPlaylist,
    ai: AIProvider,
    on_progress: ProgressCallback | None = None,
) -> Roadmap:
    total = len(playlist.videos)
    if on_progress:
        on_progress("structuring", f"Grouping {total} videos into phases")

    structure: StructureResponse | None = None
    feedback = ""
    for _ in range(3):
        candidate = ai.generate_structured(
            _build_structure_prompt(playlist, feedback),
            StructureResponse,
        )
        errors = validate_structure(candidate, total)
        if not errors:
            structure = candidate
            break
        feedback = "\n".join(errors)

    if structure is None:
        raise ValueError(f"AI structure failed validation: {feedback}")

    # Stage 2: batched tasks
    batch_size = 10
    tasks_by_pos: dict[int, TaskItem] = {}
    batches: list[tuple[str, list[tuple[int, str, int]]]] = []
    for sp in structure.phases:
        phase_videos = [
            (idx, playlist.videos[idx - 1].title, playlist.videos[idx - 1].duration_seconds)
            for idx in range(sp.start_index, sp.end_index + 1)
        ]
        for i in range(0, len(phase_videos), batch_size):
            batches.append((sp.name, phase_videos[i : i + batch_size]))

    for b_idx, (phase_name, batch) in enumerate(batches, start=1):
        if on_progress:
            on_progress("writing_tasks", f"Writing tasks ({b_idx} of {len(batches)})")
        expected_positions = {pos for pos, _, _ in batch}
        batch_feedback = ""
        parsed_batch: TaskBatchResponse | None = None
        for _ in range(3):
            cand = ai.generate_structured(
                _build_batch_prompt(phase_name, batch, batch_feedback),
                TaskBatchResponse,
            )
            got_positions = {item.position for item in cand.items}
            if got_positions == expected_positions:
                parsed_batch = cand
                break
            batch_feedback = f"Expected positions {sorted(expected_positions)}, got {sorted(got_positions)}."
        if parsed_batch is None:
            raise ValueError(f"AI task batch failed validation: {batch_feedback}")
        for item in parsed_batch.items:
            tasks_by_pos[item.position] = item

    if on_progress:
        on_progress("validating", "Validating roadmap invariants")

    items: list[Item] = []
    phases: list[Phase] = []
    for order, sp in enumerate(structure.phases, start=1):
        phase_id = f"phase-{order}"
        phase_item_ids: list[str] = []
        for idx in range(sp.start_index, sp.end_index + 1):
            v = playlist.videos[idx - 1]
            t = tasks_by_pos[idx]
            item_id = f"item-{v.position}-{v.video_id}"
            phase_item_ids.append(item_id)
            items.append(
                Item(
                    id=item_id,
                    video_id=v.video_id,
                    position=v.position,
                    title=v.title,
                    url=v.url,
                    duration_seconds=v.duration_seconds,
                    takeaway=t.takeaway,
                    practice_task=t.practice_task,
                    practice_minutes=t.practice_minutes,
                )
            )
        phases.append(
            Phase(
                id=phase_id,
                order=order,
                name=sp.name,
                summary=sp.summary,
                learning_objectives=sp.learning_objectives,
                item_ids=phase_item_ids,
            )
        )

    return Roadmap(
        id=str(uuid.uuid4()),
        playlist_id=playlist.playlist_id,
        title=playlist.title,
        channel=playlist.channel,
        source_url=playlist.source_url,
        created_at=datetime.now(UTC).isoformat(),
        phases=phases,
        items=items,
    )
