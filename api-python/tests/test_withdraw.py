import pytest
from fastapi.testclient import TestClient


@pytest.mark.parametrize("request_id", [1, 2, 3])
def test_open_case_is_withdrawn_once(client: TestClient, request_id: int) -> None:
    path = f"/api/prior-auths/{request_id}"
    before = client.get(f"{path}/history").json()
    response = client.post(f"{path}/withdraw")
    assert response.status_code == 200
    case = response.json()
    assert case["status"] == "WITHDRAWN"
    assert case["decidedAt"] is None
    assert case["history"][:-1] == before
    assert case["history"][-1]["status"] == "WITHDRAWN"
    assert case["history"][-1]["occurredAt"] > before[-1]["occurredAt"]
    assert client.post(f"{path}/withdraw").status_code == 409
    assert client.get(f"{path}/history").json() == case["history"]
    assert client.get(path).json() == case
    assert case in client.get("/api/prior-auths").json()


@pytest.mark.parametrize("request_id", [4, 5])
def test_rejects_decided_requests(client: TestClient, request_id: int) -> None:
    path = f"/api/prior-auths/{request_id}"
    before = client.get(path).json()
    response = client.post(f"{path}/withdraw")
    assert response.status_code == 409
    assert response.json() == {
        "code": "CONFLICT",
        "message": f"Request {request_id} cannot be withdrawn",
    }
    assert client.get(path).json() == before


def test_unknown_request_has_standard_error(client: TestClient) -> None:
    response = client.post("/api/prior-auths/999/withdraw")
    assert response.status_code == 404
    assert response.json() == {"code": "NOT_FOUND", "message": "Request 999 not found"}
