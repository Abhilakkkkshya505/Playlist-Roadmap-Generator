from typing import Literal

from pydantic import BaseModel, Field

from app.roadmap.sources import SourceLink


class StructurePhase(BaseModel):
    name: str
    summary: str
    learning_objectives: list[str] = Field(min_length=1)
    start_index: int = Field(ge=1)
    end_index: int = Field(ge=1)


class StructureResponse(BaseModel):
    phases: list[StructurePhase] = Field(min_length=1)


class KnowledgeExtraction(BaseModel):
    """Internal-only structured understanding of a video (never exposed to end users)."""

    topics: list[str] = []
    subtopics: list[str] = []
    examples: list[str] = []
    mistakes: list[str] = []
    best_practices: list[str] = []
    important_timestamps: list[str] = []
    prerequisites: list[str] = []


class QualityScore(BaseModel):
    novelty: float = Field(ge=0, le=5)
    difficulty: float = Field(ge=0, le=5)
    specificity: float = Field(ge=0, le=5)
    learning_value: float = Field(ge=0, le=5)
    grounding: float = Field(ge=0, le=5)
    realism: float = Field(ge=0, le=5)
    hallucination_risk: float = Field(ge=0, le=5)


class AssignmentDraft(BaseModel):
    title: str
    goal: str
    scenario: str
    difficulty: Literal["easy", "medium", "hard"]
    estimated_minutes: int = Field(ge=5, le=120)
    task_type: str
    steps: list[str] = Field(min_length=2, max_length=6)
    done_when: str
    hint: str | None = None
    timestamp: str = "00:00"
    concepts: list[str] = []
    prerequisites: list[str] = []


class Assignment(AssignmentDraft):
    id: str
    sources: list[SourceLink] = []
    quality: QualityScore | None = None


class TaskItem(BaseModel):
    position: int = Field(ge=1)
    takeaway: str
    practice_task: str
    practice_minutes: int = Field(ge=5, le=120)
    assignments: list[AssignmentDraft] = []


class TaskBatchResponse(BaseModel):
    items: list[TaskItem] = Field(min_length=1)


class Item(BaseModel):
    id: str
    video_id: str
    position: int
    title: str
    url: str
    duration_seconds: int
    takeaway: str
    practice_task: str
    practice_minutes: int
    transcript_source: Literal["manual", "auto", "none"] = "none"
    assignments: list[Assignment] = []


class Phase(BaseModel):
    id: str
    order: int
    name: str
    summary: str
    learning_objectives: list[str]
    item_ids: list[str]


class Roadmap(BaseModel):
    id: str
    schema_version: int = 2
    playlist_id: str
    title: str
    channel: str
    source_url: str
    created_at: str
    phases: list[Phase]
    items: list[Item]
