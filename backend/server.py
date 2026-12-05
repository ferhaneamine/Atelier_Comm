"""HTTP API exposing the NETOPTIM MOMOA backend to the React frontend.

Run with:
    py -m backend.server          # Windows
    python -m backend.server      # macOS / Linux

The server has no dependency beyond Flask + the scientific stack already
required by the optimizer (numpy, scipy).
"""

from __future__ import annotations

import math
import os
import time
import uuid
from datetime import datetime, timezone
from typing import Any, Callable

import numpy as np
from flask import Flask, jsonify, request

from backend.datasets import (
    generate_random_problem,
    preset_smart_city_20_slices,
    preset_tight_green_scenario,
    preset_urban_8_slices,
)
from backend.models import Evaluation, MOMOAConfig, MOMOAResult, ProblemConfig
from backend.problem import NetworkProblem
from backend.service import compare_momoa_and_exact, run_momoa_pipeline

DATASET_FACTORIES: dict[str, Callable[[], ProblemConfig]] = {
    "urban-8": preset_urban_8_slices,
    "smart-city-20": preset_smart_city_20_slices,
    "tight-green-8": preset_tight_green_scenario,
    "random-12": lambda: generate_random_problem(12, seed=42),
}

TECH_COLORS = {
    "5G NR": "#3f7bff",
    "4G LTE": "#a855f7",
    "4G/5G": "#48e08a",
}

# In-memory run registry (single-process dev server).
RUNS: dict[str, dict[str, Any]] = {}
RUN_ORDER: list[str] = []
MAX_RUNS = 20


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _f(value: Any, digits: int = 4) -> float | None:
    """JSON-safe rounded float (None for NaN / inf)."""
    if value is None:
        return None
    number = float(value)
    if not math.isfinite(number):
        return None
    return float(round(number, digits))


def _pct(value: float, reference: float) -> float:
    if abs(reference) < 1e-12:
        return 0.0
    return (value - reference) / abs(reference) * 100.0


def _delta_sentence(percent: float) -> str:
    arrow = "▼" if percent < 0 else "▲"
    sign = "−" if percent < 0 else "+"
    return f"{arrow} {sign}{abs(percent):.1f}%"


def _int_in_range(name: str, value: Any, low: int, high: int) -> int:
    try:
        parsed = int(value)
    except (TypeError, ValueError) as exc:
        raise ValueError(f"{name} must be an integer.") from exc
    if parsed < low or parsed > high:
        raise ValueError(f"{name} must be between {low} and {high}.")
    return parsed


def _dataset_meta(dataset_id: str, config: ProblemConfig) -> dict[str, Any]:
    return {
        "id": dataset_id,
        "name": config.name,
        "slices": len(config.slices),
        "bMax": _f(config.b_max, 3),
        "eMax": _f(config.e_max, 3),
        "qMin": _f(config.q_min, 3),
        "technologies": sorted({slice_.technology for slice_ in config.slices}),
        "sliceDetails": _slice_payload(config),
    }


def _slice_payload(config: ProblemConfig) -> list[dict[str, Any]]:
    return [
        {
            "sliceId": slice_.slice_id,
            "name": slice_.name,
            "technology": slice_.technology,
            "zone": slice_.zone,
            "antenna": slice_.antenna,
            "value": _f(slice_.value, 3),
            "bandwidth": _f(slice_.bandwidth, 3),
            "energyCo2": _f(slice_.energy_co2, 3),
            "qosScore": _f(slice_.qos_score, 3),
            "lb": _f(slice_.lb, 4),
            "ub": _f(slice_.ub, 4),
            "spectralEfficiency": _f(slice_.spectral_efficiency, 4),
            "minRateMbps": _f(slice_.min_rate_mbps, 3),
        }
        for slice_ in config.slices
    ]


def _allocations(problem: NetworkProblem, evaluation: Evaluation) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    for idx, slice_ in enumerate(problem.config.slices):
        allocation = float(evaluation.x[idx])
        rows.append(
            {
                "sliceId": slice_.slice_id,
                "name": slice_.name,
                "technology": slice_.technology,
                "zone": slice_.zone,
                "antenna": slice_.antenna,
                "allocation": _f(allocation, 4),
                "allocationPct": _f(allocation * 100.0, 2),
                "bandwidth": _f(slice_.bandwidth, 3),
                "bandwidthUsed": _f(slice_.bandwidth * allocation, 3),
                "energyCo2": _f(slice_.energy_co2, 3),
                "co2Used": _f(slice_.energy_co2 * allocation, 3),
                "qosScore": _f(slice_.qos_score, 3),
                "qosAchieved": _f(slice_.qos_score * allocation, 3),
                "value": _f(slice_.value, 3),
                "revenue": _f(slice_.value * allocation, 3),
                "lb": _f(slice_.lb, 4),
                "ub": _f(slice_.ub, 4),
            }
        )
    return rows


