"""High-level backend service façade exposing clean entry points for UI, CLI, or API."""

from __future__ import annotations

from dataclasses import replace
import numpy as np

from backend.exact_solver import generate_exact_pareto_front
from backend.models import (
    BenchmarkSummary,
    ComparisonMetrics,
    ExactParetoResult,
    MOMOAConfig,
    MOMOAResult,
    ProblemConfig,
)
from backend.momoa import run_momoa
from backend.problem import NetworkProblem


def run_momoa_pipeline(
    problem_config: ProblemConfig,
    momoa_config: MOMOAConfig | None = None,
    ref_point: np.ndarray | None = None,
) -> MOMOAResult:
    """Run MOMOA on a ProblemConfig."""
    problem = NetworkProblem(problem_config)
    return run_momoa(problem, momoa_config, ref_point=ref_point)


def run_exact_pipeline(
    problem_config: ProblemConfig,
    grid_steps: int = 10,
) -> ExactParetoResult:
    """Run exact Simplex (HiGHS) Pareto reference solver on a ProblemConfig."""
    problem = NetworkProblem(problem_config)
    return generate_exact_pareto_front(problem, grid_steps=grid_steps)


def compare_momoa_and_exact(
    problem_config: ProblemConfig,
    momoa_config: MOMOAConfig | None = None,
    grid_steps: int = 10,
) -> tuple[MOMOAResult, ExactParetoResult, ComparisonMetrics]:
    """Run exact Simplex reference first, then MOMOA with the identical HV reference point."""
    problem = NetworkProblem(problem_config)
    exact_res = generate_exact_pareto_front(problem, grid_steps=grid_steps)

    shared_ref = exact_res.ref_point if exact_res.is_feasible else None
    momoa_res = run_momoa(problem, momoa_config, ref_point=shared_ref)

    metrics = compute_comparison_metrics(momoa_res, exact_res)
    return momoa_res, exact_res, metrics


def compute_comparison_metrics(
    momoa_res: MOMOAResult,
    exact_res: ExactParetoResult,
) -> ComparisonMetrics:
    """Compute quantitative comparison indicators between MOMOA and exact Simplex fronts."""
    both_ok = momoa_res.is_feasible and exact_res.is_feasible
    if not both_ok:
        return ComparisonMetrics(
            is_both_feasible=False,
            momoa_hypervolume=momoa_res.hypervolume,
            exact_hypervolume=exact_res.hypervolume,
            hypervolume_ratio=0.0,
            momoa_spacing=momoa_res.spacing,
            exact_spacing=exact_res.spacing,
            momoa_front_size=len(momoa_res.pareto_front),
            exact_front_size=len(exact_res.pareto_front),
            mean_normalized_distance=float("inf"),
            extreme_gaps_pct={},
            momoa_runtime_sec=momoa_res.runtime_sec,
            exact_runtime_sec=exact_res.runtime_sec,
        )

    hv_ratio = (
        momoa_res.hypervolume / exact_res.hypervolume
        if exact_res.hypervolume > 1e-12
        else 1.0
    )

    # Mean normalized Generational Distance (GD) from MOMOA front to exact Pareto front.
    momoa_objs = np.vstack([ev.objectives_min for ev in momoa_res.pareto_front])
    exact_objs = np.vstack([ev.objectives_min for ev in exact_res.pareto_front])
    mins = exact_objs.min(axis=0)
    maxs = exact_objs.max(axis=0)
    spans = np.where((maxs - mins) > 1e-12, maxs - mins, 1.0)

    momoa_norm = (momoa_objs - mins) / spans
    exact_norm = (exact_objs - mins) / spans
    dists = np.linalg.norm(momoa_norm[:, None, :] - exact_norm[None, :, :], axis=2)
    mean_dist = float(np.mean(dists.min(axis=1)))

    # Extreme-point gaps (%) for max revenue, max quality, min CO2.
    momoa_max_rev = max(ev.revenue for ev in momoa_res.pareto_front)
    momoa_max_qual = max(ev.quality for ev in momoa_res.pareto_front)
    momoa_min_co2 = min(ev.environment for ev in momoa_res.pareto_front)

    exact_max_rev = exact_res.extremes["max_revenue"].revenue
    exact_max_qual = exact_res.extremes["max_quality"].quality
    exact_min_co2 = exact_res.extremes["min_co2"].environment

    extreme_gaps_pct = {
        "max_revenue_gap_pct": max(0.0, (exact_max_rev - momoa_max_rev) / max(1e-9, abs(exact_max_rev)) * 100.0),
        "max_quality_gap_pct": max(0.0, (exact_max_qual - momoa_max_qual) / max(1e-9, abs(exact_max_qual)) * 100.0),
        "min_co2_gap_pct": max(0.0, (momoa_min_co2 - exact_min_co2) / max(1e-9, abs(exact_min_co2)) * 100.0),
    }

    return ComparisonMetrics(
        is_both_feasible=True,
        momoa_hypervolume=momoa_res.hypervolume,
        exact_hypervolume=exact_res.hypervolume,
        hypervolume_ratio=hv_ratio,
        momoa_spacing=momoa_res.spacing,
        exact_spacing=exact_res.spacing,
        momoa_front_size=len(momoa_res.pareto_front),
        exact_front_size=len(exact_res.pareto_front),
        mean_normalized_distance=mean_dist,
        extreme_gaps_pct=extreme_gaps_pct,
        momoa_runtime_sec=momoa_res.runtime_sec,
        exact_runtime_sec=exact_res.runtime_sec,
    )


def run_benchmark(
    problem_config: ProblemConfig,
    momoa_config: MOMOAConfig | None = None,
    n_runs: int = 10,
    grid_steps: int = 10,
) -> BenchmarkSummary:
    """Run K independent MOMOA trials with sequential seeds and aggregate statistics."""
    if n_runs < 1:
        raise ValueError("n_runs must be >= 1")

    base_cfg = momoa_config or MOMOAConfig()
    base_seed = 0 if base_cfg.seed is None else base_cfg.seed
    problem = NetworkProblem(problem_config)
    exact_res = generate_exact_pareto_front(problem, grid_steps=grid_steps)
    shared_ref = exact_res.ref_point if exact_res.is_feasible else None

    runs: list[MOMOAResult] = []
    for offset in range(n_runs):
        run_cfg = replace(base_cfg, seed=base_seed + offset)
        runs.append(run_momoa(problem, run_cfg, ref_point=shared_ref))

    hvs = np.array([r.hypervolume for r in runs], dtype=np.float64)
    spacings = np.array([r.spacing for r in runs], dtype=np.float64)
    sizes = np.array([len(r.pareto_front) for r in runs], dtype=np.float64)
    runtimes = np.array([r.runtime_sec for r in runs], dtype=np.float64)
    feasible_runs = sum(1 for r in runs if r.is_feasible)

    hv_ratio_mean = (
        float(np.mean(hvs) / exact_res.hypervolume)
        if exact_res.is_feasible and exact_res.hypervolume > 1e-12
        else None
    )

    return BenchmarkSummary(
        n_runs=n_runs,
        feasible_runs=feasible_runs,
        hv_min=float(np.min(hvs)),
        hv_mean=float(np.mean(hvs)),
        hv_max=float(np.max(hvs)),
        hv_std=float(np.std(hvs)),
        hv_ratio_mean=hv_ratio_mean,
        spacing_mean=float(np.mean(spacings)),
        front_size_mean=float(np.mean(sizes)),
        runtime_mean_sec=float(np.mean(runtimes)),
        runs=runs,
    )
