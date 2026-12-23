from pathlib import Path
from shutil import copytree

import pytest

from feed import read_feed
from main import ROOT


def test_inspector_keeps_invalid_records_and_first_line(tmp_path: Path) -> None:
    copytree(ROOT / "feeds", tmp_path, dirs_exist_ok=True)
    export = tmp_path / "vendor-export.xml"
    xml = export.read_text(encoding="utf-8")
    export.write_text(
        xml.replace("PENDED", "PENDNG").replace("APPROVED", "BAD"), encoding="utf-8"
    )
    result = read_feed(tmp_path)
    assert not result["valid"]
    assert result["error"] is not None
    assert result["error"]["line"] == 14
    assert "PENDNG" in result["error"]["message"]
    assert result["records"][1]["authStatus"] == "PENDNG"


@pytest.mark.parametrize("change", ["missing", "out-of-order", "malformed"])
def test_rejects_structural_errors(tmp_path: Path, change: str) -> None:
    copytree(ROOT / "feeds", tmp_path, dirs_exist_ok=True)
    export = tmp_path / "vendor-export.xml"
    lines = export.read_text(encoding="utf-8").splitlines()
    if change == "missing":
        del lines[4]
    elif change == "out-of-order":
        lines[4], lines[5] = lines[5], lines[4]
    else:
        lines[4] = "<requestingNpi>"
    export.write_text("\n".join(lines), encoding="utf-8")
    summary = read_feed(tmp_path)
    assert not summary["valid"]
    assert summary["error"] is not None
    assert summary["error"]["line"] > 0
    assert summary["error"]["message"]