def _technology_shares(problem: NetworkProblem, evaluation: Evaluation) -> list[dict[str, Any]]:
    totals: dict[str, float] = {}
    for idx, slice_ in enumerate(problem.config.slices):
        used = slice_.bandwidth * float(evaluation.x[idx])
        totals[slice_.technology] = totals.get(slice_.technology, 0.0) + used

    total = sum(totals.values())
    if total <= 0:
        return []

    shares = [
        {
            "label": technology,
            "value": _f(used / total * 100.0, 1),
            "color": TECH_COLORS.get(technology, "#35e6ff"),
        }
        for technology, used in totals.items()
    ]
    # Keep the donut ring visually complete after rounding.
    diff = round(100.0 - sum(share["value"] for share in shares), 1)
    shares[0]["value"] = _f(shares[0]["value"] + diff, 1)
    return shares


def _objective_score(problem: NetworkProblem, evaluation: Evaluation) -> float:
    revenue_max = float(np.dot(problem.v, problem.ub))
    quality_max = float(np.dot(problem.q, problem.ub))
    revenue_term = evaluation.revenue / revenue_max if revenue_max > 0 else 0.0
    quality_term = evaluation.quality / quality_max if quality_max > 0 else 0.0
    environment_term = (
        max(0.0, 1.0 - evaluation.environment / problem.e_max) if problem.e_max > 0 else 0.0
    )
    return 0.34 * revenue_term + 0.33 * quality_term + 0.33 * environment_term


def _evaluation_summary(
    problem: NetworkProblem,
    evaluation: Evaluation,
    *,
    include_allocations: bool = False,
) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "revenue": _f(evaluation.revenue, 3),
        "quality": _f(evaluation.quality, 3),
        "environment": _f(evaluation.environment, 3),
        "bandwidthUsed": _f(evaluation.bandwidth_used, 3),
        "score": _f(_objective_score(problem, evaluation), 4),
        "isFeasible": bool(evaluation.is_feasible),
        "totalViolation": _f(evaluation.total_violation, 6),
    }
    if include_allocations:
        payload["allocations"] = _allocations(problem, evaluation)
    return payload


def _kpis(
    problem: NetworkProblem,
    evaluation: Evaluation,
    baseline_lb: Evaluation,
    baseline_ub: Evaluation,
) -> list[dict[str, Any]]:
    revenue_max = float(np.dot(problem.v, problem.ub)) or 1.0
    quality_max = float(np.dot(problem.q, problem.ub)) or 1.0

    performance = 100.0 * (
        0.5 * evaluation.revenue / revenue_max + 0.5 * evaluation.quality / quality_max
    )
    performance_lb = 100.0 * (
        0.5 * baseline_lb.revenue / revenue_max + 0.5 * baseline_lb.quality / quality_max
    )
    qos = 100.0 * evaluation.quality / quality_max
    qos_lb = 100.0 * baseline_lb.quality / quality_max

    spectrum_delta = _pct(evaluation.bandwidth_used, baseline_ub.bandwidth_used)
    co2_delta = _pct(evaluation.environment, baseline_ub.environment)

    return [
        {
            "id": "perf",
            "value": _f(performance, 1),
            "suffix": "%",
            "decimals": 1,
            "delta": _delta_sentence(_pct(performance, performance_lb)),
            "down": False,
            "detail": "Composite revenue + QoS score vs SLA floor",
        },
        {
            "id": "qos",
            "value": _f(qos, 1),
            "suffix": "%",
            "decimals": 1,
            "delta": _delta_sentence(_pct(qos, qos_lb)),
            "down": False,
            "detail": "Delivered QoS points vs maximum achievable",
        },
        {
            "id": "spectrum",
            "value": _f(evaluation.bandwidth_used, 1),
            "suffix": "MHz",
            "decimals": 1,
            "delta": _delta_sentence(spectrum_delta),
            "down": True,
            "detail": f"Used of {problem.b_max:.0f} MHz available",
        },
        {
            "id": "co2",
            "value": _f(evaluation.environment, 1),
            "suffix": "kg/h",
            "decimals": 1,
            "delta": _delta_sentence(co2_delta),
            "down": True,
            "detail": "Emissions vs full-allocation baseline",
        },
    ]


