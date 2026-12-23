import logging
import sqlite3
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import TypedDict

log = logging.getLogger(__name__)


class NotFound(Exception):
    pass


class WithdrawalConflict(Exception):
    pass


class StatusEvent(TypedDict):
    status: str
    occurredAt: str


class PriorAuthRequest(TypedDict):
    id: int
    memberId: str
    requestingNpi: str
    serviceCode: str
    serviceDescription: str
    priority: str
    status: str
    submittedAt: str
    decidedAt: str | None
    history: list[StatusEvent]
    targetHours: int


class CaseStore:
    def __init__(self, db: sqlite3.Connection, migrations: Path):
        self.db = db
        self.origin = datetime.now(UTC).replace(minute=0, second=0, microsecond=0)
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys = ON")
        files = sorted(
            migrations.glob("V*__*.sql"), key=lambda p: int(p.name.split("__")[0][1:])
        )
        for migration in files:
            db.executescript(migration.read_text(encoding="utf-8"))

    def timestamp(self, seconds: int) -> str:
        instant = self.origin + timedelta(seconds=seconds)
        return instant.isoformat().replace("+00:00", "Z")

    def read(self, request_id: int | None = None) -> list[PriorAuthRequest]:
        sql = """
            SELECT r.*, e.status AS event_status, e.occurred_at
            FROM prior_auth_requests r LEFT JOIN status_events e ON e.request_id = r.id
        """
        params = () if request_id is None else (request_id,)
        if request_id is not None:
            sql += " WHERE r.id = ?"
        cases: list[PriorAuthRequest] = []
        for row in self.db.execute(sql + " ORDER BY r.id, e.occurred_at", params):
            if not cases or cases[-1]["id"] != row["id"]:
                decided = row["decided_at"]
                cases.append(
                    {
                        "id": row["id"],
                        "memberId": row["member_id"],
                        "requestingNpi": row["requesting_npi"],
                        "serviceCode": row["service_code"],
                        "serviceDescription": row["service_description"],
                        "priority": row["priority"],
                        "status": row["status"],
                        "submittedAt": self.timestamp(row["submitted_at"]),
                        "decidedAt": None
                        if decided is None
                        else self.timestamp(decided),
                        "history": [],
                        "targetHours": 72 if row["priority"] == "EXPEDITED" else 7 * 24,
                    }
                )
            if row["event_status"] is not None:
                cases[-1]["history"].append(
                    {
                        "status": row["event_status"],
                        "occurredAt": self.timestamp(row["occurred_at"]),
                    }
                )
        log.info("Loaded %d requests", len(cases))
        return cases

    def get(self, request_id: int) -> PriorAuthRequest:
        cases = self.read(request_id)
        if not cases:
            raise NotFound(f"Request {request_id} not found")
        return cases[0]

    def withdraw(self, request_id: int) -> PriorAuthRequest:
        with self.db:
            updated = self.db.execute(
                """UPDATE prior_auth_requests SET status = 'WITHDRAWN'
                   WHERE id = ? AND status IN ('SUBMITTED', 'IN_REVIEW', 'PENDED')""",
                (request_id,),
            )
            if not updated.rowcount:
                self.get(request_id)
                raise WithdrawalConflict(f"Request {request_id} cannot be withdrawn")
            seconds = int((datetime.now(UTC) - self.origin).total_seconds())
            self.db.execute(
                """INSERT INTO status_events (request_id, status, occurred_at)
                   VALUES (?, 'WITHDRAWN', ?)""",
                (request_id, seconds),
            )
            request = self.get(request_id)
        log.info("Withdrew a prior authorization request")
        return request
