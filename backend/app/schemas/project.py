from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ProjectAnalysisRequest(BaseModel):
    """Request schema for submitting a project description for analysis."""

    description: str = Field(
        ...,
        min_length=1,
        max_length=10000,
        description="Client project description to analyze.",
    )

    @field_validator("description")
    @classmethod
    def description_must_not_be_blank(cls, value: str) -> str:
        """Ensure the project description is not empty or whitespace-only."""
        if not value.strip():
            raise ValueError("Project description must not be empty or whitespace-only.")
        return value


class RequirementResponse(BaseModel):
    """Schema representing a persisted requirement record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    requirement_text: str
    category: str
    validation_status: str
    supporting_evidence: str
    validation_reason: str


class MissingInformationResponse(BaseModel):
    """Schema representing a persisted missing-information record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    category: str
    description: str
    reason: str
    suggested_question: str
    supporting_context: str


class ClarificationQuestionResponse(BaseModel):
    """Schema representing a persisted clarification question record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    related_requirement_id: int | None
    question_text: str
    reason: str
    status: str
    created_at: datetime


class ProjectResponse(BaseModel):
    """Schema representing a persisted project record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    original_description: str
    created_at: datetime
    updated_at: datetime


class ProjectAnalysisDataResponse(BaseModel):
    """Schema representing a project and all its associated analysis data."""

    project: ProjectResponse
    requirements: list[RequirementResponse]
    missing_information: list[MissingInformationResponse]
    clarification_questions: list[ClarificationQuestionResponse]


def _validate_non_blank_question(value: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError("Question text must not be empty or whitespace-only.")
    return cleaned


class QuestionCreateRequest(BaseModel):
    """Request schema for adding a custom clarification question."""

    question_text: str = Field(..., min_length=1, max_length=2000)
    reason: str = Field(default="Added by freelancer", max_length=500)
    related_requirement_id: int | None = None

    @field_validator("question_text")
    @classmethod
    def question_text_must_not_be_blank(cls, value: str) -> str:
        return _validate_non_blank_question(value)


class QuestionUpdateRequest(BaseModel):
    """Request schema for editing a clarification question's text."""

    question_text: str = Field(..., min_length=1, max_length=2000)

    @field_validator("question_text")
    @classmethod
    def question_text_must_not_be_blank(cls, value: str) -> str:
        return _validate_non_blank_question(value)


class QuestionStatusUpdateRequest(BaseModel):
    """Request schema for approving, rejecting, or resetting a question status."""

    status: Literal["Pending", "Approved", "Rejected"]

    @field_validator("status", mode="before")
    @classmethod
    def normalize_status(cls, value: str) -> str:
        if isinstance(value, str):
            return value.strip().capitalize()
        return value


class FormGenerateRequest(BaseModel):
    """Optional customization payload when generating a client clarification form."""

    title: str | None = Field(default=None, max_length=200)
    introduction: str | None = Field(default=None, max_length=2000)


class FormQuestionResponse(BaseModel):
    """Schema representing a single question inside a clarification form."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    clarification_question_id: int
    question_text: str
    field_type: str
    display_order: int


class ClarificationFormResponse(BaseModel):
    """Schema representing a generated client clarification form."""

    form_id: int
    project_id: int
    project_description: str
    title: str
    introduction: str
    status: str
    created_at: datetime
    questions: list[FormQuestionResponse]


class ShareableLinkRequest(BaseModel):
    """Optional configuration when generating a shareable form link."""

    expires_in_days: int | None = Field(default=None, gt=0, le=365)


class ShareableLinkResponse(BaseModel):
    """Schema representing a shareable public link for a clarification form."""

    form_id: int
    project_id: int
    public_token: str
    public_url: str
    is_link_active: bool
    link_created_at: datetime
    link_expires_at: datetime | None


class PublicFormQuestionResponse(BaseModel):
    """Publicly safe schema for a form question without internal database IDs."""

    question_id: int
    question_text: str
    field_type: str
    display_order: int


class PublicClarificationFormResponse(BaseModel):
    """Publicly safe schema for client-facing clarification form access."""

    title: str
    introduction: str
    questions: list[PublicFormQuestionResponse]


class AnswerSubmissionItem(BaseModel):
    """Single answer submitted by a client for a form question."""

    question_id: int = Field(..., gt=0)
    answer: str | bool | list[str]


class PublicFormSubmissionRequest(BaseModel):
    """Payload for submitting client answers to a public clarification form."""

    answers: list[AnswerSubmissionItem] = Field(..., min_length=1)


class PublicFormSubmissionResponse(BaseModel):
    """Confirmation returned after a client submits form responses."""

    message: str
    submitted_count: int
    submitted_at: datetime


class ClientResponseItemResponse(BaseModel):
    """Freelancer-facing schema for an individual submitted client response."""

    id: int
    form_id: int
    question_id: int
    question_text: str
    field_type: str
    answer: str
    submitted_at: datetime


class ProjectResponsesSummaryResponse(BaseModel):
    """Freelancer-facing schema containing all client responses for a project form."""

    project_id: int
    form_id: int
    form_title: str
    total_responses: int
    responses: list[ClientResponseItemResponse]


class ProjectAnalysisPipelineResponse(BaseModel):
    """Complete structured response returned by the initial project analysis pipeline."""

    project_id: int
    original_description: str
    cleaned_description: str
    extracted_requirements: list[dict[str, Any]]
    requirement_classifications: list[dict[str, Any]]
    validation_results: list[dict[str, Any]]
    missing_information: list[MissingInformationResponse]
    clarification_questions: list[ClarificationQuestionResponse]
    analysis_status: str


class PostClarificationReanalysisResponse(BaseModel):
    """Structured response returned after post-clarification reanalysis."""

    reanalysis_id: int
    project_id: int
    reanalysis_status: str
    updated_requirements: list[dict[str, Any]]
    newly_confirmed_requirements: list[dict[str, Any]]
    resolved_missing_information: list[dict[str, Any]]
    remaining_missing_information: list[dict[str, Any]]
    updated_clarification_questions: list[dict[str, Any]]
    client_response_references: list[dict[str, Any]]
    ai_recommendations: list[dict[str, Any]]
    created_at: datetime


class ReportGenerateRequest(BaseModel):
    """Optional configuration when generating a final project execution report."""

    project_name: str | None = Field(default=None, max_length=200)
    regenerate: bool = False


class ExecutionReportSections(BaseModel):
    """Structured 8-section final project execution report."""

    project_overview: dict[str, Any]
    confirmed_requirements: dict[str, Any]
    deliverables: list[dict[str, Any]]
    development_plan: list[dict[str, Any]]
    technical_specifications: dict[str, Any]
    remaining_unresolved_information: dict[str, Any]
    ai_recommendations: list[dict[str, Any]]
    final_implementation_checklist: list[dict[str, Any]]


class ExecutionReportResponse(BaseModel):
    """Persisted final project execution report returned by the API."""

    report_id: int
    project_id: int
    reanalysis_id: int | None
    report_status: str
    version: int
    created_at: datetime
    updated_at: datetime
    report: ExecutionReportSections