def _serialize_result(
    run_id: str,
    dataset_id: str,
    problem: NetworkProblem,
    result: MOMOAResult,
    config: MOMOAConfig,
) -> dict[str, Any]:
    chosen = result.recommended.get("balanced_topsis") or result.best_infeasible
    baseline_lb = problem.evaluate(problem.lb)
    baseline_ub = problem.evaluate(problem.ub)

    payload: dict[str, Any] = {
        "runId": run_id,
        "status": "completed",
        "source": "backend",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "dataset": _dataset_meta(dataset_id, problem.config),
        "config": {
            "population": config.pop_size,
            "iterations": config.max_iter,
            "archiveSize": config.archive_size,
            "seed": config.seed,
            "acceptNondominatedProb": config.accept_nondominated_prob,
        },
        "feasible": bool(result.is_feasible),
        "metrics": {
            "hypervolume": _f(result.hypervolume, 4),
            "spacing": _f(result.spacing, 6),
            "runtimeSec": _f(result.runtime_sec, 4),
            "frontSize": len(result.pareto_front),
        },
        "history": {
            "hypervolume": [_f(value, 4) for value in result.hypervolume_history],
            "feasibleRatio": [_f(value, 4) for value in result.feasible_ratio_history],
            "archiveSize": [int(value) for value in result.archive_size_history],
        },
        "front": [
            _evaluation_summary(problem, evaluation)
            for evaluation in result.pareto_front
        ],
        "recommended": {
            name: _evaluation_summary(problem, evaluation, include_allocations=True)
            for name, evaluation in {
                "balanced": result.recommended.get("balanced_topsis"),
                "maxRevenue": result.recommended.get("max_revenue"),
                "maxQuality": result.recommended.get("max_quality"),
                "minCo2": result.recommended.get("min_co2"),
            }.items()
            if evaluation is not None
        },
        "slices": _slice_payload(problem.config),
        "baselines": {
            "slaFloor": _evaluation_summary(problem, baseline_lb),
            "fullAllocation": _evaluation_summary(problem, baseline_ub),
        },
        "diagnostics": list(result.diagnostics),
    }

    if chosen is None:
        payload.update(
            {
                "kpis": [],
                "allocations": [],
                "allocation": {"technology": []},
                "objective": 0.0,
                "environment": {
                    "baselineKg": _f(baseline_ub.environment, 3),
                    "optimizedKg": None,
                    "reductionPct": 0.0,
                },
            }
        )
        return payload

    environment_full = baseline_ub.environment
    environment_opt = chosen.environment

    payload.update(
        {
            "kpis": _kpis(problem, chosen, baseline_lb, baseline_ub),
            "allocations": _allocations(problem, chosen),
            "allocation": {"technology": _technology_shares(problem, chosen)},
            "objective": _f(_objective_score(problem, chosen), 4),
            "environment": {
                "baselineKg": _f(environment_full, 3),
                "optimizedKg": _f(environment_opt, 3),
                "reductionPct": _f(_pct(environment_opt, environment_full), 2),
            },
            "selected": _evaluation_summary(problem, chosen),
        }
    )
    return payload


def _build_request(payload: dict[str, Any]) -> tuple[str, ProblemConfig, MOMOAConfig]:
    dataset_id = str(payload.get("dataset") or payload.get("datasetId") or "urban-8")
    factory = DATASET_FACTORIES.get(dataset_id)
    if factory is None:
        allowed = ", ".join(sorted(DATASET_FACTORIES))
        raise ValueError(f"Unknown dataset '{dataset_id}'. Expected one of: {allowed}.")

    population = _int_in_range(
        "population", payload.get("population", payload.get("popSize", 50)), 4, 200
    )
    iterations = _int_in_range(
        "iterations", payload.get("iterations", payload.get("maxIterations", 100)), 1, 1000
    )
    archive_size = _int_in_range(
        "archiveSize", payload.get("archiveSize", payload.get("archive_size", 100)), 2, 500
    )

    seed_value = payload.get("seed", 42)
    seed = None if seed_value is None else _int_in_range("seed", seed_value, 0, 2_147_483_647)

    accept = payload.get(
        "acceptNondominatedProb",
        payload.get("accept_nondominated_prob", payload.get("beta", 0.5)),
    )
    try:
        accept_prob = float(accept)
    except (TypeError, ValueError) as exc:
        raise ValueError("acceptNondominatedProb must be a number in [0, 1].") from exc

    config = MOMOAConfig(
        pop_size=population,
        max_iter=iterations,
        archive_size=archive_size,
        seed=seed,
        accept_nondominated_prob=accept_prob,
    )
    return dataset_id, factory(), config


def _new_run_id() -> str:
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    return f"MOA-{stamp}-{uuid.uuid4().hex[:4]}"


def _remember(run_id: str, payload: dict[str, Any]) -> None:
    RUNS[run_id] = payload
    RUN_ORDER.append(run_id)
    while len(RUN_ORDER) > MAX_RUNS:
        expired = RUN_ORDER.pop(0)
        RUNS.pop(expired, None)


