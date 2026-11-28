from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from uuid import uuid4
from io import BytesIO
from zipfile import ZipFile, ZIP_DEFLATED
import json
from .workflow import run_workflow

app = FastAPI(title="AgentForge AI", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], allow_methods=["*"], allow_headers=["*"])
PROJECTS = {}

class GenerateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    description: str = Field(min_length=10, max_length=4000)
    stack: str = Field(default="React + FastAPI", max_length=120)

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "AgentForge AI", "mode": "local-first"}

@app.post("/api/projects/generate")
def generate(req: GenerateRequest):
    pid = str(uuid4())[:8]
    result = run_workflow(pid, req.name, req.description, req.stack)
    PROJECTS[pid] = result
    return result

@app.get("/api/projects/{pid}")
def get_project(pid: str):
    if pid not in PROJECTS:
        raise HTTPException(404, "Project not found; MVP storage is in-memory")
    return PROJECTS[pid]

@app.get("/api/projects/{pid}/download")
def download(pid: str):
    project = PROJECTS.get(pid)
    if not project:
        raise HTTPException(404, "Project not found")
    buf = BytesIO()
    with ZipFile(buf, "w", ZIP_DEFLATED) as zf:
        for path, content in project["artifacts"].items():
            zf.writestr(f'{project["slug"]}/{path}', content)
        zf.writestr(f'{project["slug"]}/AGENTFORGE_EVIDENCE.json', json.dumps(project["evidence"], indent=2))
    buf.seek(0)
    return StreamingResponse(buf, media_type="application/zip", headers={"Content-Disposition": f'attachment; filename="{project["slug"]}.zip"'})
