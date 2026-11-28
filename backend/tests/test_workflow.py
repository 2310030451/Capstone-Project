from app.workflow import run_workflow

def test_workflow_returns_artifacts_and_evidence():
    result=run_workflow("abc123","Demo App","Create login and student registration features","Python")
    assert result["status"] == "completed"
    assert result["evidence"]["passed"]
    assert "src/app.py" in result["artifacts"]
    assert len(result["agent_logs"]) == 5
