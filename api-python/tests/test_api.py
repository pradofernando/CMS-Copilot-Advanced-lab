from fastapi.testclient import TestClient


def test_requests_and_history(client: TestClient) -> None:
    cases = client.get("/api/prior-auths").json()
    assert len(cases) == 30
    assert cases[0]["targetHours"] == 72
    assert cases[1]["targetHours"] == 168
    case = client.get("/api/prior-auths/3").json()
    assert case == cases[2]
    assert "memberName" not in case
    assert case["decidedAt"] is None
    events = client.get("/api/prior-auths/3/history").json()
    assert events == case["history"]
    assert [event["status"] for event in events] == ["SUBMITTED", "IN_REVIEW", "PENDED"]


def test_legacy_behavior(client: TestClient) -> None:
    case = client.get("/api/prior-auths/1").json()
    for path in ("/priorAuth/1", "/prior-auth/1", "/pa/1"):
        assert client.get(path).json() == case
    empty = client.get("/priorAuth/999")
    assert empty.status_code == 200
    assert empty.content == b""
    assert client.get("/prior-auth/999").status_code == 500
    for path in ("/api/prior-auths/999", "/pa/999", "/api/prior-auths/999/history"):
        error = client.get(path)
        assert error.status_code == 404
        assert error.json() == {"code": "NOT_FOUND", "message": "Request 999 not found"}


def test_track_and_feed(client: TestClient) -> None:
    assert client.get("/api/lab/info").json() == {"track": "python"}
    feed = client.get("/api/feed/summary").json()
    assert len(feed["records"]) == 3
    assert feed["valid"], feed["error"]
    assert feed["records"][1]["authStatus"] == "PENDED"
    assert "<vendorExport>" in feed["xml"]
