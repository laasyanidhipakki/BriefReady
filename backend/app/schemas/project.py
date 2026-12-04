from pydantic import BaseModel, Field, field_validator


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
