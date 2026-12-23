from pathlib import Path

from fastapi.testclient import TestClient

from kit import inspect_kit


def test_fixed_list_and_read_only_route(client: TestClient) -> None:
    items = client.get("/api/lab/kit").json()
    assert len(items) == 7
    assert client.get("/api/lab/kit?path=README.md").json() == items
    assert client.post("/api/lab/kit").status_code == 405


def test_validates_headers_and_actual_pipeline_commands(tmp_path: Path) -> None:
    github = tmp_path / ".github"
    scoped = github / "instructions" / "java.instructions.md"
    agent = github / "agents" / "cms-reviewer.agent.md"
    skill = github / "skills" / "add-endpoint" / "SKILL.md"
    workflow = github / "workflows" / "ci.yml"
    for file in (scoped, agent, skill, workflow):
        file.parent.mkdir(parents=True)
    scoped.write_text("applyTo: api/**/*.java", encoding="utf-8")
    agent.write_text("---\ntools: [read, search, edit]\n---", encoding="utf-8")
    skill.write_text("---\nname: [bad header\n---", encoding="utf-8")
    workflow.write_text(
        "jobs:\n  ci:\n    steps:\n      - run: npm run build\n# test lint xmllint",
        encoding="utf-8",
    )
    items = inspect_kit(tmp_path)
    assert sum(item["present"] for item in items) == 4
    assert not any(item["valid"] for item in items)

    scoped.write_text("---\napplyTo: 'api/**/*.java'\n---", encoding="utf-8")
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
