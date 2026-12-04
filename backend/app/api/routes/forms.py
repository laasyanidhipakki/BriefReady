from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.forms.form_generator import generate_clarification_form, get_project_form
from app.models.project import ClarificationForm
from app.schemas.project import (
    ClarificationFormResponse,
    FormGenerateRequest,
    FormQuestionResponse,
)

router = APIRouter(tags=["forms"])


def _to_form_response(form: ClarificationForm) -> ClarificationFormResponse:
    return ClarificationFormResponse(
        form_id=form.id,
        project_id=form.project_id,
        project_description=form.project.original_description,
        title=form.title,
        introduction=form.introduction,
        status=form.status,
        created_at=form.created_at,
        questions=[
            FormQuestionResponse.model_validate(q) for q in form.form_questions
        ],
    )


@router.post(
    "/{project_id}/form",
    response_model=ClarificationFormResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_project_form(
    project_id: int,
    payload: FormGenerateRequest | None = None,
    db: Session = Depends(get_db),
) -> ClarificationFormResponse:
    """Generate a client clarification form from approved project questions."""
    try:
        form = generate_clarification_form(
            db=db,
            project_id=project_id,
            title=payload.title if payload else None,
            introduction=payload.introduction if payload else None,
        )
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

    return _to_form_response(form)


@router.get(
    "/{project_id}/form",
    response_model=ClarificationFormResponse,
)
def retrieve_project_form(
    project_id: int,
    db: Session = Depends(get_db),
) -> ClarificationFormResponse:
    """Retrieve the active client clarification form for a project."""
    try:
        form = get_project_form(db=db, project_id=project_id)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

    if form is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No active clarification form found for project {project_id}.",
        )

    return _to_form_response(form)
