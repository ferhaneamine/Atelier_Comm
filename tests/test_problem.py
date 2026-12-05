"""Unit tests for NetworkSlice, NetworkProblem, datasets, and CSV round-trip."""

from __future__ import annotations

import numpy as np
import pytest

from backend import (
    NetworkProblem,
    NetworkSlice,
    ProblemConfig,
    export_front_to_csv,
    generate_random_problem,
    load_slices_from_csv,
    preset_smart_city_20_slices,
    preset_tight_green_scenario,
    preset_urban_8_slices,
)


def test_network_slice_validation_and_sla_factory() -> None:
    s = NetworkSlice.from_sla_rate(
        slice_id="S_TEST",
        name="Test URLLC",
        technology="5G NR",
        value=100.0,
        bandwidth=10.0,
        energy_co2=5.0,
        qos_score=80.0,
        spectral_efficiency=5.0,
        min_rate_mbps=25.0,
    )
    assert pytest.approx(s.lb) == 0.5
    assert s.ub == 1.0

    with pytest.raises(ValueError):
        NetworkSlice("S_BAD", "Invalid", "4G LTE", -10.0, 10.0, 5.0, 50.0)

    with pytest.raises(ValueError):
        NetworkSlice("S_BAD2", "Bad Bounds", "5G NR", 10.0, 10.0, 5.0, 50.0, lb=0.8, ub=0.5)


def test_problem_evaluate_and_batch_consistency() -> None:
    cfg = preset_urban_8_slices()
    problem = NetworkProblem(cfg)

    rng = np.random.default_rng(7)
    X = rng.uniform(-0.2, 1.3, size=(15, problem.n_slices))
    batch_evals = problem.evaluate_batch(X)
    assert len(batch_evals) == 15

    for idx, ev_batch in enumerate(batch_evals):
        ev_single = problem.evaluate(X[idx])
        assert np.all(ev_single.x >= problem.lb - 1e-12)
        assert np.all(ev_single.x <= problem.ub + 1e-12)
        assert np.allclose(ev_single.x, ev_batch.x)
        assert pytest.approx(ev_single.revenue) == ev_batch.revenue
        assert pytest.approx(ev_single.quality) == ev_batch.quality
        assert pytest.approx(ev_single.environment) == ev_batch.environment
        assert pytest.approx(ev_single.total_violation) == ev_batch.total_violation
        assert ev_single.is_feasible == ev_batch.is_feasible


def test_necessary_feasibility_checks() -> None:
    cfg = preset_urban_8_slices()
    problem = NetworkProblem(cfg)
    ok, issues = problem.check_necessary_feasibility()
    assert ok and issues == []

    bad_bw = ProblemConfig(slices=cfg.slices, b_max=5.0, e_max=cfg.e_max, q_min=cfg.q_min)
    ok_bw, issues_bw = NetworkProblem(bad_bw).check_necessary_feasibility()
    assert not ok_bw and len(issues_bw) == 1

    bad_qos = ProblemConfig(slices=cfg.slices, b_max=cfg.b_max, e_max=cfg.e_max, q_min=5000.0)
    ok_qos, issues_qos = NetworkProblem(bad_qos).check_necessary_feasibility()
    assert not ok_qos and len(issues_qos) == 1


def test_presets_random_and_csv_round_trip(tmp_path) -> None:
    for cfg in (
        preset_urban_8_slices(),
        preset_smart_city_20_slices(),
        preset_tight_green_scenario(),
        generate_random_problem(n_slices=10, seed=123, tightness=0.6),
    ):
        problem = NetworkProblem(cfg)
        ok, _ = problem.check_necessary_feasibility()
        assert ok

    urban = preset_urban_8_slices()
    prob = NetworkProblem(urban)
    ev = prob.evaluate(prob.lb)
    csv_front = tmp_path / "front.csv"
    export_front_to_csv([ev], urban.slices, csv_front)
    assert csv_front.exists()

    # Write a slice CSV and verify round-trip loading.
    slices_csv = tmp_path / "slices.csv"
    lines = ["slice_id,name,technology,value,bandwidth,energy_co2,qos_score,lb,ub,spectral_efficiency,min_rate_mbps"]
    for s in urban.slices:
        lines.append(
            f"{s.slice_id},{s.name},{s.technology},{s.value},{s.bandwidth},{s.energy_co2},"
            f"{s.qos_score},{s.lb},{s.ub},{s.spectral_efficiency},{s.min_rate_mbps}"
        )
    slices_csv.write_text("\n".join(lines), encoding="utf-8")
    loaded = load_slices_from_csv(slices_csv)
    assert len(loaded) == len(urban.slices)
    assert loaded[0].slice_id == urban.slices[0].slice_id
    assert pytest.approx(loaded[0].value) == urban.slices[0].value
