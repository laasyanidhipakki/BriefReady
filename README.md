# BriefReady
### From Ambiguity to Execution.

BriefReady is an AI-powered requirement analysis platform that transforms vague client project descriptions into structured, verified and actionable development plans.

It helps freelancers and development teams understand client expectations, identify missing information, collect clarifications and generate detailed project execution reports before development begins.

## Problem

Client requirements are often communicated informally and lack important details. This leads to misunderstandings, repeated clarification, scope creep, development delays and unnecessary rework.

## Our Solution

BriefReady analyses client project descriptions, extracts requirements, identifies ambiguities and generates clarification questions. Freelancers can share these questions with clients through a unique form link. Once clients respond, BriefReady performs a final analysis and generates a detailed project execution report.

## Key Features

- AI-powered project description analysis.
- Requirement extraction and classification.
- Identification of confirmed, unclear and missing requirements.
- Evidence-based requirement verification.
- Automatic clarification question generation.
- Shareable client clarification forms.
- Client response collection.
- Final requirement analysis.
- Detailed project execution report.
- Editable and copyable reports.

## Technology Stack

| Component | Technology |
|---|---|
| Backend | Python, FastAPI |
| AI Processing | Python-based NLP pipeline |
| Database | SQLite, SQLAlchemy |
| Data Validation | Pydantic |
| Testing | Pytest |
| Frontend | React, Vite |
| Version Control | Git, GitHub |

## Project Structure

```text
BriefReady/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── nlp/
│   │   ├── extraction/
│   │   ├── classification/
│   │   ├── validation/
│   │   ├── generation/
│   │   ├── forms/
│   │   ├── services/
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
├── frontend/
├── .gitignore
└── README.md
```

## Current Implementation Status

### Completed
- Initial backend architecture.
- FastAPI application setup.
- Project analysis API.
- Request validation using Pydantic.
- NLP preprocessing module.
- Whitespace and punctuation normalization.
- Basic sentence segmentation.
- Requirement extraction module.
- Requirement classification module.
- Evidence-based requirement validation module.
- Missing information detection module.
- Clarification question generation module.
- Freelancer question review and approval API.
- Client clarification form generation module and API.
- Unique shareable link generation and unauthenticated public form access API.
- Client response collection and freelancer response retrieval API.
- SQLite and SQLAlchemy database layer (ORM models, repository operations, and Pydantic response schemas).
- End-to-end initial analysis pipeline (`POST /api/v1/projects/analyze` and `GET /api/v1/projects/{project_id}`) coordinating preprocessing, extraction, classification, validation, missing-info detection, question generation, and atomic SQLite persistence.
- Post-clarification reanalysis (`POST /api/v1/projects/{project_id}/reanalyze` and `GET /api/v1/projects/{project_id}/reanalysis`) integrating client responses, updating requirement statuses, resolving missing info, preserving historical records, and separating AI recommendations from client-confirmed requirements.
- Final project execution report generation (`POST /api/v1/projects/{project_id}/report` and `GET /api/v1/projects/{project_id}/report`) producing an 8-section structured development plan with full evidence traceability.
- Unit and integration tests for preprocessing, extraction, classification, validation, missing information, question generation, question review, form generation, shareable links, client responses, database persistence, the integrated analysis pipeline, post-clarification reanalysis, and execution report generation.

### Planned
- Frontend-backend integration.
- Deployment.

## Running the Backend Locally

**1. Clone the repository**

```bash
git clone https://github.com/laasyanidhipakki/BriefReady.git
cd BriefReady
```

**2. Create a virtual environment**

```bash
python -m venv .venv
```

**3. Activate the environment (Windows)**

```powershell
.\.venv\Scripts\Activate.ps1
```

**4. Install dependencies**

```bash
pip install -r backend/requirements.txt
```

**5. Start the backend server**

```bash
uvicorn app.main:app --reload --app-dir backend
```

Backend URL: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

## Team GLITCH

| Member | Responsibility |
|---|---|
| Laasya | Backend development, AI processing, NLP, APIs and frontend-backend integration |
| BVS Sreehaas | Frontend development and user interface |

## Vision

To bridge the gap between vague client expectations and clear development execution by turning unstructured project ideas into actionable development plans.

**BriefReady — From Ambiguity to Execution.**