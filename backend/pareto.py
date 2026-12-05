"""Multi-objective Pareto dominance, archive management, quality metrics, and TOPSIS."""

from __future__ import annotations

import numpy as np

from backend.models import Evaluation

DOMINANCE_TOL = 1e-10


def dominates_objectives(obj_a: np.ndarray, obj_b: np.ndarray) -> bool:
    """Return True iff minimization vector obj_a Pareto-dominates obj_b."""
    if obj_a.shape == (3,) and obj_b.shape == (3,):
        a0, a1, a2 = float(obj_a[0]), float(obj_a[1]), float(obj_a[2])
        b0, b1, b2 = float(obj_b[0]), float(obj_b[1]), float(obj_b[2])
        return (
            a0 <= b0 + DOMINANCE_TOL
            and a1 <= b1 + DOMINANCE_TOL
            and a2 <= b2 + DOMINANCE_TOL
            and (a0 < b0 - DOMINANCE_TOL or a1 < b1 - DOMINANCE_TOL or a2 < b2 - DOMINANCE_TOL)
        )
    le = bool(np.all(obj_a <= obj_b + DOMINANCE_TOL))
    lt = bool(np.any(obj_a < obj_b - DOMINANCE_TOL))
    return le and lt


def dominates_constrained(a: Evaluation, b: Evaluation) -> bool:
    """Deb's constrained Pareto dominance between two evaluated candidates."""
    if a.is_feasible and not b.is_feasible:
        return True
    if not a.is_feasible and b.is_feasible:
        return False
    if not a.is_feasible and not b.is_feasible:
        return a.total_violation < b.total_violation - 1e-12
    return dominates_objectives(a.objectives_min, b.objectives_min)


def extract_non_dominated(
    candidates: list[Evaluation],
    feasible_only: bool = True,
    dedup_tol: float = 1e-6,
) -> list[Evaluation]:
    """Return mutually non-dominated evaluations (deduplicated in objective space)."""
    pool = [c for c in candidates if c.is_feasible] if feasible_only else list(candidates)
    if not pool:
        return []

    objs = np.vstack([c.objectives_min for c in pool])
    # Vectorized dominance matrix: dom[j, i] is True iff j Pareto-dominates i.
    le = np.all(objs[:, None, :] <= objs[None, :, :] + DOMINANCE_TOL, axis=2)
    lt = np.any(objs[:, None, :] < objs[None, :, :] - DOMINANCE_TOL, axis=2)
    dom = le & lt
    np.fill_diagonal(dom, False)
    is_dominated = np.any(dom, axis=0)

    front = [pool[i] for i in range(len(pool)) if not is_dominated[i]]
    front.sort(key=lambda ev: (-ev.revenue, -ev.quality, ev.environment))

    # Deduplicate near-identical objective vectors; front is sorted by descending revenue.
    deduped: list[Evaluation] = []
    tol_sq = dedup_tol * dedup_tol
    for ev in front:
        is_dup = False
        for kept in reversed(deduped):
            if kept.revenue - ev.revenue > dedup_tol:
                break
            d0 = ev.revenue - kept.revenue
            d1 = ev.quality - kept.quality
            d2 = ev.environment - kept.environment
            if (d0 * d0 + d1 * d1 + d2 * d2) <= tol_sq:
                is_dup = True
                break
        if not is_dup:
            deduped.append(ev)
    return deduped


def crowding_distance(front: list[Evaluation]) -> np.ndarray:
    """Compute NSGA-II crowding distance on normalized 3D objectives."""
    m = len(front)
    if m == 0:
        return np.array([], dtype=np.float64)
    if m <= 2:
        return np.full(m, np.inf, dtype=np.float64)

    objs = np.vstack([ev.objectives_min for ev in front])
    distances = np.zeros(m, dtype=np.float64)
    n_obj = objs.shape[1]

    for obj_idx in range(n_obj):
        order = np.argsort(objs[:, obj_idx], kind="mergesort")
        distances[order[0]] = np.inf
        distances[order[-1]] = np.inf

        f_min = objs[order[0], obj_idx]
        f_max = objs[order[-1], obj_idx]
        span = f_max - f_min
        if span <= 1e-12:
            continue

        for pos in range(1, m - 1):
            if np.isfinite(distances[order[pos]]):
                delta = (objs[order[pos + 1], obj_idx] - objs[order[pos - 1], obj_idx]) / span
                distances[order[pos]] += float(delta)

    return distances


def prune_archive(archive: list[Evaluation], max_size: int) -> list[Evaluation]:
    """Prune Pareto archive to max_size via one-shot crowding-distance truncation."""
    if len(archive) <= max_size:
        return list(archive)
    cd = crowding_distance(archive)
    top_indices = np.argsort(-cd, kind="mergesort")[:max_size]
    return [archive[int(i)] for i in top_indices]


