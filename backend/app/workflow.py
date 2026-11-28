import re
from datetime import datetime, timezone

from .agents import (
    project_manager,
    requirements_analyst,
    architect_agent,
    developer_agent,
    tester_agent,
    debugger_agent
)


def slugify(value):
    return (
        re.sub(r"[^a-zA-Z0-9-]+", "-", value.strip().lower())
        .strip("-")[:48]
        or "generated-project"
    )


def run_workflow(project_id, name, description, stack):

    tasks = project_manager()

    requirements = requirements_analyst(description)

    architecture = architect_agent(
        name, stack, requirements
    )

    artifacts = developer_agent(
        name, description, stack, requirements, architecture
    )

    # First testing round
    evidence = tester_agent(artifacts, requirements)

    repair_history = []
    debugger_report = {
        "summary": "No repair was required.",
        "attempts": [],
        "final_status": "passed" if evidence["passed"] else "needs_review"
    }

    # Allow a maximum of two automatic repair attempts
    for attempt in range(1, 3):

        if evidence["passed"]:
            break

        report = debugger_agent(evidence, artifacts)

        fixes = report.get("fixes", [])
        applied_files = []

        for fix in fixes:
            path = fix["path"]
            content = fix["content"]

            if path in artifacts and isinstance(content, str):
                artifacts[path] = content
                applied_files.append(path)

        repair_history.append({
            "attempt": attempt,
            "diagnosis": report.get("summary", ""),
            "files_changed": applied_files
        })

        if not applied_files:
            break

        # Test the corrected artifacts again
        evidence = tester_agent(artifacts, requirements)

    debugger_report = {
        "summary": (
            repair_history[-1]["diagnosis"]
            if repair_history
            else (
                "All static checks passed."
                if evidence["passed"]
                else "No automatic correction was applied."
            )
        ),
        "attempts": repair_history,
        "final_status": "passed" if evidence["passed"] else "needs_review",
        "remaining_errors": evidence.get("errors", [])
    }

    # Update task states accurately
    for task in tasks:
        if task["id"] in ["T1", "T2", "T3"]:
            task["state"] = "completed"
        elif task["id"] == "T4":
            task["state"] = "completed" if evidence["passed"] else "failed"
        elif task["id"] == "T5":
            task["state"] = "completed" if evidence["passed"] else "needs_review"

    logs = [
        {
            "agent": "Requirement Analyst",
            "status": "completed",
            "summary": f"Extracted {len(requirements)} requirement items."
        },
        {
            "agent": "Architect",
            "status": "completed",
            "summary": "Created project architecture."
        },
        {
            "agent": "Developer",
            "status": "completed",
            "summary": f"Generated {len(artifacts)} artifacts."
        },
        {
            "agent": "Tester",
            "status": "completed" if evidence["passed"] else "failed",
            "summary": (
                f'{evidence["checks_passed"]}/'
                f'{evidence["checks_total"]} static checks passed.'
            )
        },
        {
            "agent": "Debugger",
            "status": (
                "completed" if evidence["passed"] else "needs_review"
            ),
            "summary": (
                f'{len(repair_history)} automatic repair attempt(s).'
            )
        }
    ]

    return {
        "project_id": project_id,
        "name": name,
        "slug": slugify(name),
        "description": description,
        "stack": stack,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "status": (
            "static_checks_passed"
            if evidence["passed"]
            else "needs_review"
        ),
        "requirements": requirements,
        "architecture": architecture,
        "tasks": tasks,
        "agent_logs": logs,
        "artifacts": artifacts,
        "evidence": evidence,
        "debugger_report": debugger_report,
        "repair_history": repair_history,
        "research_note": (
            "Static checks have been performed. Application runtime, "
            "database connectivity, and integration behavior have not "
            "yet been verified."
        )
    }
