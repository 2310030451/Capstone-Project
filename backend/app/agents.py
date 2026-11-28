
import json
import re
from pathlib import PurePosixPath

from .llm import generate_json
from .frontend_tester import run_frontend_build
from .quality_checks import run_quality_checks


def project_manager():
    return [
        {
            "id": "T1",
            "task": "Analyze project requirements",
            "agent": "Requirement Analyst",
            "depends_on": [],
            "state": "pending"
        },
        {
            "id": "T2",
            "task": "Design project architecture",
            "agent": "Architect",
            "depends_on": ["T1"],
            "state": "pending"
        },
        {
            "id": "T3",
            "task": "Generate application source code",
            "agent": "Developer",
            "depends_on": ["T2"],
            "state": "pending"
        },
        {
            "id": "T4",
            "task": "Verify generated project",
            "agent": "Tester",
            "depends_on": ["T3"],
            "state": "pending"
        },
        {
            "id": "T5",
            "task": "Review test evidence",
            "agent": "Debugger",
            "depends_on": ["T4"],
            "state": "pending"
        }
    ]


def requirements_analyst(description):
    prompt = f"""
You are a senior software requirements analyst.

Analyze this software project request:
{description}

Extract clear, specific and testable requirements.
Include functional requirements and important validation or security
requirements when relevant. Do not invent unrelated features.

Return ONLY this JSON object:
{{
  "requirements": [
    {{
      "text": "A clear testable requirement",
      "priority": "high"
    }}
  ]
}}

Return between 5 and 15 useful requirements.
Priority must be high, medium, or low.
"""

    result = generate_json(prompt)

    items = (
        result.get("requirements", [])
        if isinstance(result, dict)
        else result
    )

    if not isinstance(items, list) or not items:
        raise RuntimeError(
            "Requirement Analyst returned no valid requirements."
        )

    requirements = []

    for item in items[:15]:
        if isinstance(item, str):
            text = item.strip()
            priority = "medium"

        elif isinstance(item, dict):
            text = str(item.get("text", "")).strip()
            priority = str(
                item.get("priority", "medium")
            ).lower()

        else:
            continue

        if text:
            if priority not in ("high", "medium", "low"):
                priority = "medium"

            requirements.append({
                "id": f"R{len(requirements) + 1}",
                "text": text[:500],
                "priority": priority
            })

    if not requirements:
        raise RuntimeError(
            "Requirement Analyst returned empty requirement items."
        )

    return requirements


def architect_agent(name, stack, requirements):
    prompt = f"""
You are a senior software architect.

Design the architecture for this project.

Project name: {name}
Requested technology stack: {stack}

Requirements:
{json.dumps(requirements, indent=2)}

Design an architecture that fits THIS project.
Do not assume it is a student management application.
Do not add unrelated components.

Return ONLY valid JSON in this structure:
{{
  "style": "Architecture style",
  "stack": "Chosen technology stack",
  "components": [
    {{
      "name": "Component name",
      "responsibility": "What it does"
    }}
  ],
  "data_flow": [
    "Step one",
    "Step two"
  ],
  "database_design": [
    {{
      "collection_or_table": "Name",
      "purpose": "Purpose"
    }}
  ],
  "requirement_count": {len(requirements)}
}}

Include frontend, backend, database and testing components when appropriate.
Make the architecture practical and consistent with the requested stack.
"""

    result = generate_json(prompt)

    if (
        not isinstance(result, dict)
        or not result.get("components")
    ):
        raise RuntimeError(
            "Architect returned an invalid architecture."
        )

    result["requirement_count"] = len(requirements)
    result["stack"] = result.get("stack", stack)

    return result


