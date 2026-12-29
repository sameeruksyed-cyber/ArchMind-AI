# ArchMind AI

### AI-Powered Software Architecture Design Platform

ArchMind AI is a full-stack AI engineering project that transforms business and application requirements into structured software architecture recommendations.

Built with FastAPI, LangGraph, Google Gemini, Next.js, and PostgreSQL, the platform demonstrates how stateful AI workflows, deterministic validation, and modern web technologies can support software architecture design.

**Project Status:** Active Development
**Category:** AI Engineering | Full-Stack Development | Software Architecture

---

## 1. Overview

Designing reliable software architecture requires expertise in requirements analysis, system design, scalability, security, databases, and infrastructure.

Translating business requirements into technical architecture can be challenging, particularly for early-stage teams and developers.

ArchMind AI addresses this challenge through an AI-assisted architecture design workflow.

Users can submit project requirements, answer clarification questions, generate architecture recommendations, and review architecture reports.

The platform also supports architecture version history, diagram visualization, and PDF export.

---

## 2. Key Features

### Requirements Management

- Project requirements submission
- Requirements validation using Pydantic
- PostgreSQL persistence
- Project retrieval and management
- AI-generated clarification questions
- Persistent clarification answers

### AI-Powered Architecture Generation

- Google Gemini integration
- LangGraph workflow orchestration
- Structured requirements analysis
- Solution architecture generation
- Technology stack recommendations
- Architecture review and feedback
- Deterministic architecture quality checks
- Conditional workflow routing
- Bounded architecture revision workflow

### Architecture Documentation

- Structured architecture reports
- High-level architecture recommendations
- Technology stack explanations
- Security and scalability considerations
- Mermaid architecture diagrams
- PDF report export
- Architecture generation history
- Versioned architecture reports

### Frontend

- Next.js application
- TypeScript-based components
- Project dashboard
- Requirements submission interface
- Project details and architecture review
- Architecture visualization
- Architecture version selection

### Testing

- Backend tests using pytest
- AI workflow routing tests
- Architecture validation tests
- Architecture review tests
- Frontend component tests using Vitest
- Frontend testing with React Testing Library

---

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Frontend Framework | Next.js 16 |
| Frontend Language | TypeScript |
| UI Library | React 19 |
| Styling | Tailwind CSS 4 |
| Backend Framework | FastAPI |
| Backend Language | Python 3.13 |
| AI Orchestration | LangGraph |
| LLM Provider | Google Gemini |
| AI Integration | Google GenAI / LangChain |
| Data Validation | Pydantic |
| ORM | SQLAlchemy |
| Database | Neon PostgreSQL |
| PostgreSQL Driver | pg8000 |
| Architecture Diagrams | Mermaid |
| PDF Generation | jsPDF and html2canvas-pro |
| Backend Testing | pytest and httpx |
| Frontend Testing | Vitest and React Testing Library |
| Version Control | Git and GitHub |

---

## 4. System Architecture

ArchMind AI follows a full-stack architecture consisting of a web frontend, API backend, AI orchestration layer, and persistent database.

```text
                   User
                    |
                    v
          Next.js / React Frontend
                    |
                    v
               FastAPI API
                    |
          +---------+---------+
          |                   |
          v                   v
    SQLAlchemy ORM       LangGraph Engine
          |                   |
          v                   v
    Neon PostgreSQL      Google Gemini
          |                   |
          |              AI Workflow
          |                   |
          |         Requirements Analysis
          |                   |
          |         Solution Architecture
          |                   |
          |         Architecture Review
          |                   |
          |         Quality Validation
          |                   |
          |         Conditional Revision
          |                   |
          +---------+---------+
                    |
                    v
           Architecture Report
                    |
          +---------+---------+
          |                   |
          v                   v
    Mermaid Diagram        PDF Export
```

This diagram is a conceptual overview of the application rather than a deployment topology.

---

## 5. LangGraph AI Workflow

LangGraph coordinates the architecture-generation process using shared state and conditional routing.

The workflow combines LLM-generated recommendations with deterministic checks.

### Workflow Overview

