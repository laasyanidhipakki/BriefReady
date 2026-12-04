from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.project import (
    ClarificationQuestion,
    MissingInformation,
    Project,
    Requirement,
)


ALLOWED_QUESTION_STATUSES: dict[str, str] = {
    "pending": "Pending",
    "approved": "Approved",
    "rejected": "Rejected",
}


def _normalize_question_status(status: str) -> str:
    """Validate and normalize a clarification question status."""
    key = status.strip().lower()
    if key not in ALLOWED_QUESTION_STATUSES:
        raise ValueError(
            f"Invalid question status '{status}'. Must be one of: Pending, Approved, Rejected."
        )
    return ALLOWED_QUESTION_STATUSES[key]


def _require_project(db: Session, project_id: int) -> Project:
    """Fetch a project by ID or raise ValueError if it does not exist."""
    if not isinstance(project_id, int) or project_id <= 0:
        raise ValueError(f"Invalid project ID: {project_id}")
    project = db.get(Project, project_id)
    if project is None:
        raise ValueError(f"Project with ID {project_id} was not found.")
    return project


def _get_project_question(
    db: Session,
    project_id: int,
    question_id: int,
) -> ClarificationQuestion:
    """Fetch a question ensuring both the project and ownership match."""
    _require_project(db, project_id)
    if not isinstance(question_id, int) or question_id <= 0:
        raise LookupError(f"Invalid question ID: {question_id}")

    question = db.get(ClarificationQuestion, question_id)
    if question is None or question.project_id != project_id:
        raise LookupError(
            f"Question with ID {question_id} was not found for project {project_id}."
        )
    return question


def create_project(db: Session, original_description: str) -> Project:
    """Create and persist a new project record."""
    if not isinstance(original_description, str) or not original_description.strip():
        raise ValueError("Project original_description must not be empty.")

    project = Project(original_description=original_description)
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


def get_project_by_id(db: Session, project_id: int) -> Project | None:
    """Retrieve a project by its ID, returning None for invalid or missing IDs."""
    if not isinstance(project_id, int) or project_id <= 0:
        return None
    return db.get(Project, project_id)


def save_requirements(
    db: Session,
    project_id: int,
    requirements: list[dict[str, Any]],
) -> list[Requirement]:
    """Persist validated/extracted requirements for an existing project, avoiding duplicates."""
    _require_project(db, project_id)

    existing_texts = {
        row.strip().lower()
        for row in db.scalars(
            select(Requirement.requirement_text).where(
                Requirement.project_id == project_id
            )
        )
    }

    created: list[Requirement] = []
    for item in requirements:
        text = str(item.get("requirement_text") or item.get("statement") or "").strip()
        if not text or text.lower() in existing_texts:
            continue

        existing_texts.add(text.lower())
        req = Requirement(
            project_id=project_id,
            requirement_text=text,
            category=str(item.get("category") or "Unclear"),
            validation_status=str(
                item.get("validation_status") or item.get("status") or "Needs Review"
            ),
            supporting_evidence=str(
                item.get("supporting_evidence") or item.get("source_sentence") or ""
            ),
            validation_reason=str(
                item.get("validation_reason")
                or item.get("explanation")
                or item.get("reason")
                or ""
            ),
        )
        db.add(req)
        created.append(req)

    if created:
        db.commit()
        for req in created:
            db.refresh(req)

    return created


def save_missing_information(
    db: Session,
    project_id: int,
    missing_items: list[dict[str, Any]],
) -> list[MissingInformation]:
    """Persist detected missing-information items for an existing project, avoiding duplicates."""
    _require_project(db, project_id)

    existing_keys = {
        (cat.strip().lower(), desc.strip().lower())
        for cat, desc in db.execute(
            select(MissingInformation.category, MissingInformation.description).where(
                MissingInformation.project_id == project_id
            )
        ).all()
    }

    created: list[MissingInformation] = []
    for item in missing_items:
        category = str(item.get("category") or "").strip()
        description = str(item.get("description") or item.get("item") or "").strip()
        if not category or not description:
            continue

        dedup_key = (category.lower(), description.lower())
        if dedup_key in existing_keys:
            continue

        existing_keys.add(dedup_key)
        record = MissingInformation(
            project_id=project_id,
            category=category,
            description=description,
            reason=str(item.get("reason") or ""),
            suggested_question=str(item.get("suggested_question") or ""),
            supporting_context=str(item.get("supporting_context") or ""),
        )
        db.add(record)
        created.append(record)

    if created:
        db.commit()
        for record in created:
            db.refresh(record)

    return created