def _hypervolume_2d(points_2d: np.ndarray, ref_2d: np.ndarray) -> float:
    """Exact 2D hypervolume for minimization points strictly below ref_2d."""
    if points_2d.shape[0] == 0:
        return 0.0
    order = np.lexsort((points_2d[:, 1], points_2d[:, 0]))
    sorted_pts = points_2d[order]

    area = 0.0
    best_y = float(ref_2d[1])
    r_x = float(ref_2d[0])
    for x, y in sorted_pts:
        if y < best_y:
            area += (r_x - float(x)) * (best_y - float(y))
            best_y = float(y)
    return area


def compute_hypervolume_3d(front: list[Evaluation], ref_point: np.ndarray) -> float:
    """Exact 3D hypervolume indicator for minimization objectives_min = (-f1, -f2, f3)."""
    if not front:
        return 0.0

    ref = np.asarray(ref_point, dtype=np.float64)
    objs = np.vstack([ev.objectives_min for ev in front])
    valid_mask = np.all(objs < ref - 1e-12, axis=1)
    pts = objs[valid_mask]
    if pts.shape[0] == 0:
        return 0.0

    # Ensure 3D non-dominance so the z3-sweep is exact (vectorized).
    le = np.all(pts[:, None, :] <= pts[None, :, :] + DOMINANCE_TOL, axis=2)
    lt = np.any(pts[:, None, :] < pts[None, :, :] - DOMINANCE_TOL, axis=2)
    dom = le & lt
    np.fill_diagonal(dom, False)
    pts = pts[~np.any(dom, axis=0)]

    order_z = np.argsort(pts[:, 2], kind="mergesort")
    pts_sorted = pts[order_z]
    m = pts_sorted.shape[0]

    hv = 0.0
    for k in range(m):
        z_next = float(pts_sorted[k + 1, 2]) if k + 1 < m else float(ref[2])
        dz = z_next - float(pts_sorted[k, 2])
        if dz > 0.0:
            area_2d = _hypervolume_2d(pts_sorted[: k + 1, :2], ref[:2])
            hv += area_2d * dz
    return float(hv)


def compute_spacing(front: list[Evaluation]) -> float:
    """Schott's spacing metric (lower means more uniformly distributed front)."""
    if len(front) < 2:
        return 0.0
    objs = np.vstack([ev.objectives_min for ev in front])
    mins = objs.min(axis=0)
    maxs = objs.max(axis=0)
    spans = np.where((maxs - mins) > 1e-12, maxs - mins, 1.0)
    norm_objs = (objs - mins) / spans

    diff = norm_objs[:, None, :] - norm_objs[None, :, :]
    dist_matrix = np.linalg.norm(diff, axis=2)
    np.fill_diagonal(dist_matrix, np.inf)
    d_min = dist_matrix.min(axis=1)
    d_mean = float(np.mean(d_min))
    return float(np.sqrt(np.mean((d_min - d_mean) ** 2)))


def select_topsis(
    front: list[Evaluation],
    weights: tuple[float, float, float] = (0.34, 0.33, 0.33),
) -> Evaluation:
    """Select the best compromise solution from a Pareto front using weighted TOPSIS."""
    if not front:
        raise ValueError("Cannot select TOPSIS solution from an empty front.")
    if len(front) == 1:
        return front[0]

    w = np.asarray(weights, dtype=np.float64)
    if np.any(w < 0) or np.sum(w) <= 0:
        raise ValueError(f"weights must be non-negative with positive sum, got {weights}")
    w = w / np.sum(w)

    objs = np.vstack([ev.objectives_min for ev in front])
    norms = np.linalg.norm(objs, axis=0)
    norms = np.where(norms > 1e-12, norms, 1.0)
    weighted = (objs / norms) * w

    ideal_best = weighted.min(axis=0)
    ideal_worst = weighted.max(axis=0)

    dist_best = np.linalg.norm(weighted - ideal_best, axis=1)
    dist_worst = np.linalg.norm(weighted - ideal_worst, axis=1)
    denom = dist_best + dist_worst
    closeness = np.where(denom > 1e-12, dist_worst / denom, 0.5)
    best_idx = int(np.argmax(closeness))
    return front[best_idx]


def select_profiles(front: list[Evaluation]) -> dict[str, Evaluation]:
    """Return representative operator decision profiles from the Pareto front."""
    if not front:
        return {}
    return {
        "balanced_topsis": select_topsis(front, (0.34, 0.33, 0.33)),
        "max_revenue": max(front, key=lambda ev: (ev.revenue, ev.quality, -ev.environment)),
        "max_quality": max(front, key=lambda ev: (ev.quality, ev.revenue, -ev.environment)),
        "min_co2": min(front, key=lambda ev: (ev.environment, -ev.revenue, -ev.quality)),
    }
