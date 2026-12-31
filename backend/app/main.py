from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic_settings import BaseSettings, SettingsConfigDict

from app.api.feedback import router as feedback_router
from app.api.jobs import router as jobs_router


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    env: str = "development"
    cors_origins: str = "http://localhost:5173"
    ai_provider: str = "groq"
    ai_model: str = "openai/gpt-oss-20b"
    groq_api_key: str = ""
    max_playlist_videos: int = 300


settings = Settings()

app = FastAPI(title="Playlist Roadmap Generator API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(",") if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(jobs_router)
app.include_router(feedback_router)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "env": settings.env}
