
import re


CODE_EXTENSIONS = (
    ".py", ".js", ".jsx", ".ts", ".tsx",
    ".html", ".css"
)


def run_quality_checks(artifacts):
    errors = []
    security_errors = []

    # 1. Empty source files
    empty_files = [
        path
        for path, content in artifacts.items()
        if path.endswith(CODE_EXTENSIONS)
        and (
            not isinstance(content, str)
            or not content.strip()
        )
    ]

    for path in empty_files:
        errors.append(
            f"{path}: Source file is empty."
        )

    # 2. Unfinished implementation markers
    unfinished_pattern = re.compile(
        r"\b(TODO|FIXME|NotImplementedError)\b|lorem ipsum",
        re.IGNORECASE
    )

    unfinished_files = [
        path
        for path, content in artifacts.items()
        if path.endswith(CODE_EXTENSIONS)
        and isinstance(content, str)
        and unfinished_pattern.search(content)
    ]

    for path in unfinished_files:
        errors.append(
            f"{path}: Possible unfinished implementation marker."
        )

    # 3. Security detection patterns
    secret_pattern = re.compile(
        r"""(?im)^\s*(?:JWT_SECRET|SECRET_KEY|APP_SECRET|TOKEN_SECRET)\s*(?::\s*[^=\n]+)?\s*=\s*["']([^"']+)["']"""
    )

    weak_password_pattern = re.compile(
        r"""(?i)["'](?:password|passwd)["']\s*:\s*["'](?:password123|admin123|123456|password|admin)["']"""
    )

    weak_hash_password_pattern = re.compile(
        r"""(?i)(?:hash_password|generate_password_hash)\s*\(\s*["'](?:password123|admin123|123456|password|admin)["']"""
    )

    exposed_key_pattern = re.compile(
        r"""(?i)(?:AIza[0-9A-Za-z_-]{30,}|sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,})"""
    )

    wildcard_cors_pattern = re.compile(
        r"""(?is)allow_origins\s*=\s*\[[^\]]*["']\*["'][^\]]*\].*?allow_credentials\s*=\s*True"""
    )

    # 4. Scan generated files
    for path, content in artifacts.items():

        if not isinstance(content, str):
            continue

        if not path.endswith((
            ".py", ".js", ".jsx", ".ts", ".tsx",
            ".env", ".example"
        )):
            continue

        # Hardcoded secret detection
        for match in secret_pattern.finditer(content):
            value = match.group(1).strip()

            if value and value.lower() not in {
                "none",
                "null",
                "your-secret-here",
                "change-me",
                "change-this-secret",
                "${jwt_secret}",
                "${secret_key}",
                "${app_secret}"
            }:
                security_errors.append(
                    f"{path}: Possible hardcoded secret configuration."
                )
                break

        # Predictable password detection
        if (
            weak_password_pattern.search(content)
            or weak_hash_password_pattern.search(content)
        ):
            security_errors.append(
                f"{path}: Predictable default password detected."
            )

        # Exposed key detection
        if exposed_key_pattern.search(content):
            security_errors.append(
                f"{path}: Possible exposed API or access token."
            )

        # Unsafe CORS detection
        if wildcard_cors_pattern.search(content):
            security_errors.append(
                f"{path}: Wildcard CORS with credentials enabled."
            )

    # 5. Backend test-file detection
    backend_exists = any(
        path.startswith("backend/")
        for path in artifacts
    )

    backend_test_files = [
        path
        for path in artifacts
        if path.startswith("backend/")
        and (
            "/tests/" in path
            or path.startswith("backend/tests/")
        )
        and path.endswith((".py", ".js", ".ts", ".tsx"))
    ]

    return {
        "passed": (
            not empty_files
            and not unfinished_files
        ),
        "empty_files": empty_files,
        "unfinished_files": unfinished_files,
        "errors": errors,
        "security_passed": not security_errors,
        "security_errors": security_errors,
        "backend_exists": backend_exists,
        "backend_test_files": backend_test_files,
        "backend_tests_present": (
            bool(backend_test_files)
            if backend_exists
            else None
        )
    }
