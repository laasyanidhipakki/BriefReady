from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.project import (
    ClarificationQuestion,
    MissingInformation,
    Project,
    Requirement,
)


def _require_project(db: Session, project_id: int) -> Project:
    """Fetch a project by ID or raise ValueError if it does not exist."""
    if not isinstance(project_id, int) or project_id <= 0:
        raise ValueError(f"Invalid project ID: {project_id}")
    project = db.get(Project, project_id)
    if project is None:
        raise ValueError(f"Project with ID {project_id} was not found.")
    return project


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

        existing_questions.add(question_text.lower())
        record = ClarificationQuestion(
            project_id=project_id,
            related_requirement_id=resolved_req_id,
            question_text=question_text,
            reason=str(item.get("reason") or ""),
            status=str(item.get("status") or "pending"),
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
