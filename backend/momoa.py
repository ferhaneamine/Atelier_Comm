"""Multi-Objective Mother Optimization Algorithm (MOMOA) for continuous 4G/5G allocation."""

from __future__ import annotations

import time
import numpy as np

from backend.models import Evaluation, MOMOAConfig, MOMOAResult
from backend.pareto import (
    DOMINANCE_TOL,
    compute_hypervolume_3d,
    compute_spacing,
    crowding_distance,
    dominates_constrained,
    extract_non_dominated,
    prune_archive,
    select_profiles,
)
from backend.problem import NetworkProblem


def _default_ref_point(problem: NetworkProblem) -> np.ndarray:
    """Construct a conservative reference point in minimization space (-f1, -f2, f3)."""
    min_rev = float(np.dot(problem.v, problem.lb))
    max_rev = float(np.dot(problem.v, problem.ub))
    min_qual = max(problem.q_min, float(np.dot(problem.q, problem.lb)))
    max_qual = float(np.dot(problem.q, problem.ub))

    margin_rev = max(1.0, 0.05 * (max_rev - min_rev))
    margin_qual = max(1.0, 0.05 * (max_qual - min_qual))
    margin_env = max(0.5, 0.05 * problem.e_max)

    return np.array(
        [-(min_rev - margin_rev), -(min_qual - margin_qual), problem.e_max + margin_env],
        dtype=np.float64,
    )


def _select_mother_vectors(
    archive: list[Evaluation],
    pop: list[Evaluation],
    rng: np.random.Generator,
) -> np.ndarray:
    """Select one Mother vector M per population member using crowding-distance tournament."""
    n_pop = len(pop)
    n_dim = pop[0].x.shape[0]
    mothers = np.empty((n_pop, n_dim), dtype=np.float64)

    if not archive:
        best_infeasible = min(pop, key=lambda ev: ev.total_violation)
        mothers[:] = best_infeasible.x
        return mothers

    m_arch = len(archive)
    if m_arch == 1:
        mothers[:] = archive[0].x
        return mothers

    cd = crowding_distance(archive)
    idx_a = rng.integers(0, m_arch, size=n_pop)
    idx_b = rng.integers(0, m_arch, size=n_pop)
    for k in range(n_pop):
        a, b = int(idx_a[k]), int(idx_b[k])
        if cd[a] > cd[b]:
            chosen = a
        elif cd[b] > cd[a]:
            chosen = b
        else:
            chosen = a if rng.random() < 0.5 else b
        mothers[k] = archive[chosen].x
    return mothers


def _constrained_dominance_matrix(pop: list[Evaluation]) -> np.ndarray:
    """Return (N, N) boolean matrix where entry [k, m] is True iff pop[k] dominates pop[m]."""
    feas = np.array([ev.is_feasible for ev in pop], dtype=bool)
    viols = np.array([ev.total_violation for ev in pop], dtype=np.float64)
    objs = np.vstack([ev.objectives_min for ev in pop])

    feas_beats_infeas = feas[:, None] & (~feas[None, :])
    both_infeas = (~feas[:, None]) & (~feas[None, :])
    infeas_better = both_infeas & (viols[:, None] < viols[None, :] - 1e-12)

    both_feas = feas[:, None] & feas[None, :]
    le = np.all(objs[:, None, :] <= objs[None, :, :] + DOMINANCE_TOL, axis=2)
    lt = np.any(objs[:, None, :] < objs[None, :, :] - DOMINANCE_TOL, axis=2)
    pareto_better = both_feas & le & lt

    dom = feas_beats_infeas | infeas_better | pareto_better
    np.fill_diagonal(dom, False)
    return dom


def _accept_trial(
    current: Evaluation,
    trial: Evaluation,
    rng: np.random.Generator,
    accept_nondominated_prob: float,
) -> Evaluation:
    """Update individual position via Deb constrained dominance + diversity tie-break."""
    if dominates_constrained(trial, current):
        return trial
    if dominates_constrained(current, trial):
        return current
    if trial.is_feasible and current.is_feasible and rng.random() < accept_nondominated_prob:
        return trial
    return current


