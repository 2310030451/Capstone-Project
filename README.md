# AgentForge AI — Capstone MVP

A local-first research prototype for dependency-aware, evidence-guided multi-agent software artifact generation.

## Implemented in this starter
- React + TypeScript + Vite dashboard
- Python FastAPI backend
- Six logical roles: Project Manager, Requirements Analyst, Architect, Developer, Tester, Debugger
- Explicit task dependency list (DAG-style sequential workflow)
- Generated project files and downloadable ZIP
- Structured evidence checks for artifact presence and requirement traceability
- Deterministic local mode; no API key required

**Research limitation:** the current tester checks artifact structure only. It does not execute arbitrary generated code, establish semantic correctness, or certify security. Results must be described accurately in the paper.

## Run on Windows
Terminal 1:
```powershell
cd backend
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Terminal 2:
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Run tests
From `backend` with its virtual environment active:
```powershell
pip install pytest
$env:PYTHONPATH='.'
pytest
```

## API
- `GET /api/health`
- `POST /api/projects/generate` with `{ "name": "Student Management", "description": "Build ...", "stack": "React + FastAPI" }`
- `GET /api/projects/{project_id}`
- `GET /api/projects/{project_id}/download`

Projects are currently held in memory and disappear when the backend restarts. Add persistent storage, authentication, isolated Docker execution, real LLM adapters, and audit logs before production use.

## Optional Ollama local model adapter
The requirements analyst can use Ollama when configured; otherwise it falls back to deterministic extraction.
```powershell
# Windows PowerShell; first install Ollama and pull a model, e.g. ollama pull qwen2.5:3b
$env:OLLAMA_BASE_URL='http://localhost:11434'
$env:OLLAMA_MODEL='qwen2.5:3b'
uvicorn app.main:app --reload --port 8000
```
For macOS/Linux, use `export OLLAMA_BASE_URL=...` and `export OLLAMA_MODEL=...` before starting the backend.
