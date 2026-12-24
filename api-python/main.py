import sqlite3
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager, closing
from pathlib import Path

from fastapi import FastAPI, Request, Response
from fastapi.responses import JSONResponse

from cases import CaseStore, NotFound, PriorAuthRequest, StatusEvent, WithdrawalConflict
from feed import FeedSummary, read_feed
from kit import KitItem, inspect_kit

ROOT = Path(__file__).resolve().parents[1]


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    with closing(sqlite3.connect(":memory:")) as db:
        app.state.cases = CaseStore(db, ROOT / "db" / "migrations")
        yield


app = FastAPI(title="Prior Authorization Tracker", lifespan=lifespan)


@app.exception_handler(NotFound)
async def not_found(request: Request, error: NotFound) -> JSONResponse:
    return JSONResponse({"code": "NOT_FOUND", "message": str(error)}, status_code=404)


@app.exception_handler(WithdrawalConflict)
async def conflict(request: Request, error: WithdrawalConflict) -> JSONResponse:
    return JSONResponse({"code": "CONFLICT", "message": str(error)}, status_code=409)


@app.get("/api/prior-auths", response_model=None)
async def list_requests() -> list[PriorAuthRequest]:
    return app.state.cases.read()


@app.get("/api/prior-auths/{id}", response_model=None)
@app.get("/pa/{id}", response_model=None)
async def get_request(id: int) -> PriorAuthRequest:
    return app.state.cases.get(id)


@app.get("/api/prior-auths/{id}/history", response_model=None)
async def history(id: int) -> list[StatusEvent]:
    return app.state.cases.get(id)["history"]


@app.post("/api/prior-auths/{id}/withdraw", response_model=None)
async def withdraw(id: int) -> PriorAuthRequest:
    return app.state.cases.withdraw(id)


@app.get("/priorAuth/{id}", response_class=Response, response_model=None)
async def lookup(id: int) -> Response | None:
    store: CaseStore = app.state.cases
    cases = store.read(id)
    if not cases:
        return None
    row = store.db.execute(
        "SELECT member_name FROM prior_auth_requests WHERE id = ?", (id,)
    ).fetchone()
    print(f"Loaded member: {row['member_name']}")
    return JSONResponse(cases[0])


@app.get("/prior-auth/{id}", response_model=None)
async def detail(id: int) -> PriorAuthRequest:
    cases = app.state.cases.read(id)
    if not cases:
        raise RuntimeError("Request not found")
    return cases[0]


@app.get("/api/lab/info")
async def info() -> dict[str, str]:
    return {"track": "python"}


@app.get("/api/lab/kit", response_model=None)
def kit() -> list[KitItem]:
    return inspect_kit(ROOT)


@app.get("/api/feed/summary", response_model=None)
def feed() -> FeedSummary:
    return read_feed(ROOT / "feeds")
