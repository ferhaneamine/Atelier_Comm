"""Exact Simplex (HiGHS) reference solver for the Linear Multi-Objective 4G/5G model."""

from __future__ import annotations

import time
import numpy as np
from scipy.optimize import linprog

from backend.models import Evaluation, ExactParetoResult
from backend.pareto import (
    compute_hypervolume_3d,
    compute_spacing,
    extract_non_dominated,
)
from backend.problem import NetworkProblem


def solve_single_lp(
    problem: NetworkProblem,
    c_min: np.ndarray,
    max_env_cap: float | None = None,
    min_qos_floor: float | None = None,
) -> Evaluation | None:
    """Solve one linear program min (c_min @ x) over the network constraints via HiGHS."""
    eff_e_max = problem.e_max if max_env_cap is None else min(problem.e_max, float(max_env_cap))
    eff_q_min = problem.q_min if min_qos_floor is None else max(problem.q_min, float(min_qos_floor))

    A_ub = np.vstack([problem.b, problem.e, -problem.q])
    b_ub = np.array([problem.b_max, eff_e_max, -eff_q_min], dtype=np.float64)
    bounds = list(zip(problem.lb.tolist(), problem.ub.tolist()))

    res = linprog(
        c=np.asarray(c_min, dtype=np.float64),
        A_ub=A_ub,
        b_ub=b_ub,
        bounds=bounds,
        method="highs",
    )
    if not res.success or res.x is None:
        return None
    ev = problem.evaluate(res.x)
    return ev if ev.is_feasible else None


def solve_exact_extremes(
    problem: NetworkProblem,
) -> tuple[bool, dict[str, Evaluation], np.ndarray, int]:
    """Compute exact feasible best/worst bounds and consistent HV reference point."""
    lp_calls = 0
    best_rev = solve_single_lp(problem, -problem.v)
    lp_calls += 1
    if best_rev is None:
        return False, {}, np.zeros(3, dtype=np.float64), lp_calls

    best_qual = solve_single_lp(problem, -problem.q)
    best_env = solve_single_lp(problem, problem.e)
    worst_rev = solve_single_lp(problem, problem.v)
    worst_qual = solve_single_lp(problem, problem.q)
    worst_env = solve_single_lp(problem, -problem.e)
    lp_calls += 5

    extremes = {
        "max_revenue": best_rev,
        "max_quality": best_qual or best_rev,
        "min_co2": best_env or best_rev,
        "min_revenue": worst_rev or best_rev,
        "min_quality": worst_qual or best_rev,
        "max_co2": worst_env or best_rev,
    }

    min_rev = extremes["min_revenue"].revenue
    max_rev = extremes["max_revenue"].revenue
    min_qual = extremes["min_quality"].quality
    max_qual = extremes["max_quality"].quality
    min_co2 = extremes["min_co2"].environment
    max_co2 = extremes["max_co2"].environment

    margin_rev = max(1.0, 0.05 * (max_rev - min_rev))
    margin_qual = max(1.0, 0.05 * (max_qual - min_qual))
    margin_co2 = max(0.5, 0.05 * (max_co2 - min_co2))

    # Reference point in minimization space (-revenue, -quality, environment).
    ref_point = np.array(
        [-(min_rev - margin_rev), -(min_qual - margin_qual), max_co2 + margin_co2],
        dtype=np.float64,
    )
    return True, extremes, ref_point, lp_calls


def generate_exact_pareto_front(
    problem: NetworkProblem,
    grid_steps: int = 10,
) -> ExactParetoResult:
    """Generate exact reference Pareto front using epsilon-constraint + weighted Simplex."""
    t_start = time.perf_counter()
    pre_ok, diagnostics = problem.check_necessary_feasibility()
    if not pre_ok:
        return ExactParetoResult(
            is_feasible=False,
            pareto_front=[],
            extremes={},
            ref_point=np.zeros(3, dtype=np.float64),
            hypervolume=0.0,
            spacing=0.0,
            runtime_sec=time.perf_counter() - t_start,
            lp_solve_count=0,
            diagnostics=diagnostics,
        )

    feasible, extremes, ref_point, lp_calls = solve_exact_extremes(problem)
    if not feasible:
        return ExactParetoResult(
            is_feasible=False,
            pareto_front=[],
            extremes={},
            ref_point=ref_point,
            hypervolume=0.0,
            spacing=0.0,
            runtime_sec=time.perf_counter() - t_start,
            lp_solve_count=lp_calls,
            diagnostics=["Joint linear constraints are infeasible (Simplex found no feasible solution)."],
        )

    candidates: list[Evaluation] = [
        extremes["max_revenue"],
        extremes["max_quality"],
        extremes["min_co2"],
    ]

    # 1. Epsilon-constraint sweep: maximize revenue across (env_cap, qos_floor) grid.
    env_grid = np.linspace(
        extremes["min_co2"].environment,
        extremes["max_co2"].environment,
        max(3, grid_steps),
    )
    qos_grid = np.linspace(
        extremes["min_quality"].quality,
        extremes["max_quality"].quality,
        max(3, grid_steps),
    )
    # Lexicographic tiny secondary bias avoids degenerate alternative optima with worse f2/f3.
    c_lex_rev = -problem.v - 1e-6 * problem.q + 1e-6 * problem.e
    for env_cap in env_grid:
        for qos_floor in qos_grid:
            ev = solve_single_lp(problem, c_lex_rev, max_env_cap=float(env_cap), min_qos_floor=float(qos_floor))
            lp_calls += 1
            if ev is not None:
                candidates.append(ev)

    # 2. Normalized weighted-sum sweep to capture Pareto extreme vertices cleanly.
    rev_span = max(1e-6, extremes["max_revenue"].revenue - extremes["min_revenue"].revenue)
    qual_span = max(1e-6, extremes["max_quality"].quality - extremes["min_quality"].quality)
    env_span = max(1e-6, extremes["max_co2"].environment - extremes["min_co2"].environment)

    steps_w = max(4, grid_steps // 2)
    for i in range(steps_w + 1):
        for j in range(steps_w + 1 - i):
            k = steps_w - i - j
            w1, w2, w3 = i / steps_w, j / steps_w, k / steps_w
            c_w = -(w1 / rev_span) * problem.v - (w2 / qual_span) * problem.q + (w3 / env_span) * problem.e
            ev = solve_single_lp(problem, c_w)
            lp_calls += 1
            if ev is not None:
                candidates.append(ev)

    front = extract_non_dominated(candidates, feasible_only=True)
    hv = compute_hypervolume_3d(front, ref_point)
    sp = compute_spacing(front)

    return ExactParetoResult(
        is_feasible=True,
        pareto_front=front,
        extremes={
            "max_revenue": extremes["max_revenue"],
            "max_quality": extremes["max_quality"],
            "min_co2": extremes["min_co2"],
        },
        ref_point=ref_point,
        hypervolume=hv,
        spacing=sp,
        runtime_sec=time.perf_counter() - t_start,
        lp_solve_count=lp_calls,
    )
