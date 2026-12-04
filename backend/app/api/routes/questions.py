from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.repository import (
    add_custom_question,
    delete_question,
    get_project_by_id,
    get_project_questions,
    update_question_status,
    update_question_text,
)
from app.database.session import get_db
from app.schemas.project import (
    ClarificationQuestionResponse,
    QuestionCreateRequest,
    QuestionStatusUpdateRequest,
    QuestionUpdateRequest,
)

router = APIRouter(tags=["questions"])


def _ensure_project_exists(db: Session, project_id: int) -> None:
    if get_project_by_id(db, project_id) is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with ID {project_id} was not found.",
        )


@router.get(
    "/{project_id}/questions",
    response_model=list[ClarificationQuestionResponse],
)
def list_project_questions(
    project_id: int,
    db: Session = Depends(get_db),
) -> list[ClarificationQuestionResponse]:
    """Retrieve all clarification questions associated with a project."""
    _ensure_project_exists(db, project_id)
    questions = get_project_questions(db, project_id)
    return [ClarificationQuestionResponse.model_validate(q) for q in questions]


@router.get(
    "/{project_id}/questions/approved",
    response_model=list[ClarificationQuestionResponse],
)
def list_approved_questions(
    project_id: int,
    db: Session = Depends(get_db),
) -> list[ClarificationQuestionResponse]:
    """Retrieve only approved clarification questions for a project."""
    _ensure_project_exists(db, project_id)
    questions = get_project_questions(db, project_id, status="Approved")
    return [ClarificationQuestionResponse.model_validate(q) for q in questions]


@router.post(
    "/{project_id}/questions",
    response_model=ClarificationQuestionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_custom_question(
    project_id: int,
    payload: QuestionCreateRequest,
    db: Session = Depends(get_db),
) -> ClarificationQuestionResponse:
    """Add a custom clarification question to a project."""
    _ensure_project_exists(db, project_id)
    try:
        question = add_custom_question(
            db=db,
            project_id=project_id,
            question_text=payload.question_text,
            reason=payload.reason,
            related_requirement_id=payload.related_requirement_id,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    return ClarificationQuestionResponse.model_validate(question)


@router.patch(
    "/{project_id}/questions/{question_id}",
    response_model=ClarificationQuestionResponse,
)
def edit_project_question(
    project_id: int,
    question_id: int,
    payload: QuestionUpdateRequest,
    db: Session = Depends(get_db),
) -> ClarificationQuestionResponse:
    """Edit the text of an existing clarification question."""
    _ensure_project_exists(db, project_id)
    try:
        question = update_question_text(
            db=db,
            project_id=project_id,
            question_id=question_id,
            question_text=payload.question_text,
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

    return ClarificationQuestionResponse.model_validate(question)


@router.patch(
    "/{project_id}/questions/{question_id}/status",
    response_model=ClarificationQuestionResponse,
)
def change_question_status(
    project_id: int,
    question_id: int,
    payload: QuestionStatusUpdateRequest,
    db: Session = Depends(get_db),
) -> ClarificationQuestionResponse:
    """Approve, reject, or reset the status of a clarification question."""
    _ensure_project_exists(db, project_id)
    try:
        question = update_question_status(
            db=db,
            project_id=project_id,
            question_id=question_id,
            status=payload.status,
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

    return ClarificationQuestionResponse.model_validate(question)


@router.delete(
    "/{project_id}/questions/{question_id}",
    status_code=status.HTTP_200_OK,
)
def remove_project_question(
    project_id: int,
    question_id: int,
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Delete a clarification question belonging to a project."""
    _ensure_project_exists(db, project_id)
    try:
        delete_question(db=db, project_id=project_id, question_id=question_id)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

    return {"message": "Clarification question deleted successfully"}
