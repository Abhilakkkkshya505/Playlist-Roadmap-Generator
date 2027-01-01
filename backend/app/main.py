from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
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
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash-lite"
    max_playlist_videos: int = 300
    supabase_url: str = ""
    supabase_service_role_key: str = ""


settings = Settings()

is_prod = settings.env.lower() == "production"
app = FastAPI(
    title="Playlist Roadmap Generator API",
    version="0.1.0",
    docs_url=None if is_prod else "/docs",
    redoc_url=None if is_prod else "/redoc",
)


@app.middleware("http")
async def security_middleware(request: Request, call_next) -> Response:
    content_length = request.headers.get("content-length")
    if content_length and int(content_length) > 65_536:
        return JSONResponse(
            status_code=413,
            content={"code": "PAYLOAD_TOO_LARGE", "message": "Request body too large.", "retryable": False},
        )
    response: Response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    return response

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