```text
User Requirements
       |
       v
Requirements Analyst
       |
       v
Structured Requirements
       |
       v
Solution Architect
       |
       v
Architecture Reviewer
       |
       v
Deterministic Validation
       |
       v
Quality Decision
       |
       +--------------------+
       |                    |
       v                    v
   Accepted           Revision Required
       |                    |
       |                    v
       |              Revision Workflow
       |                    |
       |              Bounded Retry
       |                    |
       +--------------------+
       |
       v
Architecture Persistence
       |
       v
Architecture Report
```

### Requirements Analyst

Processes project requirements and produces structured analysis to support architecture generation.

### Solution Architect

Generates architecture recommendations based on the analysed requirements.

### Architecture Reviewer

Evaluates the generated architecture and provides structured review feedback.

### Deterministic Validation

Applies programmatic architecture quality checks.

This reduces reliance on LLM-generated evaluations alone.

### Conditional Revision

Uses workflow decisions to determine whether an architecture requires revision.

Revision attempts are bounded to prevent uncontrolled execution loops.

### Why LangGraph?

LangGraph supports:

- Stateful AI execution
- Shared workflow state
- Conditional routing
- Multi-step orchestration
- Controlled revision loops
- Explicit workflow transitions

These capabilities make it suitable for AI applications that require more than a single LLM request.

---

## 6. Architecture Versioning

ArchMind AI supports architecture generation history.

Architecture generations are stored in PostgreSQL, allowing users to access previously generated architecture reports.

The implementation includes:

- Architecture generation records
- Version history
- Structured architecture data
- Historical architecture retrieval
- Frontend version selection

Versioning supports traceability as architecture recommendations evolve.

---

## 7. Project Structure

```text
ArchMind-AI/
|
|-- backend/
|   |
|   |-- ai/
|   |   |-- requirements_agent.py
|   |   |-- solution_architect.py
|   |   |-- architecture_reviewer.py
|   |   |-- architecture_rules.py
|   |   |-- architecture_schemas.py
|   |   |-- review_schemas.py
|   |   |-- state.py
|   |   |-- validator.py
|   |   |-- workflow.py
|   |   |-- llm.py
|   |   |-- test_*.py
|  *|
|   |-- models/
|   |   |-- proj*ct.py
|   |   |-- requirements.py
*   |   |-- clarification.py
|   | * |-- clarification_db.py
|   |   |*- architecture_generation.py
|   |*|   |-- routes/
|   |   |-- requir*ments.py
|   |   |-- ai.py
|   |
|*  |-- main.py
|   |-- database.py
*   |-- create_tables.py
|
|-- fron*end/
|   |
|   |-- src/
|   |   |-* app/
|   |   |   |-- page.tsx
|  *|   |   |-- projects/
|   |   |   *   |-- new/
|   |   |       |-- [id]/
|   |   |
|   |   |-- component*/
|   |   |   |-- ArchitectureDiag*am.tsx
|   |   |   |-- Architectur*Report.tsx
|   |   |
|   |   |-- l*b/
|   |   |   |-- architectureDia*ram.ts
|   |   |   |-- exportArchi*ecturePdf.ts
|   |   |
|   |   |--*test/
|   |
|   |-- package.json
|*  |-- vitest.config.ts
|
|-- .env.*xample
|-- .gitignore
|-- requirem*nts.txt
|-- README.md
```

---

##*8. Local Development Setup

### Pr*requisites

- Python 3.13
- Node.j* and npm
- Git
- Neon PostgreSQL d*tabase
- Google Gemini API key

##* Clone the Repository

```bash
git*clone https://github.com/sameeruks*ed-cyber/ArchMind-AI.git
cd ArchMi*d-AI
```

### Create a Python Virt*al Environment

```powershell
pyth*n -m venv .venv
```

Activate it i* Windows PowerShell:

```powershel*
.\.venv\Scripts\Activate.ps1
```
*### Install Backend Dependencies

*``powershell
python -m pip install*-r requirements.txt
```

### Confi*ure Environment Variables

Create * `.env` file in the project root.
*Use `.env.example` as a reference.*
```env
GOOGLE_API_KEY=your_google*gemini_api_key_here

