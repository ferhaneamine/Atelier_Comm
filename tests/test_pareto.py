"""Unit tests for Deb dominance, Pareto extraction, crowding distance, 3D HV, and TOPSIS."""

from __future__ import annotations

import numpy as np
import pytest

from backend import (
    Evaluation,
    compute_hypervolume_3d,
    compute_spacing,
    crowding_distance,
    dominates_constrained,
    extract_non_dominated,
    prune_archive,
    select_profiles,
    select_topsis,
)


def _make_eval(
    rev: float,
    qual: float,
    env: float,
    violation: float = 0.0,
) -> Evaluation:
    return Evaluation(
        x=np.array([0.5]),
        revenue=rev,
        quality=qual,
        environment=env,
        bandwidth_used=50.0,
        objectives_min=np.array([-rev, -qual, env], dtype=np.float64),
        violations=(violation, 0.0, 0.0),
        total_violation=violation,
        is_feasible=violation <= 1e-9,
    )


def test_deb_constrained_dominance() -> None:
    feas_a = _make_eval(100.0, 200.0, 20.0, violation=0.0)
    feas_b = _make_eval(90.0, 190.0, 25.0, violation=0.0)   # Dominated by feas_a
    feas_c = _make_eval(120.0, 180.0, 30.0, violation=0.0)  # Trade-off with feas_a
    infeas_low = _make_eval(500.0, 500.0, 1.0, violation=0.05)
    infeas_high = _make_eval(600.0, 600.0, 1.0, violation=0.30)

    assert dominates_constrained(feas_a, feas_b)
    assert not dominates_constrained(feas_b, feas_a)
    assert not dominates_constrained(feas_a, feas_c)
    assert not dominates_constrained(feas_c, feas_a)
    assert dominates_constrained(feas_b, infeas_low)
    assert dominates_constrained(infeas_low, infeas_high)


def test_extract_non_dominated_crowding_and_pruning() -> None:
    p1 = _make_eval(100.0, 50.0, 10.0)
    p2 = _make_eval(80.0, 90.0, 10.0)
    p3 = _make_eval(90.0, 75.0, 10.0)
    p_dom = _make_eval(75.0, 70.0, 12.0)  # Dominated by p3
    p_inf = _make_eval(200.0, 200.0, 1.0, violation=0.2)

    front = extract_non_dominated([p1, p2, p3, p_dom, p_inf], feasible_only=True)
    assert len(front) == 3

    cd = crowding_distance(front)
    assert cd.shape == (3,)
    assert np.sum(np.isinf(cd)) >= 2

    pruned = prune_archive(front, max_size=2)
    assert len(pruned) == 2


def test_exact_hypervolume_3d_analytical() -> None:
    ref = np.array([0.0, 0.0, 10.0])

    # Single box: objs_min = (-4, -5, 6) -> lengths 4 * 5 * (10 - 6) = 80.
    p1 = _make_eval(4.0, 5.0, 6.0)
    assert pytest.approx(compute_hypervolume_3d([p1], ref)) == 80.0

    # Two overlapping boxes:
    # p1 = (-4, -5, 6), p2 = (-6, -3, 8)
    # z in [6, 8]: only p1 active -> area = 4*5 = 20, dz = 2 -> vol = 40
    # z in [8, 10]: p1 (-4,-5) and p2 (-6,-3) active -> union area = 4*5 + (6-4)*3 = 26, dz = 2 -> vol = 52
    # Total HV = 92.
    p2 = _make_eval(6.0, 3.0, 8.0)
    assert pytest.approx(compute_hypervolume_3d([p1, p2], ref)) == 92.0

    # Adding a dominated point and an outside-ref point should not change HV.
    p_dom = _make_eval(3.0, 4.0, 7.0)
    p_out = _make_eval(10.0, 10.0, 12.0)
    assert pytest.approx(compute_hypervolume_3d([p1, p2, p_dom, p_out], ref)) == 92.0


def test_spacing_topsis_and_profiles() -> None:
    p1 = _make_eval(150.0, 60.0, 25.0)
    p2 = _make_eval(120.0, 90.0, 15.0)
    p3 = _make_eval(90.0, 120.0, 8.0)

    sp = compute_spacing([p1, p2, p3])
    assert sp >= 0.0

    top = select_topsis([p1, p2, p3], weights=(0.34, 0.33, 0.33))
    assert top in (p1, p2, p3)

    profiles = select_profiles([p1, p2, p3])
    assert profiles["max_revenue"] == p1
    assert profiles["max_quality"] == p3
    assert profiles["min_co2"] == p3
    assert "balanced_topsis" in profiles
