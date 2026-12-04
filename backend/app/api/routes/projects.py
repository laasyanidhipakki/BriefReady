from fastapi import APIRouter

from app.schemas.project import ProjectAnalysisRequest

router = APIRouter(tags=["projects"])


@router.post("/analyze")
def analyze_project(request: ProjectAnalysisRequest) -> dict[str, str]:
    """Receive a project description for analysis."""
    return {
        "message": "Project description received successfully",
        "description": request.description,
        "status": "received",
    }
