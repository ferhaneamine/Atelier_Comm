"""Smart 4G/5G Network Resource Optimization — Linear Multi-Objective MOMOA Backend."""

from backend.datasets import (
    export_front_to_csv,
    generate_random_problem,
    load_slices_from_csv,
    preset_smart_city_20_slices,
    preset_tight_green_scenario,
    preset_urban_8_slices,
)
from backend.exact_solver import generate_exact_pareto_front, solve_exact_extremes, solve_single_lp
from backend.models import (
    BenchmarkSummary,
    ComparisonMetrics,
    Evaluation,
    ExactParetoResult,
    MOMOAConfig,
    MOMOAResult,
    NetworkSlice,
    ProblemConfig,
)
from backend.momoa import run_momoa
from backend.pareto import (
    compute_hypervolume_3d,
    compute_spacing,
    crowding_distance,
    dominates_constrained,
    extract_non_dominated,
    prune_archive,
    select_profiles,
    select_topsis,
)
from backend.problem import NetworkProblem
from backend.service import (
    compare_momoa_and_exact,
    compute_comparison_metrics,
    run_benchmark,
    run_exact_pipeline,
    run_momoa_pipeline,
)

__all__ = [
    "BenchmarkSummary",
    "ComparisonMetrics",
    "Evaluation",
    "ExactParetoResult",
    "MOMOAConfig",
    "MOMOAResult",
    "NetworkProblem",
    "NetworkSlice",
    "ProblemConfig",
    "compare_momoa_and_exact",
    "compute_comparison_metrics",
    "compute_hypervolume_3d",
    "compute_spacing",
    "crowding_distance",
    "dominates_constrained",
    "export_front_to_csv",
    "extract_non_dominated",
    "generate_exact_pareto_front",
    "generate_random_problem",
    "load_slices_from_csv",
    "preset_smart_city_20_slices",
    "preset_tight_green_scenario",
    "preset_urban_8_slices",
    "prune_archive",
    "run_benchmark",
    "run_exact_pipeline",
    "run_momoa",
    "run_momoa_pipeline",
    "select_profiles",
    "select_topsis",
    "solve_exact_extremes",
    "solve_single_lp",
]
