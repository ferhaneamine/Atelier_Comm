"""Tests for the HTTP API layer that links the MOMOA backend to the React app."""

from __future__ import annotations

from backend.server import create_app


def _client():
    app = create_app()
    app.config.update(TESTING=True)
    return app.test_client()


def test_health_and_datasets() -> None:
    client = _client()

    health = client.get("/api/health")
    assert health.status_code == 200
    body = health.get_json()
    assert body["status"] == "ok"
    assert "urban-8" in body["datasets"]

    datasets = client.get("/api/datasets").get_json()["datasets"]
    ids = {item["id"] for item in datasets}
    assert {"urban-8", "smart-city-20", "tight-green-8", "random-12"} <= ids
    urban = next(item for item in datasets if item["id"] == "urban-8")
    assert urban["slices"] == 8
    assert urban["bMax"] > 0
    assert len(urban["sliceDetails"]) == 8
    assert all(slice_["zone"] for slice_ in urban["sliceDetails"])
    assert all(slice_["antenna"] for slice_ in urban["sliceDetails"])


def test_run_returns_frontend_ready_payload() -> None:
    client = _client()

    response = client.post(
        "/api/optimization/run",
        json={
            "dataset": "urban-8",
            "population": 10,
            "iterations": 10,
            "archiveSize": 16,
            "seed": 3,
        },
    )
    assert response.status_code == 200
    data = response.get_json()

    assert data["source"] == "backend"
    assert data["status"] == "completed"
    assert data["feasible"] is True
    assert data["metrics"]["frontSize"] > 0
    assert len(data["kpis"]) == 4
    assert {kpi["id"] for kpi in data["kpis"]} == {"perf", "qos", "spectrum", "co2"}
    assert len(data["allocations"]) == 8
    assert all(
        {"zone", "antenna", "bandwidthUsed", "allocationPct"} <= set(row)
        for row in data["allocations"]
    )
    assert {row["zone"] for row in data["allocations"]} == {
        "Riyadh Central",
        "Jeddah Corniche",
        "Dammam Industrial",
        "Makkah Central",
    }
    assert len(data["allocation"]["technology"]) >= 1
    assert abs(sum(seg["value"] for seg in data["allocation"]["technology"]) - 100.0) < 0.5
    assert set(data["recommended"]) == {"balanced", "maxRevenue", "maxQuality", "minCo2"}
    assert data["history"]["hypervolume"]

    latest = client.get("/api/optimization/results?runId=latest")
    assert latest.status_code == 200
    assert latest.get_json()["runId"] == data["runId"]

    history = client.get("/api/optimization/history").get_json()["runs"]
    assert any(run["runId"] == data["runId"] for run in history)


def test_invalid_input_returns_json_error() -> None:
    client = _client()

    unknown = client.post("/api/optimization/run", json={"dataset": "does-not-exist"})
    assert unknown.status_code == 400
    assert "Unknown dataset" in unknown.get_json()["detail"]

    bad_population = client.post(
        "/api/optimization/run",
        json={"dataset": "urban-8", "population": 1},
    )
    assert bad_population.status_code == 400
