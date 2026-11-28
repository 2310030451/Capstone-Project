
import json
import subprocess
import tempfile
from pathlib import Path


NODE = r"C:\Program Files\nodejs\node.exe"
NPM_CLI = r"C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js"


def run_frontend_build(artifacts):
    package_files = [
        path for path in artifacts
        if path.startswith("frontend/") and path.endswith("package.json")
    ]

    if not package_files:
        return {
            "passed": True,
            "detail": "Skipped: no frontend package.json found."
        }

    package_path = package_files[0]
    frontend_root = package_path.rsplit("/", 1)[0]

    try:
        package = json.loads(artifacts[package_path])
        scripts = package.get("scripts", {})

        if "build" not in scripts:
            return {
                "passed": True,
                "detail": "Skipped: no frontend build script."
            }

        if not Path(NODE).is_file() or not Path(NPM_CLI).is_file():
            return {
                "passed": False,
                "detail": "Node.js or npm CLI file was not found."
            }

        with tempfile.TemporaryDirectory(
    prefix="agentforge_frontend_",
    dir=r"D:\agentforge_temp"
) as temp:

            project_dir = Path(temp)

            for path, content in artifacts.items():
                if not path.startswith(frontend_root + "/"):
                    continue

                relative = path[len(frontend_root) + 1:]
                relative_path = Path(relative)

                if relative_path.is_absolute() or ".." in relative_path.parts:
                    continue

                destination = project_dir / relative_path
                destination.parent.mkdir(
                    parents=True,
                    exist_ok=True
                )

                destination.write_text(
                    content,
                    encoding="utf-8"
                )

            install = subprocess.run(
                [
                    NODE,
                    NPM_CLI,
                    "install",
                    "--ignore-scripts",
                    "--no-audit",
                    "--no-fund"
                ],
                cwd=str(project_dir),
                capture_output=True,
                text=True,
                timeout=300
            )

            if install.returncode != 0:
                return {
                    "passed": False,
                    "detail": (
                        f"{frontend_root}: npm install failed.\n"
                        + install.stdout[-1000:]
                        + install.stderr[-2000:]
                    )
                }

            build = subprocess.run(
                [
                    NODE,
                    NPM_CLI,
                    "run",
                    "build"
                ],
                cwd=str(project_dir),
                capture_output=True,
                text=True,
                timeout=300
            )

            success = build.returncode == 0

            return {
                "passed": success,
                "detail": (
                    f"{frontend_root}: "
                    + (
                        "Production build successful."
                        if success
                        else "Production build failed.\n"
                        + build.stdout[-1000:]
                        + build.stderr[-2000:]
                    )
                )
            }

    except Exception as exc:
        return {
            "passed": False,
            "detail": f"{type(exc).__name__}: {exc}"
        }
