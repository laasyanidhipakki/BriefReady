from fastapi import FastAPI

from app.api.routes.forms import router as forms_router
from app.api.routes.projects import router as projects_router
from app.api.routes.public_forms import router as public_forms_router
from app.api.routes.questions import router as questions_router

app = FastAPI(
    title="BriefReady API",
    telemetry={
        "tracing": False,
        "metrics": False,
        "logs": False
    }
)

app.include_router(projects_router, prefix="/api/v1/projects")
app.include_router(questions_router, prefix="/api/v1/projects")
app.include_router(forms_router, prefix="/api/v1/projects")
app.include_router(public_forms_router, prefix="/api/v1/public/forms")


@app.get("/")
def read_root() -> dict[str, str]:
    return {"message": "BriefReady API is running"}