"""Data models and result schemas for Smart 4G/5G Network Resource Optimization."""

from __future__ import annotations

from dataclasses import dataclass, field
import numpy as np


@dataclass(frozen=True)
class NetworkSlice:
    """Represents one 4G/5G telecom service (item in the continuous knapsack)."""

    slice_id: str
    name: str
    technology: str
    value: float          # v_i: revenue / economic utility at 100% allocation
    bandwidth: float      # b_i: spectrum demand at 100% (MHz) -> knapsack weight
    energy_co2: float     # e_i: CO2 emissions at 100% (kg CO2/h) -> environment
    qos_score: float      # q_i: QoS contribution at 100% (pts) -> quality
    lb: float = 0.0       # lb_i: minimum SLA allocation fraction in [0, 1]
    ub: float = 1.0       # ub_i: maximum allowed allocation fraction in [lb_i, 1]
    spectral_efficiency: float = 1.0  # eta_i: Mbps/MHz (informational / SLA link)
    min_rate_mbps: float = 0.0        # D_i^min: guaranteed rate (Mbps)
    zone: str = "Unassigned"          # geographic zone / area served by the antenna
    antenna: str = "ANT-01"           # radio antenna (cell) carrying the slice

    def __post_init__(self) -> None:
        if self.value <= 0:
            raise ValueError(f"Slice '{self.name}': value must be > 0, got {self.value}")
        if self.bandwidth <= 0:
            raise ValueError(f"Slice '{self.name}': bandwidth must be > 0, got {self.bandwidth}")
        if self.energy_co2 <= 0:
            raise ValueError(f"Slice '{self.name}': energy_co2 must be > 0, got {self.energy_co2}")
        if self.qos_score <= 0:
            raise ValueError(f"Slice '{self.name}': qos_score must be > 0, got {self.qos_score}")
        if not (0.0 <= self.lb <= self.ub <= 1.0):
            raise ValueError(
                f"Slice '{self.name}': must satisfy 0 <= lb <= ub <= 1, got [{self.lb}, {self.ub}]"
            )
        if self.spectral_efficiency <= 0:
            raise ValueError(
                f"Slice '{self.name}': spectral_efficiency must be > 0, got {self.spectral_efficiency}"
            )
        if self.min_rate_mbps < 0:
            raise ValueError(
                f"Slice '{self.name}': min_rate_mbps must be >= 0, got {self.min_rate_mbps}"
            )

    @classmethod
    def from_sla_rate(
        cls,
        slice_id: str,
        name: str,
        technology: str,
        value: float,
        bandwidth: float,
        energy_co2: float,
        qos_score: float,
        spectral_efficiency: float,
        min_rate_mbps: float,
        ub: float = 1.0,
    ) -> "NetworkSlice":
        """Construct a slice deriving lb_i = min_rate_mbps / (spectral_efficiency * bandwidth)."""
        max_capacity_mbps = spectral_efficiency * bandwidth
        if max_capacity_mbps <= 0:
            raise ValueError("spectral_efficiency * bandwidth must be > 0")
        lb = min_rate_mbps / max_capacity_mbps
        return cls(
            slice_id=slice_id,
            name=name,
            technology=technology,
            value=value,
            bandwidth=bandwidth,
            energy_co2=energy_co2,
            qos_score=qos_score,
            lb=lb,
            ub=ub,
            spectral_efficiency=spectral_efficiency,
            min_rate_mbps=min_rate_mbps,
        )


@dataclass(frozen=True)
class ProblemConfig:
    """Full specification of the Linear Multi-Objective 4G/5G Knapsack problem."""

    slices: tuple[NetworkSlice, ...]
    b_max: float   # Knapsack capacity: total spectrum available (MHz)
    e_max: float   # Environment constraint cap: max CO2 (kg CO2/h)
    q_min: float   # Quality constraint floor: min total QoS score
    name: str = "Smart 4G/5G Network"

    def __post_init__(self) -> None:
        if len(self.slices) == 0:
            raise ValueError("ProblemConfig requires at least one NetworkSlice.")
        if self.b_max <= 0:
            raise ValueError(f"b_max must be > 0, got {self.b_max}")
        if self.e_max <= 0:
            raise ValueError(f"e_max must be > 0, got {self.e_max}")
        if self.q_min < 0:
            raise ValueError(f"q_min must be >= 0, got {self.q_min}")


@dataclass(frozen=True)
class Evaluation:
    """Evaluation of a continuous decision vector x in [lb, ub]^n."""

    x: np.ndarray
    revenue: float               # f1 (maximize)
    quality: float               # f2 (maximize)
    environment: float           # f3 (minimize)
    bandwidth_used: float        # sum(b_i * x_i)
    objectives_min: np.ndarray   # [-revenue, -quality, environment]
    violations: tuple[float, float, float]  # (g_spectrum, g_environment, g_quality)
    total_violation: float
    is_feasible: bool


@dataclass(frozen=True)
class MOMOAConfig:
    """Hyperparameters for Multi-Objective Mother Optimization Algorithm."""

    pop_size: int = 50
    max_iter: int = 200
    archive_size: int = 100
    seed: int | None = 42
    accept_nondominated_prob: float = 0.5

    def __post_init__(self) -> None:
        if self.pop_size < 4:
            raise ValueError(f"pop_size must be >= 4, got {self.pop_size}")
        if self.max_iter < 1:
            raise ValueError(f"max_iter must be >= 1, got {self.max_iter}")
        if self.archive_size < 2:
            raise ValueError(f"archive_size must be >= 2, got {self.archive_size}")
        if not (0.0 <= self.accept_nondominated_prob <= 1.0):
            raise ValueError("accept_nondominated_prob must be in [0, 1]")


@dataclass
class MOMOAResult:
    """Output returned by the MOMOA optimizer."""

    is_feasible: bool
    pareto_front: list[Evaluation]
    best_infeasible: Evaluation | None
    hypervolume_history: list[float]
    feasible_ratio_history: list[float]
    archive_size_history: list[int]
    spacing: float
    hypervolume: float
    ref_point: np.ndarray
    runtime_sec: float
    recommended: dict[str, Evaluation] = field(default_factory=dict)
    diagnostics: list[str] = field(default_factory=list)


@dataclass
class ExactParetoResult:
    """Output returned by the exact Simplex (HiGHS) reference solver."""

    is_feasible: bool
    pareto_front: list[Evaluation]
    extremes: dict[str, Evaluation]
    ref_point: np.ndarray
    hypervolume: float
    spacing: float
    runtime_sec: float
    lp_solve_count: int
    diagnostics: list[str] = field(default_factory=list)


@dataclass
class ComparisonMetrics:
    """Comparison between MOMOA front and exact Simplex Pareto front."""

    is_both_feasible: bool
    momoa_hypervolume: float
    exact_hypervolume: float
    hypervolume_ratio: float
    momoa_spacing: float
    exact_spacing: float
    momoa_front_size: int
    exact_front_size: int
    mean_normalized_distance: float
    extreme_gaps_pct: dict[str, float]
    momoa_runtime_sec: float
    exact_runtime_sec: float


@dataclass
class BenchmarkSummary:
    """Aggregated statistics across K independent MOMOA runs."""

    n_runs: int
    feasible_runs: int
    hv_min: float
    hv_mean: float
    hv_max: float
    hv_std: float
    hv_ratio_mean: float | None
    spacing_mean: float
    front_size_mean: float
    runtime_mean_sec: float
    runs: list[MOMOAResult]
