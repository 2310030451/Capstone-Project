# AgentForge AI
### Autonomous Multi-Agent Software Engineering Platform

AgentForge AI is an AI-powered software engineering platform designed to automate and simplify software development using specialized AI agents.

Instead of manually performing every development task, users can describe a project and use an agent-based workflow to assist with planning, code generation, quality checks, testing, and project development.

## Core Features

- AI-powered software project generation
- Multi-agent development workflow
- LLM integration
- Automated code quality checks
- Frontend testing support
- Workflow orchestration
- Generated project documentation
- Support for multiple generated applications

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

### Backend
- Python
- FastAPI
- Uvicorn
- AI/LLM integrations

### Development and Testing
- Git and GitHub
- Automated testing
- Code quality validation

## Architecture

```text
AgentForge AI
|
|-- Frontend (React + TypeScript)
|       |
|       |-- User Interface
|       |-- Project Configuration
|       |-- Agent Workflow Interaction
|
|-- Backend (FastAPI + Python)
|       |
|       |-- API Endpoints
|       |-- Agent Orchestration
|       |-- LLM Integration
|       |-- Quality Checks
|       |-- Frontend Testing
|
|-- Generated Projects
        |
        |-- Student Management System
        |-- Pet Clinic Management System
        |-- Library Management System
```

## Local Development URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| Swagger Documentation | http://localhost:8000/docs |

## Project Structure

```text
agentforge_ai/
|
|-- backend/
|-- frontend/
|-- generated/
|-- test_generated/
|-- paper/
|-- README.md
```

## Running the Project

### 1. Clone the repository

```bash
git clone https://github.com/2310030451/Capstone-Project.git
cd Capstone-Project
```

### 2. Start the backend

```bash
cd backend
python -m venv .venv
```

Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the API:

```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Generated Applications

The generated and test_generated folders contain applications created or used to test AgentForge AI.

These are sample outputs of the platform, not the main AgentForge AI application.

- Student Management System
- Pet Clinic Management System
- Library Management System

## Repository

GitHub: https://github.com/2310030451/Capstone-Project

---

Developed as an AI-powered multi-agent software engineering platform.