def developer_agent(
    name,
    description,
    stack,
    requirements,
    architecture
):
    prompt = f"""
You are an expert full-stack software engineer working for AgentForge AI.

Generate a working application based on the project specification.

PROJECT NAME:
{name}

PROJECT DESCRIPTION:
{description}

REQUESTED TECHNOLOGY STACK:
{stack}

REQUIREMENTS:
{json.dumps(requirements, indent=2)}

APPROVED ARCHITECTURE:
{json.dumps(architecture, indent=2)}

IMPORTANT RULES:
1. Build the requested application, not a student management template.
2. Implement the actual business domain and requested features.
3. Generate real source code, not pseudocode or explanations.
4. Use consistent frontend and backend API routes.
5. Include input validation and useful error handling.
6. Include setup instructions and dependency files.
7. Do not include API keys, passwords or real secrets.
8. Use environment variables for configuration.
9. Keep the project organized into sensible folders.
10. Do not claim a feature is implemented unless its source code exists.
11. Analyze the project domain before generating code.
12. Identify the main entities, user roles and business workflows.
13. Implement every high-priority requirement in actual source code.
14. Create appropriate database models, schemas and relationships.
15. Implement backend API endpoints for the requested workflows.
16. Connect frontend pages and forms to the actual backend APIs.
17. Create reusable frontend components and organized pages.
18. Include loading states, error messages and form validation.
19. Use environment variables and provide a .env.example file.
20. Include meaningful tests for important business logic and APIs.
21. Ensure imports, filenames, API paths and data structures are consistent.
22. Do not use fake buttons, placeholder APIs or hardcoded sample data
    as substitutes for requested functionality.
23. If a feature cannot be implemented, document it honestly.
24. Adapt the application structure to the requested project domain.
    Do not force unrelated modules or features into the application.

Generate a practical first version of the complete application.
Prefer a React frontend and FastAPI backend if the requested stack
is compatible with them. Respect a different requested stack when possible.

Return ONLY a JSON object with this exact outer structure:
{{
  "artifacts": {{
    "README.md": "Complete README source code",
    "frontend/package.json": "Complete package JSON source",
    "frontend/index.html": "Complete HTML source",
    "frontend/src/main.jsx": "Complete React entry source",
    "frontend/src/App.jsx": "Complete application source",
    "backend/requirements.txt": "Python dependencies",
    "backend/app/main.py": "Complete backend source"
  }}
}}

You may add other useful files, including CSS, database modules,
tests, configuration and documentation.

Every artifact value must be a complete file's text content.
Use JSON escaping for newlines and quotation marks.
Do not wrap the JSON in Markdown fences.
"""

    result = generate_json(prompt)

    if not isinstance(result, dict):
        raise RuntimeError(
            "Developer did not return a JSON object."
        )

    generated = result.get("artifacts")

    if not isinstance(generated, dict) or not generated:
        raise RuntimeError(
            "Developer returned no project artifacts."
        )

    artifacts = {}

    for raw_path, content in generated.items():
        if (
            not isinstance(raw_path, str)
            or not isinstance(content, str)
        ):
            continue

        path = raw_path.replace("\\", "/").strip()
        parsed = PurePosixPath(path)

        if (
            not path
            or parsed.is_absolute()
            or ".." in parsed.parts
            or ":" in path
            or not content.strip()
        ):
            continue

        artifacts[path] = content

    if not artifacts:
        raise RuntimeError(
            "Developer returned no usable source files."
        )

    artifacts["docs/requirements.json"] = json.dumps(
        requirements,
        indent=2
    )

    artifacts["docs/architecture.json"] = json.dumps(
        architecture,
        indent=2
    )

    artifacts["docs/PROJECT_INFO.json"] = json.dumps(
        {
            "name": name,
            "description": description,
            "stack": stack,
            "generator": "AgentForge AI"
        },
        indent=2
    )

    return artifacts


