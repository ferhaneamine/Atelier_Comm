"""Vectorized Linear Multi-Objective 4G/5G Continuous Knapsack problem evaluator."""

from __future__ import annotations

import numpy as np

from backend.models import Evaluation, ProblemConfig

FEASIBILITY_TOL = 1e-9


class NetworkProblem:
    """Encapsulates objective evaluation, bounds clipping, and hard constraints."""

    def __init__(self, config: ProblemConfig) -> None:
        self.config = config
        self.n_slices = len(config.slices)
        self.v = np.array([s.value for s in config.slices], dtype=np.float64)
        self.b = np.array([s.bandwidth for s in config.slices], dtype=np.float64)
        self.e = np.array([s.energy_co2 for s in config.slices], dtype=np.float64)
        self.q = np.array([s.qos_score for s in config.slices], dtype=np.float64)
        self.lb = np.array([s.lb for s in config.slices], dtype=np.float64)
        self.ub = np.array([s.ub for s in config.slices], dtype=np.float64)

        self.b_max = float(config.b_max)
        self.e_max = float(config.e_max)
        self.q_min = float(config.q_min)

    def check_necessary_feasibility(self) -> tuple[bool, list[str]]:
        """Check fast necessary bounds before invoking any solver."""
        issues: list[str] = []

        min_bw = float(np.dot(self.b, self.lb))
        if min_bw > self.b_max + FEASIBILITY_TOL:
            issues.append(
                f"Minimum SLA bandwidth ({min_bw:.2f} MHz) exceeds b_max ({self.b_max:.2f} MHz)."
            )

        min_co2 = float(np.dot(self.e, self.lb))
        if min_co2 > self.e_max + FEASIBILITY_TOL:
            issues.append(
                f"Minimum SLA CO2 ({min_co2:.2f} kg/h) exceeds e_max ({self.e_max:.2f} kg/h)."
            )

        max_qos = float(np.dot(self.q, self.ub))
        if max_qos + FEASIBILITY_TOL < self.q_min:
            issues.append(
                f"Maximum achievable QoS ({max_qos:.2f} pts) is below q_min ({self.q_min:.2f} pts)."
            )

        return len(issues) == 0, issues

    def clip(self, x: np.ndarray) -> np.ndarray:
        """Project vector or batch matrix strictly into [lb, ub]."""
        return np.clip(x, self.lb, self.ub)

    def repair_batch(self, X: np.ndarray) -> np.ndarray:
        """Proportional boundary repair onto active spectrum/CO2/QoS facets without altering feasible rows."""
        X_rep = self.clip(np.asarray(X, dtype=np.float64)).copy()
        b_min = float(np.dot(self.b, self.lb))
        e_min = float(np.dot(self.e, self.lb))

        bw = X_rep @ self.b
        env = X_rep @ self.e
        over_mask = (bw > self.b_max + FEASIBILITY_TOL) | (env > self.e_max + FEASIBILITY_TOL)
        if np.any(over_mask):
            rho_b = np.where(
                bw > self.b_max,
                (self.b_max - b_min) / np.maximum(bw - b_min, 1e-12),
                1.0,
            )
            rho_e = np.where(
                env > self.e_max,
                (self.e_max - e_min) / np.maximum(env - e_min, 1e-12),
                1.0,
            )
            rho = np.clip(np.minimum(rho_b, rho_e) * (1.0 - 1e-12), 0.0, 1.0)
            X_rep[over_mask] = self.lb + rho[over_mask, None] * (X_rep[over_mask] - self.lb)

        qual = X_rep @ self.q
        q_head = (self.ub - X_rep) @ self.q
        under_mask = (qual < self.q_min - FEASIBILITY_TOL) & (q_head > 1e-12)
        if np.any(under_mask):
            alpha = np.clip(
                ((self.q_min - qual) / np.maximum(q_head, 1e-12)) * (1.0 + 1e-12),
                0.0,
                1.0,
            )
            X_rep[under_mask] = X_rep[under_mask] + alpha[under_mask, None] * (
                self.ub - X_rep[under_mask]
            )

        return self.clip(X_rep)

    def evaluate(self, x: np.ndarray) -> Evaluation:
        """Evaluate a single continuous decision vector x of shape (n,)."""
        x_clipped = self.clip(np.asarray(x, dtype=np.float64))
        revenue = float(np.dot(self.v, x_clipped))
        quality = float(np.dot(self.q, x_clipped))
        environment = float(np.dot(self.e, x_clipped))
        bandwidth_used = float(np.dot(self.b, x_clipped))

        g_spec = max(0.0, (bandwidth_used - self.b_max) / self.b_max)
        g_env = max(0.0, (environment - self.e_max) / self.e_max)
        g_qual = max(0.0, (self.q_min - quality) / self.q_min) if self.q_min > 0 else 0.0

        total_violation = g_spec + g_env + g_qual
        is_feasible = total_violation <= FEASIBILITY_TOL

        return Evaluation(
            x=x_clipped,
            revenue=revenue,
            quality=quality,
            environment=environment,
            bandwidth_used=bandwidth_used,
            objectives_min=np.array([-revenue, -quality, environment], dtype=np.float64),
            violations=(g_spec, g_env, g_qual),
            total_violation=total_violation,
            is_feasible=is_feasible,
        )

    def evaluate_batch(self, X: np.ndarray) -> list[Evaluation]:
        """Vectorized evaluation of a population matrix X of shape (k, n)."""
        X_clipped = self.clip(np.asarray(X, dtype=np.float64))
        revenues = X_clipped @ self.v
        qualities = X_clipped @ self.q
        environments = X_clipped @ self.e
        bandwidths = X_clipped @ self.b

        g_specs = np.maximum(0.0, (bandwidths - self.b_max) / self.b_max)
        g_envs = np.maximum(0.0, (environments - self.e_max) / self.e_max)
        if self.q_min > 0:
            g_quals = np.maximum(0.0, (self.q_min - qualities) / self.q_min)
        else:
            g_quals = np.zeros_like(qualities)

        total_violations = g_specs + g_envs + g_quals
        results: list[Evaluation] = []
        for idx in range(X_clipped.shape[0]):
            rev = float(revenues[idx])
            qual = float(qualities[idx])
            env = float(environments[idx])
            tot_v = float(total_violations[idx])
            results.append(
                Evaluation(
                    x=X_clipped[idx].copy(),
                    revenue=rev,
                    quality=qual,
                    environment=env,
                    bandwidth_used=float(bandwidths[idx]),
                    objectives_min=np.array([-rev, -qual, env], dtype=np.float64),
                    violations=(float(g_specs[idx]), float(g_envs[idx]), float(g_quals[idx])),
                    total_violation=tot_v,
                    is_feasible=tot_v <= FEASIBILITY_TOL,
                )
            )
        return results
