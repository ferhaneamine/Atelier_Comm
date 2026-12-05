"""Tests for MOMOA convergence, feasibility, determinism, and Simplex comparison."""

from __future__ import annotations

import numpy as np

from backend import (
    MOMOAConfig,
    NetworkProblem,
    ProblemConfig,
    compare_momoa_and_exact,
    preset_smart_city_20_slices,
    preset_tight_green_scenario,
    preset_urban_8_slices,
    run_benchmark,
    run_momoa_pipeline,
)


def test_momoa_determinism_with_seed() -> None:
    cfg = preset_urban_8_slices()
    moa_cfg = MOMOAConfig(pop_size=30, max_iter=60, archive_size=60, seed=99)

    r1 = run_momoa_pipeline(cfg, moa_cfg)
    r2 = run_momoa_pipeline(cfg, moa_cfg)

    assert r1.is_feasible and r2.is_feasible
    assert len(r1.pareto_front) == len(r2.pareto_front)
    assert r1.hypervolume == r2.hypervolume
    for a, b in zip(r1.pareto_front, r2.pareto_front):
        assert np.allclose(a.x, b.x)


def test_momoa_feasibility_on_all_presets() -> None:
    moa_cfg = MOMOAConfig(pop_size=40, max_iter=120, archive_size=80, seed=42)
    for cfg in (
        preset_urban_8_slices(),
        preset_tight_green_scenario(),
        preset_smart_city_20_slices(),
    ):
        res = run_momoa_pipeline(cfg, moa_cfg)
        assert res.is_feasible, f"Expected feasible MOMOA run for {cfg.name}: {res.diagnostics}"
        assert len(res.pareto_front) >= 3
        assert all(ev.is_feasible for ev in res.pareto_front)
        assert set(res.recommended.keys()) == {
            "balanced_topsis",
            "max_revenue",
            "max_quality",
            "min_co2",
        }
        # Hypervolume should improve strongly over iterations and finish near its peak.
        assert res.hypervolume_history[-1] >= res.hypervolume_history[0]
        assert res.hypervolume >= 0.95 * max(res.hypervolume_history)


def test_momoa_handles_infeasible_problem_gracefully() -> None:
    urban = preset_urban_8_slices()
    infeasible = ProblemConfig(
        slices=urban.slices,
        b_max=10.0,  # Below sum(b * lb)
        e_max=urban.e_max,
        q_min=urban.q_min,
    )
    res = run_momoa_pipeline(infeasible, MOMOAConfig(pop_size=20, max_iter=30, seed=1))
    assert not res.is_feasible
    assert res.pareto_front == []
    assert res.best_infeasible is not None
    assert len(res.diagnostics) >= 1


def test_momoa_vs_exact_simplex_quality() -> None:
    cfg = preset_urban_8_slices()
    moa_cfg = MOMOAConfig(pop_size=50, max_iter=200, archive_size=100, seed=42)
    momoa_res, exact_res, metrics = compare_momoa_and_exact(cfg, moa_cfg, grid_steps=10)

    assert metrics.is_both_feasible
    assert momoa_res.is_feasible and exact_res.is_feasible
    assert momoa_res.runtime_sec < 10.0
    assert metrics.hypervolume_ratio >= 0.85
    assert metrics.mean_normalized_distance < 0.15
    assert metrics.extreme_gaps_pct["max_revenue_gap_pct"] < 5.0
    assert metrics.extreme_gaps_pct["max_quality_gap_pct"] < 5.0
    assert metrics.extreme_gaps_pct["min_co2_gap_pct"] < 5.0


def test_benchmark_summary() -> None:
    cfg = preset_urban_8_slices()
    moa_cfg = MOMOAConfig(pop_size=30, max_iter=80, archive_size=60, seed=10)
    summary = run_benchmark(cfg, moa_cfg, n_runs=3, grid_steps=6)

    assert summary.n_runs == 3
    assert summary.feasible_runs == 3
    assert summary.hv_min <= summary.hv_mean <= summary.hv_max
    assert summary.hv_ratio_mean is not None and summary.hv_ratio_mean > 0.75
    assert summary.runtime_mean_sec > 0.0