def tester_agent(artifacts, requirements):
    import ast

    checks = []
    errors = []

    def add_check(label, passed, detail=None):
        item = {
            "check": label,
            "passed": bool(passed)
        }

        if detail:
            item["detail"] = detail

        checks.append(item)

    # 1. Basic project structure

    add_check(
        "At least one generated artifact",
        bool(artifacts)
    )

    add_check(
        "README documentation exists",
        bool(artifacts.get("README.md", "").strip())
    )

    add_check(
        "Requirements documentation exists",
        "docs/requirements.json" in artifacts
    )

    add_check(
        "Architecture documentation exists",
        "docs/architecture.json" in artifacts
    )

    add_check(
        "Project metadata exists",
        "docs/PROJECT_INFO.json" in artifacts
    )

    add_check(
        "Requirements were extracted",
        isinstance(requirements, list)
        and len(requirements) > 0
    )

    source_files = [
        path
        for path, content in artifacts.items()
        if path.endswith(
            (".py", ".js", ".jsx", ".ts", ".tsx")
        )
        and isinstance(content, str)
        and content.strip()
    ]

    add_check(
        "Application source files exist",
        bool(source_files)
    )

    frontend_files = [
        path
        for path in artifacts
        if path.startswith("frontend/")
    ]

    backend_files = [
        path
        for path in artifacts
        if path.startswith("backend/")
    ]

    add_check(
        "Frontend files exist",
        bool(frontend_files)
    )

    add_check(
        "Backend files exist",
        bool(backend_files)
    )

    # 2. Validate Python source syntax

    python_files = [
        (path, content)
        for path, content in artifacts.items()
        if path.endswith(".py")
    ]

    python_errors = []

    for path, content in python_files:
        try:
            ast.parse(content, filename=path)

        except SyntaxError as exc:
            message = (
                f"{path}, line {exc.lineno}: {exc.msg}"
            )

            python_errors.append(message)
            errors.append(message)

    add_check(
        "Python source syntax",
        bool(python_files) and not python_errors,
        "; ".join(python_errors)
        if python_errors
        else f"Validated {len(python_files)} Python file(s)."
    )

    # 3. Validate JSON files

    json_files = [
        (path, content)
        for path, content in artifacts.items()
        if path.endswith(".json")
    ]

    json_errors = []

    for path, content in json_files:
        try:
            json.loads(content)

        except (json.JSONDecodeError, TypeError) as exc:
            message = f"{path}: {exc}"

            json_errors.append(message)
            errors.append(message)

    add_check(
        "JSON file validity",
        bool(json_files) and not json_errors,
        "; ".join(json_errors)
        if json_errors
        else f"Validated {len(json_files)} JSON file(s)."
    )

    # 4. Validate package.json files

    package_files = [
        (path, content)
        for path, content in artifacts.items()
        if path.endswith("package.json")
    ]

    package_errors = []

    for path, content in package_files:
        try:
            package = json.loads(content)

            if not isinstance(package, dict):
                raise ValueError(
                    "package.json must contain a JSON object"
                )

            if (
                "dependencies" in package
                and not isinstance(package["dependencies"], dict)
            ):
                raise ValueError(
                    "dependencies must be an object"
                )

            if (
                "scripts" in package
                and not isinstance(package["scripts"], dict)
            ):
                raise ValueError(
                    "scripts must be an object"
                )

        except (
            json.JSONDecodeError,
            TypeError,
            ValueError
        ) as exc:
            message = f"{path}: {exc}"

            package_errors.append(message)
            errors.append(message)

    add_check(
        "Frontend package configuration",
        not package_errors,
        "; ".join(package_errors)
        if package_errors
        else f"Validated {len(package_files)} package.json file(s)."
    )

    # 5. Run source quality checks

    quality_result = run_quality_checks(artifacts)

    quality_errors = quality_result.get("errors", [])

    add_check(
        "Source code quality",
        quality_result.get("passed", False),
        "; ".join(quality_errors)
        if quality_errors
        else (
            "No empty source files or common "
            "unfinished-code markers detected."
        )
    )

    errors.extend(quality_errors)

    # 6. Static security checks

    security_errors = quality_result.get(
        "security_errors", []
    )

    add_check(
        "Static security scan",
        quality_result.get("security_passed", True),
        "; ".join(security_errors)
        if security_errors
        else (
            "No known hardcoded secrets, predictable passwords, "
            "exposed keys, or unsafe CORS pattern detected."
        )
    )

    errors.extend(security_errors)

    # 7. Backend test-file presence

    if quality_result.get("backend_exists"):
        backend_tests_present = quality_result.get(
            "backend_tests_present",
            False
        )

        add_check(
            "Backend test files exist",
            backend_tests_present,
            (
                "Backend test files detected."
                if backend_tests_present
                else "No backend test files detected."
            )
        )

    # 8. Frontend production build test

    frontend_result = run_frontend_build(artifacts)

    add_check(
        "Frontend production build",
        frontend_result["passed"],
        frontend_result["detail"]
    )

    if not frontend_result["passed"]:
        errors.append(
            "Frontend production build: "
            + frontend_result["detail"]
        )

    # 9. Calculate final results

    passed = sum(
        1 for check in checks
        if check["passed"]
    )

    return {
        "checks": checks,
        "checks_passed": passed,
        "checks_total": len(checks),
        "passed": passed == len(checks),
        "errors": errors,
        "coverage_note": (
            "Structural checks, Python AST syntax, JSON validity, "
            "source quality, static security scanning, backend test-file "
            "presence, and frontend production build checks completed. "
            "Backend runtime, actual API tests, database connectivity, "
            "authorization behavior, and end-to-end integration remain "
            "unverified."
        )
    }


