from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from kit import inspect_kit


def test_fixed_list_and_read_only_route(client: TestClient) -> None:
    items = client.get("/api/lab/kit").json()
    assert len(items) == 7
    paths = {item["path"] for item in items}
    assert ".github/instructions/python.instructions.md" in paths
    assert ".github/instructions/java.instructions.md" not in paths
    assert client.get("/api/lab/kit?path=README.md").json() == items
    assert client.post("/api/lab/kit").status_code == 405


def test_invalid_utf8_only_marks_the_affected_item_incomplete(
    client: TestClient, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr("main.ROOT", tmp_path)
    github = tmp_path / ".github"
    (github / "agents").mkdir(parents=True)
    (github / "copilot-instructions.md").write_bytes(b"\xff")
    (github / "agents/test-writer.agent.md").write_text(
        "Write tests.", encoding="utf-8"
    )

    response = client.get("/api/lab/kit")
    assert response.status_code == 200
    items = response.json()
    assert len(items) == 7
    assert {item["path"]: item["valid"] for item in items if item["present"]} == {
        ".github/copilot-instructions.md": False,
        ".github/agents/test-writer.agent.md": True,
    }


def test_ignores_utf8_bom_before_frontmatter(tmp_path: Path) -> None:
    reviewer = tmp_path / ".github/agents/cms-reviewer.agent.md"
    reviewer.parent.mkdir(parents=True)
    reviewer.write_text("---\ntools: [read, search]\n---", encoding="utf-8-sig")

    assert any(item["valid"] for item in inspect_kit(tmp_path))


def test_validates_headers_and_actual_pipeline_commands(tmp_path: Path) -> None:
    github = tmp_path / ".github"
    scoped = github / "instructions" / "python.instructions.md"
    agent = github / "agents" / "cms-reviewer.agent.md"
    skill = github / "skills" / "add-endpoint" / "SKILL.md"
    workflow = github / "workflows" / "ci.yml"
    for file in (scoped, agent, skill, workflow):
        file.parent.mkdir(parents=True)
    scoped.write_text("applyTo: api-python/**/*.py", encoding="utf-8")
    agent.write_text("---\ntools: [read, search, edit]\n---", encoding="utf-8")
    skill.write_text("---\nname: [bad header\n---", encoding="utf-8")
    workflow.write_text(
        "jobs:\n  ci:\n    steps:\n      - run: npm run build\n# test lint xmllint",
        encoding="utf-8",
    )
    items = inspect_kit(tmp_path)
    assert sum(item["present"] for item in items) == 4
    assert not any(item["valid"] for item in items)

    (tmp_path / "api-python").mkdir()
    (tmp_path / "api-python" / "main.py").touch()
    scoped.write_text("---\napplyTo: 'api-python/**/*.py'\n---", encoding="utf-8")
    agent.write_text("---\ntools: ['read', 'search']\n---", encoding="utf-8")
    skill.write_text(
        "---\nname: add-endpoint\ndescription: Add a route\n---", encoding="utf-8"
    )
    workflow.write_text(
        """jobs:
  ci:
    steps:
      - run: npm test && npm run lint
      - run: xmllint --noout --schema feeds/schema/vendor-export.xsd feeds/vendor-export.xml
""",
        encoding="utf-8",
    )
    assert sum(item["valid"] for item in inspect_kit(tmp_path)) == 4


def test_scopes_match_real_files_at_any_depth_and_skip_generated_folders(
    tmp_path: Path,
) -> None:
    rules = tmp_path / ".github" / "instructions"
    rules.mkdir(parents=True)
    (rules / "python.instructions.md").write_text(
        "---\napplyTo: 'api-python/**/*.py'\n---", encoding="utf-8"
    )
    (rules / "typescript.instructions.md").write_text(
        "---\napplyTo: 'web/src/**/*.ts, web/src/**/*.tsx'\n---", encoding="utf-8"
    )
    for skip in (".git", "node_modules", ".venv", "target", "dist"):
        ignored = tmp_path / "api-python" / skip
        ignored.mkdir(parents=True)
        (ignored / "only_here.py").touch()
    (tmp_path / "web/src/NotAFile.ts").mkdir(parents=True)
    items = inspect_kit(tmp_path)
    assert sum(item["present"] for item in items) == 2
    assert not any(item["valid"] for item in items)

    (tmp_path / "api-python/main.py").touch()
    (tmp_path / "web/src/views").mkdir()
    (tmp_path / "web/src/views/Home.tsx").touch()
    assert sum(item["valid"] for item in inspect_kit(tmp_path)) == 2


def test_reviewer_requires_read_and_search_and_only_allows_handoff(
    tmp_path: Path,
) -> None:
    file = tmp_path / ".github/agents/cms-reviewer.agent.md"
    file.parent.mkdir(parents=True)
    for tools in (
        "search, read",
        "[read, request_agent_handoff, search]",
        "'read, search, request_agent_handoff'",
    ):
        file.write_text(f"---\ntools: {tools}\n---", encoding="utf-8")
        assert any(item["valid"] for item in inspect_kit(tmp_path)), tools
    for tools in (
        "[search]",
        "read, request_agent_handoff",
        "read, search, execute",
        "[read, search, null]",
    ):
        file.write_text(f"---\ntools: {tools}\n---", encoding="utf-8")
        assert not any(item["valid"] for item in inspect_kit(tmp_path)), tools


@pytest.mark.parametrize(
    "lint",
    [
        "npm --prefix web run lint",
        "./mvnw -B checkstyle:check",
        "ruff check api-python",
    ],
)
def test_prefixed_tests_and_continued_commands_with_each_linter(
    tmp_path: Path, lint: str
) -> None:
    file = tmp_path / ".github/workflows/ci.yml"
    file.parent.mkdir(parents=True)
    script = """jobs:
  ci:
    steps:
      - run: |
          npm --prefix web \\
            test
          {}
          xmllint --noout \\
            --schema feeds/schema/vendor-export.xsd feeds/vendor-export.xml
"""
    file.write_text(script.format("echo " + lint), encoding="utf-8")
    assert not any(item["valid"] for item in inspect_kit(tmp_path))
    file.write_text(script.format(lint), encoding="utf-8")
    assert any(item["valid"] for item in inspect_kit(tmp_path))
