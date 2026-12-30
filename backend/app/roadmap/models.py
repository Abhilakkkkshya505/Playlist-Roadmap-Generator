from pydantic import BaseModel, Field


class StructurePhase(BaseModel):
    name: str
    summary: str
    learning_objectives: list[str] = Field(min_length=1)
    start_index: int = Field(ge=1)
    end_index: int = Field(ge=1)


class StructureResponse(BaseModel):
    phases: list[StructurePhase] = Field(min_length=1)


class TaskItem(BaseModel):
    position: int = Field(ge=1)
    takeaway: str
    practice_task: str
    practice_minutes: int = Field(ge=5, le=120)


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


class Phase(BaseModel):
    id: str
    order: int
    name: str
    summary: str
    learning_objectives: list[str]
    item_ids: list[str]


class Roadmap(BaseModel):
    id: str
    schema_version: int = 1
    playlist_id: str
    title: str
    channel: str
    source_url: str
    created_at: str
    phases: list[Phase]
    items: list[Item]