def run_momoa(
    problem: NetworkProblem,
    config: MOMOAConfig | None = None,
    ref_point: np.ndarray | None = None,
) -> MOMOAResult:
    """Execute Multi-Objective Mother Optimization Algorithm (Education, Advice, Upbringing)."""
    t_start = time.perf_counter()
    cfg = config or MOMOAConfig()
    rng = np.random.default_rng(cfg.seed)
    hv_ref = _default_ref_point(problem) if ref_point is None else np.asarray(ref_point, dtype=np.float64)

    pre_ok, diagnostics = problem.check_necessary_feasibility()
    if not pre_ok:
        return MOMOAResult(
            is_feasible=False,
            pareto_front=[],
            best_infeasible=problem.evaluate(problem.lb),
            hypervolume_history=[],
            feasible_ratio_history=[],
            archive_size_history=[],
            spacing=0.0,
            hypervolume=0.0,
            ref_point=hv_ref,
            runtime_sec=time.perf_counter() - t_start,
            recommended={},
            diagnostics=diagnostics,
        )

    n_pop = cfg.pop_size
    n_dim = problem.n_slices
    span = problem.ub - problem.lb
    half_pop = n_pop // 2

    # Initialization: uniform continuous vectors inside [lb, ub] with boundary repair.
    X_init = problem.repair_batch(rng.uniform(problem.lb, problem.ub, size=(n_pop, n_dim)))
    pop = problem.evaluate_batch(X_init)
    archive = prune_archive(extract_non_dominated(pop, feasible_only=True), cfg.archive_size)

    hv_history: list[float] = []
    feasible_ratio_history: list[float] = []
    archive_size_history: list[int] = []

    for iteration in range(1, cfg.max_iter + 1):
        feasible_pool: list[Evaluation] = []

        # --- Phase 1: Education (Global Exploration guided by Mother M from Archive) ---
        X_curr = np.vstack([ev.x for ev in pop])
        M_mat = _select_mother_vectors(archive, pop, rng)
        r1 = rng.random((n_pop, n_dim))
        I1 = rng.integers(1, 3, size=(n_pop, n_dim))
        X_p1 = problem.repair_batch(X_curr + r1 * (M_mat - I1 * X_curr))
        evals_p1 = problem.evaluate_batch(X_p1)

        for k in range(n_pop):
            if evals_p1[k].is_feasible:
                feasible_pool.append(evals_p1[k])
            pop[k] = _accept_trial(pop[k], evals_p1[k], rng, cfg.accept_nondominated_prob)

        # --- Phase 2: Advice (Exploration moving away from Bad Behavior SBB_k) ---
        X_curr = np.vstack([ev.x for ev in pop])
        dom_mat = _constrained_dominance_matrix(pop)
        active_indices: list[int] = []
        sbb_vectors: list[np.ndarray] = []

        for k in range(n_pop):
            bad_behaviors = np.flatnonzero(dom_mat[k])
            if bad_behaviors.size > 0:
                chosen_m = int(bad_behaviors[int(rng.integers(0, bad_behaviors.size))])
                active_indices.append(k)
                sbb_vectors.append(pop[chosen_m].x)

        if active_indices:
            X_act = X_curr[active_indices]
            SBB_mat = np.vstack(sbb_vectors)
            r2 = rng.random((len(active_indices), n_dim))
            I2 = rng.integers(1, 3, size=(len(active_indices), n_dim))
            X_p2 = problem.repair_batch(X_act + r2 * (X_act - I2 * SBB_mat))
            evals_p2 = problem.evaluate_batch(X_p2)

            for pos, k in enumerate(active_indices):
                if evals_p2[pos].is_feasible:
                    feasible_pool.append(evals_p2[pos])
                pop[k] = _accept_trial(pop[k], evals_p2[pos], rng, cfg.accept_nondominated_prob)

        # --- Phase 3: Upbringing (Local Exploitation + Archive-guided sparse Upbringing) ---
        X_curr = np.vstack([ev.x for ev in pop])
        r3 = rng.random((n_pop, n_dim))
        X_p3 = np.empty_like(X_curr)
        X_p3[:half_pop] = X_curr[:half_pop] + (1.0 - 2.0 * r3[:half_pop]) * (span / float(iteration))
        if half_pop < n_pop:
            M_p3 = _select_mother_vectors(archive, pop, rng)[half_pop:]
            sparse_mask = np.zeros((n_pop - half_pop, n_dim), dtype=bool)
            max_k = min(2, n_dim)
            for row_idx in range(n_pop - half_pop):
                k_dims = int(rng.integers(1, max_k + 1))
                cols = rng.choice(n_dim, size=k_dims, replace=False)
                sparse_mask[row_idx, cols] = True
            delta_arch = (1.0 - 2.0 * r3[half_pop:]) * (span / float(np.sqrt(iteration)))
            delta_arch *= sparse_mask
            X_p3[half_pop:] = M_p3 + delta_arch

        X_p3 = problem.repair_batch(X_p3)
        evals_p3 = problem.evaluate_batch(X_p3)

        for k in range(n_pop):
            if evals_p3[k].is_feasible:
                feasible_pool.append(evals_p3[k])
            pop[k] = _accept_trial(pop[k], evals_p3[k], rng, cfg.accept_nondominated_prob)

        # --- External Pareto Archive Update ---
        if feasible_pool:
            merged = archive + feasible_pool
            archive = prune_archive(
                extract_non_dominated(merged, feasible_only=True),
                cfg.archive_size,
            )

        # --- Iteration Metrics ---
        hv_history.append(compute_hypervolume_3d(archive, hv_ref))
        feasible_ratio_history.append(sum(1 for ev in pop if ev.is_feasible) / float(n_pop))
        archive_size_history.append(len(archive))

    is_feasible = len(archive) > 0
    best_infeasible = None if is_feasible else min(pop, key=lambda ev: ev.total_violation)
    final_hv = hv_history[-1] if hv_history else 0.0
    final_spacing = compute_spacing(archive)
    recommended = select_profiles(archive) if is_feasible else {}

    if not is_feasible:
        diagnostics.append(
            "No feasible solution found within max_iter. Constraints may be infeasible or very tight."
        )

    return MOMOAResult(
        is_feasible=is_feasible,
        pareto_front=archive,
        best_infeasible=best_infeasible,
        hypervolume_history=hv_history,
        feasible_ratio_history=feasible_ratio_history,
        archive_size_history=archive_size_history,
        spacing=final_spacing,
        hypervolume=final_hv,
        ref_point=hv_ref,
        runtime_sec=time.perf_counter() - t_start,
        recommended=recommended,
        diagnostics=diagnostics,
    )
