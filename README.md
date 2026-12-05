# BriefReady
### From Ambiguity to Execution.

BriefReady is an AI-powered requirement analysis platform that transforms vague client project descriptions into structured, verified, and actionable development plans.

It helps freelancers and development teams understand client expectations, identify missing information, collect clarifications via shareable client forms, and generate detailed project execution reports before development begins.

## Problem

Client requirements are often communicated informally and lack important details. This leads to misunderstandings, repeated clarification, scope creep, development delays, and unnecessary rework.

## Architecture Overview

BriefReady's backend follows a layered FastAPI architecture separating HTTP routing, business orchestration, rule-based NLP analysis, and SQLite persistence:

1. **Freelancer Authentication (`/api/v1/auth/...`)**: Secure `scrypt` password hashing, session token issuance (`signup`, `login`, `logout`, `me`), and user-isolated project ownership checks (`GET /api/v1/projects`, `DELETE /api/v1/projects/{project_id}`) while keeping public client form routes unauthenticated.
2. **Initial Analysis Pipeline (`POST /api/v1/projects/analyze`)**: Preprocesses text, extracts requirements, classifies them (`Functional`, `Non-functional`, `Unclear`), validates supporting evidence, detects missing project details, generates clarification questions, and persists everything atomically.
2. **Freelancer Question Review (`/api/v1/projects/{project_id}/questions...`)**: Lets freelancers view, edit, add, delete, approve, or reject generated questions.
3. **Clarification Form & Shareable Links (`/api/v1/projects/{project_id}/form...`)**: Builds a structured form from approved questions (with `Single choice`, `Multiple choice`, `Yes/No`, `Short text`, and `Long text` support, including `"Other"` and `"Not sure yet"` options) and generates a cryptographically secure public link (`secrets.token_urlsafe(32)`).
4. **Public Client Access & Submission (`/api/v1/public/forms/{token}...`)**: Allows clients to view and answer questions in a guided conversational flow without an account while hiding internal IDs and private project details.
5. **Post-Clarification Reanalysis (`POST /api/v1/projects/{project_id}/reanalyze`)**: Combines original analysis with client answers, updates requirement statuses, resolves missing information, preserves historical records, and separates AI recommendations from client-confirmed facts.
6. **Developer-Focused Execution Report (`POST /api/v1/projects/{project_id}/report`)**: Produces and persists a concise 9-section developer specification (`project_overview`, `features_to_implement`, `functional_requirements`, `ui_and_design_requirements`, `technical_requirements`, `deliverables`, `development_tasks`, `dependencies_and_constraints`, `unresolved_decisions`) with optional AI recommendations kept strictly separate.

## Technology Stack

| Component | Technology |
|---|---|
| Backend | Python, FastAPI, Uvicorn |
| AI / NLP Processing | Rule-based Python NLP pipeline |
| Database | SQLite, SQLAlchemy 2.x ORM |
| Data Validation | Pydantic v2 |
| Testing | Pytest, FastAPI TestClient |
| Frontend | React, Vite, Framer Motion, GSAP |
| Version Control | Git, GitHub |

## Backend Folder Structure

```text
backend/
├── app/
│   ├── api/
│   │   └── routes/
│   │       ├── forms.py
│   │       ├── projects.py
│   │       ├── public_forms.py
│   │       └── questions.py
│   ├── classification/
│   │   └── classifier.py
│   ├── core/
│   ├── database/
│   │   ├── repository.py
│   │   └── session.py
│   ├── extraction/
│   │   ├── extractor.py
│   │   └── missing_info.py
│   ├── forms/
│   │   ├── form_generator.py
│   │   ├── link_service.py
│   │   └── response_service.py
│   ├── generation/
│   │   └── question_generator.py
│   ├── models/
│   │   └── project.py
│   ├── nlp/
│   │   └── preprocessing.py
│   ├── schemas/
│   │   └── project.py
│   ├── services/
│   │   ├── analysis_service.py
│   │   ├── reanalysis_service.py
│   │   └── report_service.py
│   ├── validation/
│   │   └── validator.py
│   └── main.py
├── tests/
├── .env.example
└── requirements.txt
```

## Main API Workflow

1. `POST /api/v1/projects/analyze` — Submit raw project description and run initial analysis.
2. `GET /api/v1/projects/{project_id}/questions` — Review generated clarification questions.
3. `PATCH /api/v1/projects/{project_id}/questions/{question_id}/status` — Approve or reject questions.
4. `POST /api/v1/projects/{project_id}/form` — Generate client clarification form from approved questions.
5. `POST /api/v1/projects/{project_id}/form/link` — Generate a unique shareable public URL.
6. `GET /api/v1/public/forms/{token}` — Client views the form (no authentication required).
7. `POST /api/v1/public/forms/{token}/submit` — Client submits answers.
8. `GET /api/v1/projects/{project_id}/form/responses` — Freelancer retrieves client answers.
9. `POST /api/v1/projects/{project_id}/reanalyze` — Reanalyse project with client responses.
10. `POST /api/v1/projects/{project_id}/report` — Generate the 8-section final execution report.
11. `GET /api/v1/projects/{project_id}/report` — Retrieve the persisted execution report.

## Running the Backend Locally

**1. Clone the repository**
```bash
git clone https://github.com/laasyanidhipakki/BriefReady.git
cd BriefReady
```

**2. Create and activate a virtual environment (Windows)**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**3. Install dependencies**
```powershell
pip install -r backend/requirements.txt
```

**4. Environment configuration**
Copy `backend/.env.example` to `backend/.env` and adjust values as needed:
```env
APP_ENV=development
DATABASE_URL=sqlite:///./briefready.db
BASE_URL=http://127.0.0.1:8000
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000
```

**5. Database setup**
SQLite tables are initialized automatically on server startup via `init_db()` in `backend/app/main.py`. Local `.db` files are ignored by `.gitignore`.

**6. Start the backend server**
```powershell
uvicorn app.main:app --reload --app-dir backend
```
- Backend URL: `http://127.0.0.1:8000`
- Interactive API docs (Swagger UI): `http://127.0.0.1:8000/docs`

**7. Run the test suite**
```powershell
python -m pytest backend/tests/ -v
```

## Running the Frontend Locally

**1. Navigate to the frontend directory and install packages**
```powershell
cd frontend
npm install
```

**2. Configure environment variables**
Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

**3. Start the Vite development server**
```powershell
npm run dev
```
- Frontend URL: `http://localhost:5173`

## Current Implementation Status

### Completed
- Complete backend architecture, freelancer authentication (`scrypt` + session tokens), NLP pipeline, SQLite/SQLAlchemy database, freelancer question review, client form generation, secure shareable links, client response collection, post-clarification reanalysis, final execution report generation, CORS configuration, and automated test suite.
- Complete React + Vite frontend with clean white/graphite/warm-coral design system, `Plus Jakarta Sans` + `JetBrains Mono` typography, Login/Signup/Profile pages, compact sidebar workspace, Framer Motion + GSAP animations, custom 404 page, and full REST API integration.

### Planned
- Deployment.

## Team GLITCH

| Member | Responsibility |
|---|---|
| Laasya | Backend development, AI processing, NLP, APIs, and frontend–backend integration |
| BVS Sreehaas | Frontend development and user interface |

**BriefReady — From Ambiguity to Execution.**
