import json
import re
from typing import Any

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database.repository import get_project_analysis_data
from app.forms.response_service import get_project_form_responses
from app.models.project import ExecutionReport
from app.schemas.project import (
    ExecutionReportResponse,
    ExecutionReportSections,
)
from app.services.reanalysis_service import (
    get_latest_reanalysis,
    run_post_clarification_reanalysis,
)

_KNOWN_TECHNOLOGIES: tuple[str, ...] = (
    "Python",
    "FastAPI",
    "Django",
    "Flask",
    "React",
    "Next.js",
    "Vue",
    "Angular",
    "Node.js",
    "PostgreSQL",
    "SQLite",
    "MySQL",
    "MongoDB",
    "Redis",
    "Stripe",
    "PayPal",
    "Razorpay",
    "OAuth",
    "SSO",
    "JWT",
    "AWS",
    "GCP",
    "Azure",
    "Vercel",
    "Netlify",
    "Docker",
    "Kubernetes",
    "HTTPS",
    "Google Calendar",
)


def _extract_explicit_technologies(
    evidence_sources: list[tuple[str, str]],
) -> list[dict[str, str]]:
    """Identify technologies explicitly supported by client-provided text."""
    found: list[dict[str, str]] = []
    seen: set[str] = set()

    for tech in _KNOWN_TECHNOLOGIES:
        pattern = re.compile(rf"\b{re.escape(tech)}\b", re.IGNORECASE)
        for text, source_label in evidence_sources:
            if pattern.search(text):
                key = tech.lower()
                if key not in seen:
                    seen.add(key)
                    found.append(
                        {
                            "technology": tech,
                            "evidence": source_label,
                        }
                    )
                break
    return found


def _serialize_report(record: ExecutionReport) -> ExecutionReportResponse:
    """Convert a persisted ExecutionReport ORM object into its Pydantic response."""
    sections = ExecutionReportSections.model_validate(json.loads(record.report_json))
    return ExecutionReportResponse(
        report_id=record.id,
        project_id=record.project_id,
        reanalysis_id=record.reanalysis_id,
        report_status=record.report_status,
        version=record.version,
        created_at=record.created_at,
        updated_at=record.updated_at,
        report=sections,
    )


