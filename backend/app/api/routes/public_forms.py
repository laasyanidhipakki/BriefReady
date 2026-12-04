from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.forms.link_service import get_public_form_by_token
from app.schemas.project import (
    PublicClarificationFormResponse,
    PublicFormQuestionResponse,
)

router = APIRouter(tags=["public-forms"])


@router.get(
    "/{token}",
    response_model=PublicClarificationFormResponse,
)
def access_public_form(
    token: str,
    db: Session = Depends(get_db),
) -> PublicClarificationFormResponse:
    """Publicly retrieve a clarification form using its unique shareable token."""
    try:
        form = get_public_form_by_token(db=db, token=token)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail=str(exc),
        ) from exc

    return PublicClarificationFormResponse(
        title=form.title,
        introduction=form.introduction,
        questions=[
            PublicFormQuestionResponse.model_validate(q)
            for q in form.form_questions
        ],
    )