def save_clarification_questions(
    db: Session,
    project_id: int,
    questions: list[dict[str, Any]],
    requirement_id_map: dict[str, int] | None = None,
) -> list[ClarificationQuestion]:
    """Persist clarification questions for an existing project, avoiding duplicates."""
    _require_project(db, project_id)

    existing_questions = {
        q.strip().lower()
        for q in db.scalars(
            select(ClarificationQuestion.question_text).where(
                ClarificationQuestion.project_id == project_id
            )
        )
    }

    created: list[ClarificationQuestion] = []
    for item in questions:
        question_text = str(item.get("question_text") or item.get("question") or "").strip()
        if not question_text or question_text.lower() in existing_questions:
            continue

        raw_rel_id = item.get("related_requirement_id")
        resolved_req_id: int | None = None
        if isinstance(raw_rel_id, int):
            if db.get(Requirement, raw_rel_id) is not None:
                resolved_req_id = raw_rel_id
        elif isinstance(raw_rel_id, str) and requirement_id_map:
            resolved_req_id = requirement_id_map.get(raw_rel_id)

        raw_status = str(item.get("status") or "Pending")
        normalized_status = _normalize_question_status(raw_status)
        existing_questions.add(question_text.lower())
        record = ClarificationQuestion(
            project_id=project_id,
            related_requirement_id=resolved_req_id,
            question_text=question_text,
            reason=str(item.get("reason") or ""),
            status=normalized_status,
        )
        db.add(record)
        created.append(record)

    if created:
        db.commit()
        for record in created:
            db.refresh(record)

    return created


def get_project_analysis_data(db: Session, project_id: int) -> dict[str, Any] | None:
    """Retrieve a project and all related analysis records, or None if not found."""
    if not isinstance(project_id, int) or project_id <= 0:
        return None

    stmt = (
        select(Project)
        .where(Project.id == project_id)
        .options(
            selectinload(Project.requirements),
            selectinload(Project.missing_information),
            selectinload(Project.clarification_questions),
        )
    )
    project = db.scalars(stmt).first()
    if project is None:
        return None

    return {
        "project": project,
        "requirements": list(project.requirements),
        "missing_information": list(project.missing_information),
        "clarification_questions": list(project.clarification_questions),
    }


def get_project_questions(
    db: Session,
    project_id: int,
    status: str | None = None,
) -> list[ClarificationQuestion]:
    """Retrieve clarification questions for a project, optionally filtered by status."""
    _require_project(db, project_id)

    stmt = (
        select(ClarificationQuestion)
        .where(ClarificationQuestion.project_id == project_id)
        .order_by(ClarificationQuestion.id.asc())
    )
    if status is not None:
        normalized_status = _normalize_question_status(status)
        stmt = stmt.where(ClarificationQuestion.status == normalized_status)

    return list(db.scalars(stmt).all())


def add_custom_question(
    db: Session,
    project_id: int,
    question_text: str,
    reason: str = "Added by freelancer",
    related_requirement_id: int | None = None,
) -> ClarificationQuestion:
    """Add a custom clarification question to a project, preventing duplicates."""
    _require_project(db, project_id)

    cleaned_text = question_text.strip()
    if not cleaned_text:
        raise ValueError("Question text must not be empty.")

    existing = {
        q.strip().lower()
        for q in db.scalars(
            select(ClarificationQuestion.question_text).where(
                ClarificationQuestion.project_id == project_id
            )
        )
    }
    if cleaned_text.lower() in existing:
        raise ValueError("A duplicate clarification question already exists for this project.")

    if related_requirement_id is not None:
        req = db.get(Requirement, related_requirement_id)
        if req is None or req.project_id != project_id:
            raise ValueError(
                f"Related requirement ID {related_requirement_id} does not belong to project {project_id}."
            )

    record = ClarificationQuestion(
        project_id=project_id,
        related_requirement_id=related_requirement_id,
        question_text=cleaned_text,
        reason=reason.strip() or "Added by freelancer",
        status="Pending",
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def update_question_text(
    db: Session,
    project_id: int,
    question_id: int,
    question_text: str,
) -> ClarificationQuestion:
    """Edit the text of an existing clarification question belonging to a project."""
    question = _get_project_question(db, project_id, question_id)

    cleaned_text = question_text.strip()
    if not cleaned_text:
        raise ValueError("Question text must not be empty.")

    duplicate = db.scalars(
        select(ClarificationQuestion.id).where(
            ClarificationQuestion.project_id == project_id,
            ClarificationQuestion.id != question_id,
        )
    ).all()
    if duplicate:
        other_texts = {
            q.strip().lower()
            for q in db.scalars(
                select(ClarificationQuestion.question_text).where(
                    ClarificationQuestion.project_id == project_id,
                    ClarificationQuestion.id != question_id,
                )
            )
        }
        if cleaned_text.lower() in other_texts:
            raise ValueError("A duplicate clarification question already exists for this project.")

    question.question_text = cleaned_text
    db.commit()
    db.refresh(question)
    return question


def update_question_status(
    db: Session,
    project_id: int,
    question_id: int,
    status: str,
) -> ClarificationQuestion:
    """Update the review status (Pending, Approved, Rejected) of a project question."""
    question = _get_project_question(db, project_id, question_id)
    question.status = _normalize_question_status(status)
    db.commit()
    db.refresh(question)
    return question


def delete_question(
    db: Session,
    project_id: int,
    question_id: int,
) -> None:
    """Delete a clarification question belonging to a project."""
    question = _get_project_question(db, project_id, question_id)
    db.delete(question)
    db.commit()