DATABASE_URL=*ostgresql+pg8000://username:passwo*d@hostname/database_name
```

Repl*ce the placeholders with your actu*l credentials.

Never commit real *redentials to GitHub.

### Initial*ze Database Tables

```powershell
*ython -m backend.create_tables
```*
### Start the Backend

From the p*oject root:

```powershell
python *m uvicorn backend.main:app --reloa*
```

The backend runs locally at:*
http://127.0.0.1:8000

Interactiv* API documentation:

http://127.0.*.1:8000/docs

### Install Frontend*Dependencies

Open another terminal:

```powershell
cd frontend
npm ci
```

### Start the Frontend

```powershell
npm run dev
```

Open:

http://localhost:3000

---

## 9. Automated Testing

ArchMind AI includes automated backend and frontend tests.

### Backend Tests

From the project root:

```powershell
python -m pytest backend -q
```

The backend tests cover areas including:

- Requirements analysis
- Solution architecture generation
- Architecture reviews
- Deterministic validation
- Conditional routing
- Revision workflow behaviour
- API error handling

### Frontend Tests

From the frontend directory:

```powershell
npm test
```

Frontend tests use Vitest and React Testing Library.

### Frontend Linting

```powershell
npm run lint
```

### Frontend Production Build

```powershell
npm run build
```

These checks help identify regressions and improve development reliability.

---

## 10. Engineering Decisions

### Why FastAPI?

FastAPI provides:

- Python type-hint integration
- Pydantic request validation
- Automatic OpenAPI documentation
- Structured API development
- Support for asynchronous endpoints

### Why LangGraph?

Architecture generation requires multiple stages, shared state, conditional decisions, and controlled revision.

LangGraph provides explicit workflow orchestration rather than relying on loosely connected LLM calls.

### Why Google Gemini?

Google Gemini provides the language-model capabilities used for structured requirements analysis and architecture generation.

### Why PostgreSQL?

PostgreSQL provides relational persistence, transactional consistency, and support for JSON-based structured data.

These capabilities are useful for storing projects, clarification responses, and architecture generations.

### Why Neon?

Neon provides managed PostgreSQL infrastructure without requiring a local database server.

### Why pg8000?

The project was developed on a Windows ARM64 environment.

pg8000 was selected to avoid native PostgreSQL driver compatibility issues encountered during development.

### Why Next.js and TypeScript?

Next.js provides a React-based application framework.

TypeScript improves maintainability through static type checking and clearer component contracts.

### Why Deterministic Validation?

LLM-generated evaluations can vary.

Programmatic quality rules provide repeatable checks that complement AI-based architecture reviews.

### Why Architecture Versioning?

Version history allows users to inspect previous architecture generations and supports traceability.

---

## 11. Development Roadmap

### Completed

- [x] FastAPI backend
- [x] PostgreSQL integration
- [x] SQLAlchemy models
- [x] Project requirements persistence
- [x] LangGraph orchestration
- [x] Google Gemini integration
- [x] Requirements Analyst
- [x] Solution Architect
- [x] Architecture Reviewer
- [x] Deterministic architecture checks
- [x] Conditional revision workflow
- [x] Architecture generation history
- [x] Next.js frontend
- [x] Project dashboard
- [x] Requirements submission interface
- [x] Mermaid architecture diagrams
- [x] PDF report export
- [x] Backend automated tests
- [x] Frontend automated tests
- [x] Environment configuration template

### Future Improvements

- [ ] User authentication and authorization
- [ ] Database migrations
- [ ] GitHub Actions CI/CD
- [ ] Cloud deployment
- [ ] Observability and monitoring
- [ ] Retrieval-Augmented Generation
- [ ] Expanded architecture evaluation
- [ ] Additional integration and end-to-end tests

---

## 12. Project Status

**Active Development**

ArchMind AI is a working development-stage application.

Its implemented functionality includes requirements management, AI-assisted architecture generation, architecture review, version history, visualization, and report export.

The project is not currently presented as a production-deployed service.

---

## 13. Author

**Sameer Syed**

Software Engineering | AI Engineering | Backend Development

GitHub: https://github.com/sameeruksyed-cyber

Project Repository: https://github.com/sameeruksyed-cyber/ArchMind-AI

---

## 14. License

No open-source license has been selected.