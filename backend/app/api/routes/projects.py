from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.repository import get_project_analysis_data
from app.database.session import get_db
from app.schemas.project import (
    ExecutionReportResponse,
    PostClarificationReanalysisResponse,
    ProjectAnalysisDataResponse,
    ProjectAnalysisPipelineResponse,
    ProjectAnalysisRequest,
    ReportGenerateRequest,
)
from app.services.analysis_service import run_initial_analysis
from app.services.reanalysis_service import (
    get_latest_reanalysis,
    run_post_clarification_reanalysis,
)
from app.services.report_service import generate_execution_report, get_project_report

router = APIRouter(tags=["projects"])


@router.post("/analyze", response_model=ProjectAnalysisPipelineResponse)
def analyze_project(
    request: ProjectAnalysisRequest,
    db: Session = Depends(get_db),
) -> ProjectAnalysisPipelineResponse:
    """Run the initial NLP analysis pipeline and persist results for a project."""
    try:
        return run_initial_analysis(db=db, description=request.description)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        ) from exc


@router.get("/{project_id}", response_model=ProjectAnalysisDataResponse)
def retrieve_project_analysis(
    project_id: int,
    db: Session = Depends(get_db),
) -> ProjectAnalysisDataResponse:
    """Retrieve a persisted project and all of its associated analysis data."""
    data = get_project_analysis_data(db=db, project_id=project_id)
    if data is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with ID {project_id} was not found.",
        )
    return ProjectAnalysisDataResponse.model_validate(data)


@router.post(
    "/{project_id}/reanalyze",
    response_model=PostClarificationReanalysisResponse,
)
def reanalyze_project(
    project_id: int,
    db: Session = Depends(get_db),
) -> PostClarificationReanalysisResponse:
    """Trigger post-clarification reanalysis using submitted client responses."""
    try:
        return run_post_clarification_reanalysis(db=db, project_id=project_id)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        ) from exc


@router.get(
    "/{project_id}/reanalysis",
    response_model=PostClarificationReanalysisResponse,
)
def retrieve_project_reanalysis(
    project_id: int,
    db: Session = Depends(get_db),
) -> PostClarificationReanalysisResponse:
    """Retrieve the latest persisted post-clarification reanalysis for a project."""
    try:
        return get_latest_reanalysis(db=db, project_id=project_id)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc


@router.post(
    "/{project_id}/report",
    response_model=ExecutionReportResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_project_report(
    project_id: int,
    payload: ReportGenerateRequest | None = None,
    db: Session = Depends(get_db),
) -> ExecutionReportResponse:
    """Generate or update the final project execution report."""
    try:
        return generate_execution_report(
            db=db,
            project_id=project_id,
            project_name=payload.project_name if payload else None,
            regenerate=payload.regenerate if payload else False,
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
    except FileExistsError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        ) from exc


@router.get(
    "/{project_id}/report",
    response_model=ExecutionReportResponse,
)
def retrieve_project_report(
    project_id: int,
    db: Session = Depends(get_db),
) -> ExecutionReportResponse:
    """Retrieve the persisted final execution report for a project."""
    try:
        return get_project_report(db=db, project_id=project_id)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        ) from exc


@router.get(
    "/{project_id}/reanalysis",
    response_model=PostClarificationReanalysisResponse,
)
def retrieve_project_reanalysis(
    project_id: int,
    db: Session = Depends(get_db),
) -> PostClarificationReanalysisResponse:
    """Retrieve the latest persisted post-clarification reanalysis for a project."""
    try:
        return get_latest_reanalysis(db=db, project_id=project_id)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc


@router.post(
    "/{project_id}/report",
    response_model=ExecutionReportResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_project_report(
    project_id: int,
    payload: ReportGenerateRequest | None = None,
    db: Session = Depends(get_db),
) -> ExecutionReportResponse:
    """Generate or update the final project execution report."""
    try:
        return generate_execution_report(
            db=db,
            project_id=project_id,
            project_name=payload.project_name if payload else None,
            regenerate=payload.regenerate if payload else False,
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
    except FileExistsError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        ) from exc


@router.get(
    "/{project_id}/report",
    response_model=ExecutionReportResponse,
)
def retrieve_project_report(
    project_id: int,
    db: Session = Depends(get_db),
) -> ExecutionReportResponse:
    """Retrieve the persisted final execution report for a project."""
    try:
        return get_project_report(db=db, project_id=project_id)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
