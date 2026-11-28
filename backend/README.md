# AgentForge AI - Backend

The backend powers AgentForge AI. It provides the API layer, AI agent workflow orchestration, LLM integration, code quality checks, and frontend testing support.

## Technology Stack

- Python
- FastAPI
- Uvicorn
- AI/LLM integrations

## Backend URLs

| Service | URL |
|---|---|
| API Base | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |
| Health Check | http://localhost:8000/api/health |

## Installation

Create a virtual environment:

```bash
python -m venv .venv
```

Activate on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

## Environment Configuration

Create a local `.env` file in the backend directory and configure the environment variables required by your selected LLM provider and backend configuration.

Never commit API keys, database credentials, JWT secrets, or other private values.

## Start the Backend

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at:

http://localhost:8000

## API Documentation

Interactive Swagger documentation:

http://localhost:8000/docs

## Main Backend Modules

```text
backend/
|
|-- app/
|   |-- agents.py
|   |-- frontend_tester.py
|   |-- llm.py
|   |-- main.py
|   |-- quality_checks.py
|   |-- workflow.py
|
|-- tests/
|-- requirements.txt
```

## Testing

Run backend tests:

```bash
pytest
```

## Related Documentation

- Main project: ../README.md
- Frontend documentation: ../frontend/README.md