def generate_execution_report(
    db: Session,
    project_id: int,
    project_name: str | None = None,
    regenerate: bool = False,
) -> ExecutionReportResponse:
    """Generate and persist the 8-section final project execution report."""
    analysis_data = get_project_analysis_data(db, project_id)
    if analysis_data is None:
        raise LookupError(f"Project with ID {project_id} was not found.")

    project = analysis_data["project"]
    initial_requirements = analysis_data["requirements"]
    initial_missing = analysis_data["missing_information"]
    initial_questions = analysis_data["clarification_questions"]

    if not initial_requirements and not initial_missing:
        raise ValueError(
            f"Project {project_id} has no analysis data. Run project analysis first."
        )

    existing_report = db.scalars(
        select(ExecutionReport).where(ExecutionReport.project_id == project_id)
    ).first()
    if existing_report is not None and not regenerate:
        raise FileExistsError(
            f"An execution report already exists for project {project_id}. "
            "Set regenerate=true to update it."
        )

    # Load latest reanalysis, or run it if client responses exist without reanalysis
    reanalysis = None
    try:
        reanalysis = get_latest_reanalysis(db, project_id)
    except LookupError:
        try:
            _, responses = get_project_form_responses(db, project_id)
            if responses:
                reanalysis = run_post_clarification_reanalysis(db, project_id)
        except LookupError:
            reanalysis = None

    # Gather confirmed requirements & evidence
    functional_reqs: list[dict[str, Any]] = []
    non_functional_reqs: list[dict[str, Any]] = []
    evidence_sources: list[tuple[str, str]] = [
        (project.original_description, f"Original description: {project.original_description}")
    ]

    if reanalysis is not None:
        for req in reanalysis.updated_requirements:
            if req.get("validation_status") in {"Supported", "Confirmed"}:
                entry = {
                    "statement": req["requirement_text"],
                    "status": req["validation_status"],
                    "evidence": req["supporting_evidence"],
                    "client_clarification": req.get("client_clarification"),
                }
                if req.get("category") == "Non-functional":
                    non_functional_reqs.append(entry)
                elif req.get("category") == "Functional":
                    functional_reqs.append(entry)

        for conf in reanalysis.newly_confirmed_requirements:
            entry = {
                "statement": conf["statement"],
                "status": conf["status"],
                "evidence": conf["supporting_evidence"],
                "is_client_confirmed": True,
            }
            if conf.get("category") == "Non-functional":
                non_functional_reqs.append(entry)
            else:
                functional_reqs.append(entry)

        for ref in reanalysis.client_response_references:
            evidence_sources.append(
                (
                    f"{ref['question_text']} {ref['answer']}",
                    f"Client response #{ref['response_id']}: {ref['answer']}",
                )
            )

        remaining_missing = reanalysis.remaining_missing_information
        unresolved_questions = reanalysis.updated_clarification_questions
        ai_recommendations = [
            {
                "label": "AI Recommendation",
                "is_client_confirmed": False,
                "category": rec.get("category", "General"),
                "recommendation": rec.get("recommendation", ""),
            }
            for rec in reanalysis.ai_recommendations
        ]
    else:
        for req in initial_requirements:
            if req.validation_status == "Supported":
                entry = {
                    "statement": req.requirement_text,
                    "status": req.validation_status,
                    "evidence": req.supporting_evidence,
                    "client_clarification": None,
                }
                if req.category == "Non-functional":
                    non_functional_reqs.append(entry)
                elif req.category == "Functional":
                    functional_reqs.append(entry)

        remaining_missing = [
            {
                "id": m.id,
                "category": m.category,
                "description": m.description,
                "reason": m.reason,
                "suggested_question": m.suggested_question,
            }
            for m in initial_missing
        ]
        unresolved_questions = [
            {
                "id": q.id,
                "question": q.question_text,
                "status": q.status,
                "reason": q.reason,
            }
            for q in initial_questions
            if q.status != "Rejected"
        ]
        ai_recommendations = [
            {
                "label": "AI Recommendation",
                "is_client_confirmed": False,
                "category": m.category,
                "recommendation": (
                    f"Clarify '{m.category}' ({m.description}) with the client before development."
                ),
            }
            for m in initial_missing
        ]

    explicit_techs = _extract_explicit_technologies(evidence_sources)

    # 1. Project Overview
    objectives = [r["statement"] for r in functional_reqs[:5]] or [
        project.original_description
    ]
    project_overview = {
        "project_name": project_name.strip() if project_name and project_name.strip() else None,
        "project_description": project.original_description,
        "project_objectives": objectives,
    }

    # 2. Confirmed Requirements
    confirmed_requirements = {
        "functional_requirements": functional_reqs,
        "non_functional_requirements": non_functional_reqs,
        "technology_requirements": explicit_techs,
    }

    # 3. Deliverables
    deliverables = [
        {
            "deliverable": "Core Functional Implementation",
            "description": f"Implement {len(functional_reqs)} confirmed functional requirement(s).",
        },
        {
            "deliverable": "Quality, Security & Non-Functional Compliance",
            "description": f"Satisfy {len(non_functional_reqs)} confirmed non-functional requirement(s).",
        },
        {
            "deliverable": "Verification & Deployment Handoff",
            "description": "Automated test suite, configuration documentation, and deployment readiness.",
        },
    ]

    # 4. Development Plan
    development_plan = [
        {
            "phase": "Phase 1: Project Setup & Architecture",
            "tasks": [
                {
                    "task_id": "T-01",
                    "title": "Initialize repository, environment configuration, and database schema",
                    "dependencies": [],
                    "order": 1,
                },
                {
                    "task_id": "T-02",
                    "title": "Confirm unresolved technical decisions before feature build",
                    "dependencies": ["T-01"],
                    "order": 2,
                },
            ],
        },
        {
            "phase": "Phase 2: Core Feature Development",
            "tasks": [
                {
                    "task_id": "T-03",
                    "title": "Implement confirmed functional requirements and workflows",
                    "dependencies": ["T-01", "T-02"],
                    "order": 3,
                }
            ],
        },
        {
            "phase": "Phase 3: Non-Functional Hardening & Testing",
            "tasks": [
                {
                    "task_id": "T-04",
                    "title": "Apply confirmed security, performance, and reliability controls",
                    "dependencies": ["T-03"],
                    "order": 4,
                },
                {
                    "task_id": "T-05",
                    "title": "Execute end-to-end tests and client acceptance review",
                    "dependencies": ["T-04"],
                    "order": 5,
                },
            ],
        },
    ]

    # 5. Technical Specifications
    integration_and_data = [
        r
        for r in (functional_reqs + non_functional_reqs)
        if any(
            kw in r["statement"].lower()
            for kw in ("database", "storage", "api", "sync", "payment", "stripe", "paypal", "email")
        )
    ]
    technical_specifications = {
        "client_requested_technologies": explicit_techs,
        "integrations_and_data_requirements": integration_and_data,
        "unspecified_technical_details": [
            {
                "category": m["category"],
                "description": m["description"],
            }
            for m in remaining_missing
        ],
    }

    # 6. Remaining Unresolved Information
    remaining_unresolved_information = {
        "unanswered_or_unresolved_questions": unresolved_questions,
        "missing_decisions": remaining_missing,
    }

    # 8. Final Implementation Checklist
    final_implementation_checklist = [
        {
            "item": "Review all confirmed functional and non-functional requirements with client",
            "completed": False,
        },
        {
            "item": f"Resolve {len(unresolved_questions)} remaining clarification question(s) and {len(remaining_missing)} missing decision(s)",
            "completed": len(unresolved_questions) == 0 and len(remaining_missing) == 0,
        },
        {
            "item": "Implement core features following the phased development plan",
            "completed": False,
        },
        {
            "item": "Verify automated tests and deployment configuration",
            "completed": False,
        },
    ]

    sections = ExecutionReportSections(
        project_overview=project_overview,
        confirmed_requirements=confirmed_requirements,
        deliverables=deliverables,
        development_plan=development_plan,
        technical_specifications=technical_specifications,
        remaining_unresolved_information=remaining_unresolved_information,
        ai_recommendations=ai_recommendations,
        final_implementation_checklist=final_implementation_checklist,
    )

    serialized_json = sections.model_dump_json()

    try:
        if existing_report is not None:
            existing_report.reanalysis_id = (
                reanalysis.reanalysis_id if reanalysis is not None else None
            )
            existing_report.report_json = serialized_json
            existing_report.version += 1
            existing_report.report_status = "updated"
            record = existing_report
        else:
            record = ExecutionReport(
                project_id=project.id,
                reanalysis_id=reanalysis.reanalysis_id if reanalysis is not None else None,
                report_status="generated",
                report_json=serialized_json,
                version=1,
            )
            db.add(record)

        db.commit()
        db.refresh(record)
    except SQLAlchemyError as exc:
        db.rollback()
        raise RuntimeError("Failed to persist project execution report.") from exc

    return _serialize_report(record)


def get_project_report(db: Session, project_id: int) -> ExecutionReportResponse:
    """Retrieve the persisted execution report for a project."""
    analysis_data = get_project_analysis_data(db, project_id)
    if analysis_data is None:
        raise LookupError(f"Project with ID {project_id} was not found.")

    record = db.scalars(
        select(ExecutionReport).where(ExecutionReport.project_id == project_id)
    ).first()
    if record is None:
        raise LookupError(f"No execution report found for project {project_id}.")

    return _serialize_report(record)
