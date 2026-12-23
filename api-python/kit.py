import os
import re
from collections.abc import Callable
from pathlib import Path
from typing import TypedDict

import yaml

SKIP = {".git", "node_modules", ".venv", "target", "dist"}
REVIEW_TOOLS = {"read", "search", "request_agent_handoff"}


class KitItem(TypedDict):
    path: str
    present: bool
    valid: bool


def header(text: str) -> dict[str, object]:
    match = re.match(r"^---[ \t]*\n(.*?)\n---[ \t]*(?:\n|$)", text, re.DOTALL)
    fields = yaml.safe_load(match[1]) if match else None
    return fields if isinstance(fields, dict) else {}


def nonempty(value: object) -> bool:
    return isinstance(value, str) and bool(value.strip())


def repository_files(root: Path) -> list[str]:
    files = []
    for folder, dirs, names in os.walk(root):
        dirs[:] = [name for name in dirs if name not in SKIP]
        for name in names:
            path = Path(folder) / name
            if name not in SKIP and not path.is_symlink() and path.is_file():
                files.append(path.relative_to(root).as_posix())
    return files


def scoped(text: str, files: list[str]) -> bool:
    value = header(text).get("applyTo")
    if not isinstance(value, str):
        return False
    for part in value.split(","):
        pattern = part.strip().replace("\\", "/").removeprefix("./")
        if not pattern or "{" in pattern:
            continue
        # Match names, not user-supplied filesystem paths. **/ may span zero folders.
        regex = (
            re.escape(pattern)
            .replace(r"\*\*/", "(?:[^/]+/)*")
            .replace(r"\*\*", ".*")
            .replace(r"\*", "[^/]*")
            .replace(r"\?", "[^/]")
        )
        if any(re.fullmatch(regex, name) for name in files):
            return True
    return False


def skill(text: str) -> bool:
    fields = header(text)
    return fields.get("name") == "add-endpoint" and nonempty(fields.get("description"))


def reviewer(text: str) -> bool:
    tools = header(text).get("tools")
    if isinstance(tools, str):
        tools = [tool.strip() for tool in tools.split(",")]
    return (
        isinstance(tools, list)
        and "read" in tools
        and "search" in tools
        and all(isinstance(tool, str) and tool in REVIEW_TOOLS for tool in tools)
    )


def workflow(text: str) -> bool:
    document = yaml.safe_load(text)
    jobs = document.get("jobs") if isinstance(document, dict) else None
    if not isinstance(jobs, dict):
        return False
    test = lint = schema = False
    for job in jobs.values():
        steps = job.get("steps") if isinstance(job, dict) else None
        if not isinstance(steps, list):
            continue
        for step in steps:
            script = step.get("run") if isinstance(step, dict) else None
            if not isinstance(script, str):
                continue
            joined = re.sub(r"\\[ \t]*\r?\n", " ", script)
            joined = re.sub(r"(?m)(?:^|[ \t])#.*$", "", joined)
            for command in re.split(r"\n|&&|;", joined):
                line = " ".join(command.split())
                line = re.sub(r"^npm --prefix(?:=| )\S+ ", "npm ", line)
                line = re.sub(r"^python3? -m ", "", line)
                maven = bool(re.match(r"(?:\.[/\\])?mvnw?(?:\.cmd)? ", line))
                words = line.split()
                test |= bool(
                    re.match(r"(?:npm (?:run )?test|pytest)(?: |$)", line)
                ) or (maven and "test" in words)
                lint |= bool(
                    re.match(
                        r"(?:npm run lint|ruff check|checkstyle:check)(?: |$)", line
                    )
                ) or (maven and "checkstyle:check" in words)
                schema |= bool(re.match(r"xmllint\b.*--schema\s+.*\.xsd\b", line))
    return test and lint and schema


def inspect_kit(repository: Path) -> list[KitItem]:
    root = repository.resolve()
    files = repository_files(root)
    checks: dict[str, Callable[[str], bool]] = {
        ".github/copilot-instructions.md": nonempty,
        ".github/instructions/python.instructions.md": lambda text: scoped(text, files),
        ".github/instructions/typescript.instructions.md": lambda text: scoped(
            text, files
        ),
        ".github/skills/add-endpoint/SKILL.md": skill,
        ".github/agents/cms-reviewer.agent.md": reviewer,
        ".github/agents/test-writer.agent.md": nonempty,
        ".github/workflows/ci.yml": workflow,
    }
    result: list[KitItem] = []
    for name, check in checks.items():
        file = root / name
        present = file.is_file() and file.resolve() == file
        try:
            valid = present and check(file.read_text(encoding="utf-8-sig").strip())
        except (UnicodeDecodeError, yaml.YAMLError):
            valid = False
        result.append({"path": name, "present": present, "valid": valid})
    return result