def debugger_agent(evidence, artifacts):
    """
    Analyze failed tests and ask Gemini to repair affected files.
    Returns proposed fixes without modifying the original artifacts.
    """

    failures = [
        check
        for check in evidence.get("checks", [])
        if not check.get("passed", False)
    ]

    if not failures:
        return {
            "summary": "No static test failures detected.",
            "fixes": []
        }

    failed_files = {}

    for path, content in artifacts.items():
        if any(
            path in str(check.get("detail", ""))
            for check in failures
        ):
            failed_files[path] = content

    if not failed_files:
        failed_files = {
            path: content
            for path, content in artifacts.items()
            if path.endswith(".py")
        }

    prompt = f"""
You are AgentForge AI's senior debugging engineer.

Analyze these failed test results:

{json.dumps(failures, indent=2)}

The affected source files are:

{json.dumps(failed_files, indent=2)}

Fix the actual errors.

Rules:
1. Return complete corrected file contents, not partial snippets.
2. Preserve existing functionality.
3. Do not invent unrelated features.
4. Do not modify files that do not need correction.
5. Explain each correction.
6. Return valid JSON in exactly this structure:

{{
  "summary": "Short explanation of the diagnosis",
  "fixes": [
    {{
      "path": "backend/app/main.py",
      "content": "Complete corrected source code",
      "reason": "Explanation of the correction"
    }}
  ]
}}

If no safe correction is possible, return an empty fixes list.
"""

    result = generate_json(prompt)

    if not isinstance(result, dict):
        raise RuntimeError(
            "Debugger returned an invalid response."
        )

    fixes = result.get("fixes", [])

    if not isinstance(fixes, list):
        raise RuntimeError(
            "Debugger returned an invalid fixes list."
        )

    validated_fixes = []

    for fix in fixes:
        if not isinstance(fix, dict):
            continue

        path = fix.get("path")
        content = fix.get("content")

        if (
            not isinstance(path, str)
            or not isinstance(content, str)
        ):
            continue

        normalized = path.replace("\\", "/")

        if (
            normalized not in artifacts
            or normalized.startswith("/")
            or ".." in normalized.split("/")
            or ":" in normalized
        ):
            continue

        validated_fixes.append({
            "path": normalized,
            "content": content,
            "reason": str(
                fix.get(
                    "reason",
                    "Correction proposed by Gemini"
                )
            )
        })

    return {
        "summary": str(
            result.get(
                "summary",
                "Debugging analysis completed."
            )
        ),
        "fixes": validated_fixes
    }