# ---------------------------------------------------------------------------
# App factory
# ---------------------------------------------------------------------------
def create_app() -> Flask:
    app = Flask(__name__)
    app.json.ensure_ascii = False

    @app.after_request
    def add_cors_headers(response):
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, Accept"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.errorhandler(ValueError)
    def handle_value_error(error):
        return jsonify({"detail": str(error)}), 400

    @app.errorhandler(404)
    def handle_not_found(_error):
        return jsonify({"detail": "Endpoint not found."}), 404

    @app.errorhandler(Exception)
    def handle_unexpected(error):
        app.logger.exception("Unhandled backend error")
        return jsonify({"detail": f"Backend error: {error}"}), 500

    @app.get("/api/health")
    def health():
        return jsonify(
            {
                "status": "ok",
                "service": "netoptim-momoa-backend",
                "version": "1.0.0",
                "datasets": sorted(DATASET_FACTORIES),
                "latestRunId": RUN_ORDER[-1] if RUN_ORDER else None,
            }
        )

    @app.get("/api/datasets")
    def datasets():
        items = [
            _dataset_meta(dataset_id, factory())
            for dataset_id, factory in DATASET_FACTORIES.items()
        ]
        return jsonify({"datasets": items})

    @app.post("/api/optimization/run")
    def optimization_run():
        payload = request.get_json(silent=True) or {}
        dataset_id, problem_config, momoa_config = _build_request(payload)
        problem = NetworkProblem(problem_config)

        started = time.perf_counter()
        result = run_momoa_pipeline(problem_config, momoa_config)
        elapsed = time.perf_counter() - started

        run_id = _new_run_id()
        serialized = _serialize_result(run_id, dataset_id, problem, result, momoa_config)
        serialized["requestRuntimeSec"] = _f(elapsed, 4)
        _remember(run_id, serialized)
        return jsonify(serialized)

    @app.get("/api/optimization/results")
    def optimization_results():
        run_id = request.args.get("runId", "latest")
        if run_id == "latest":
            run_id = RUN_ORDER[-1] if RUN_ORDER else ""
        payload = RUNS.get(run_id)
        if payload is None:
            return (
                jsonify({"detail": "No optimization run is available yet. Run MOA first."}),
                404,
            )
        return jsonify(payload)

    @app.get("/api/optimization/history")
    def optimization_history():
        runs = [
            {
                "runId": run["runId"],
                "generatedAt": run["generatedAt"],
                "dataset": run["dataset"],
                "config": run["config"],
                "feasible": run["feasible"],
                "metrics": run["metrics"],
                "objective": run.get("objective"),
            }
            for run in (RUNS[run_id] for run_id in reversed(RUN_ORDER) if run_id in RUNS)
        ]
        return jsonify({"runs": runs})

    @app.post("/api/optimization/compare")
    def optimization_compare():
        payload = request.get_json(silent=True) or {}
        dataset_id, problem_config, momoa_config = _build_request(payload)
        grid_steps = _int_in_range(
            "gridSteps", payload.get("gridSteps", payload.get("grid_steps", 8)), 2, 40
        )

        momoa_result, exact_result, metrics = compare_momoa_and_exact(
            problem_config, momoa_config, grid_steps=grid_steps
        )
        return jsonify(
            {
                "dataset": _dataset_meta(dataset_id, problem_config),
                "momoa": {
                    "feasible": bool(momoa_result.is_feasible),
                    "hypervolume": _f(momoa_result.hypervolume, 4),
                    "spacing": _f(momoa_result.spacing, 6),
                    "frontSize": len(momoa_result.pareto_front),
                    "runtimeSec": _f(momoa_result.runtime_sec, 4),
                },
                "exact": {
                    "feasible": bool(exact_result.is_feasible),
                    "hypervolume": _f(exact_result.hypervolume, 4),
                    "spacing": _f(exact_result.spacing, 6),
                    "frontSize": len(exact_result.pareto_front),
                    "runtimeSec": _f(exact_result.runtime_sec, 4),
                    "lpSolveCount": int(exact_result.lp_solve_count),
                },
                "comparison": {
                    "bothFeasible": bool(metrics.is_both_feasible),
                    "hypervolumeRatio": _f(metrics.hypervolume_ratio, 6),
                    "meanNormalizedDistance": _f(metrics.mean_normalized_distance, 6),
                    "extremeGapsPct": {
                        key: _f(value, 4)
                        for key, value in metrics.extreme_gaps_pct.items()
                    },
                    "momoaRuntimeSec": _f(metrics.momoa_runtime_sec, 4),
                    "exactRuntimeSec": _f(metrics.exact_runtime_sec, 4),
                },
            }
        )

    return app


def main() -> None:
    port = int(os.environ.get("PORT", "8000"))
    host = os.environ.get("HOST", "0.0.0.0")
    app = create_app()
    print(f"NETOPTIM MOMOA API listening on http://{host}:{port}")
    app.run(host=host, port=port, debug=False, threaded=True)


if __name__ == "__main__":
    main()
