"""Tests for the exact Simplex (HiGHS) Pareto reference solver."""

from __future__ import annotations

from backend import (
    NetworkProblem,
    ProblemConfig,
    dominates_constrained,
    generate_exact_pareto_front,
    preset_tight_green_scenario,
    preset_urban_8_slices,
    solve_exact_extremes,
)


def test_exact_extremes_and_pareto_urban_8() -> None:
    problem = NetworkProblem(preset_urban_8_slices())
    ok, extremes, ref, lp_calls = solve_exact_extremes(problem)
    assert ok
    assert lp_calls == 6
    assert ref.shape == (3,)
    assert extremes["max_revenue"].revenue >= extremes["min_revenue"].revenue
    assert extremes["max_quality"].quality >= extremes["min_quality"].quality
    assert extremes["min_co2"].environment <= extremes["max_co2"].environment

    exact_res = generate_exact_pareto_front(problem, grid_steps=8)
    assert exact_res.is_feasible
    assert len(exact_res.pareto_front) >= 5
    assert exact_res.hypervolume > 0.0
    assert all(ev.is_feasible for ev in exact_res.pareto_front)

    # Verify all returned solutions are mutually non-dominated.
    for i, a in enumerate(exact_res.pareto_front):
        for j, b in enumerate(exact_res.pareto_front):
            if i != j:
                assert not dominates_constrained(a, b)


def test_exact_solver_tight_preset_and_infeasible() -> None:
    tight_res = generate_exact_pareto_front(NetworkProblem(preset_tight_green_scenario()), grid_steps=6)
    assert tight_res.is_feasible
    assert len(tight_res.pareto_front) >= 1
    assert tight_res.hypervolume > 0.0

    urban = preset_urban_8_slices()
    infeasible_cfg = ProblemConfig(
        slices=urban.slices,
        b_max=urban.b_max,
        e_max=20.0,  # Impossible under SLA bounds
        q_min=urban.q_min,
    )
    inf_res = generate_exact_pareto_front(NetworkProblem(infeasible_cfg), grid_steps=6)
    assert not inf_res.is_feasible
    assert inf_res.pareto_front == []
    assert len(inf_res.diagnostics) >= 1
