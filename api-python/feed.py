from pathlib import Path
from typing import TypedDict

from loguru import logger
from lxml import etree


class FeedError(TypedDict):
    line: int
    message: str


class FeedSummary(TypedDict):
    xml: str
    records: list[dict[str, str]]
    valid: bool
    error: FeedError | None


def read_feed(directory: Path) -> FeedSummary:
    logger.info("Reading vendor export")
    parser = etree.XMLParser(resolve_entities=False, load_dtd=False, no_network=True)
    schema = etree.XMLSchema(
        etree.parse(str(directory / "schema" / "vendor-export.xsd"), parser)
    )
    xml = (directory / "vendor-export.xml").read_text(encoding="utf-8")
    records: list[dict[str, str]] = []
    error: FeedError | None = None
    try:
        root = etree.fromstring(xml.encode("utf-8"), parser)
    except etree.XMLSyntaxError as exc:
        error = {"line": exc.position[0], "message": exc.msg}
    else:
        if root.getroottree().docinfo.doctype:
            error = {"line": 1, "message": "Document types are not allowed."}
        else:
            if not schema.validate(root):
                first = schema.error_log[0]
                error = {"line": first.line, "message": first.message}
            for entry in root.findall("authorization"):
                records.append(
                    {
                        field.tag: field.text or ""
                        for field in entry
                        if isinstance(field.tag, str)
                    }
                )
    return {"xml": xml, "records": records, "valid": error is None, "error": error}
