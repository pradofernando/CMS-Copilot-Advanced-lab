import sqlite3
from contextlib import closing

import pytest

from cases import CaseStore
from main import ROOT


def test_seeded_histories_are_consistent_and_enforce_request_links() -> None:
    with closing(sqlite3.connect(":memory:")) as db:
        cases = CaseStore(db, ROOT / "db" / "migrations").read()
        for case in cases:
            events = case["history"]
            assert events[0]["occurredAt"] == case["submittedAt"]
            assert events[-1]["status"] == case["status"]
            if case["status"] in ("APPROVED", "DENIED"):
                assert events[-1]["occurredAt"] == case["decidedAt"]
            else:
                assert case["decidedAt"] is None

        with pytest.raises(sqlite3.IntegrityError, match="FOREIGN KEY"):
            db.execute(
                "INSERT INTO status_events (request_id, status, occurred_at) "
                "VALUES (999, 'SUBMITTED', 0)"
            )
