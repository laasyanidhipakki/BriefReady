from fastapi import FastAPI

from app.api.routes.projects import router as projects_router

app = FastAPI(
    title="BriefReady API",
    telemetry={
        "tracing": False,
        "metrics": False,
        "logs": False
    }
)

app.include_router(projects_router, prefix="/api/v1/projects")


@app.get("/")
def read_root() -> dict[str, str]:
    return {"message": "BriefReady API is running"}