import re
from collections.abc import Callable
from pathlib import Path
from typing import TypedDict

import yaml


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


def scoped(text: str) -> bool:
    return nonempty(header(text).get("applyTo"))


def skill(text: str) -> bool:
    fields = header(text)
    return fields.get("name") == "add-endpoint" and nonempty(fields.get("description"))


def reviewer(text: str) -> bool:
    return header(text).get("tools") in (["read", "search"], ["search", "read"])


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
            for command in re.split(r"\n|&&", script):
                line = command.strip()
                test |= bool(
                    re.match(
                        r"(?:(?:\./)?mvnw?\b.*\btest|npm (?:run )?test|(?:python3? -m )?pytest)\b",
                        line,
                    )
                )
                lint |= bool(re.match(r"npm run lint\b", line))
                schema |= bool(re.match(r"xmllint\b.*--schema\s+.*\.xsd\b", line))
    return test and lint and schema


CHECKS: dict[str, Callable[[str], bool]] = {
    ".github/copilot-instructions.md": nonempty,
    ".github/instructions/java.instructions.md": scoped,
    ".github/instructions/typescript.instructions.md": scoped,
    ".github/skills/add-endpoint/SKILL.md": skill,
    ".github/agents/cms-reviewer.agent.md": reviewer,
    ".github/agents/test-writer.agent.md": nonempty,
    ".github/workflows/ci.yml": workflow,
}


def inspect_kit(repository: Path) -> list[KitItem]:
    root = repository.resolve()
    result: list[KitItem] = []
    for name, check in CHECKS.items():
        file = root / name
        present = file.is_file() and file.resolve() == file
        try:
            valid = present and check(file.read_text(encoding="utf-8").strip())
        except yaml.YAMLError:
            valid = False
        result.append({"path": name, "present": present, "valid": valid})
    return result
