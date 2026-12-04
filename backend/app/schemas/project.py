from datetime import datetime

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
