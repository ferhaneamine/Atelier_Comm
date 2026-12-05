"""Preset 4G/5G Smart Network datasets, random generator, and CSV import/export."""

from __future__ import annotations

import csv
from pathlib import Path
import numpy as np

from backend.models import Evaluation, NetworkSlice, ProblemConfig


def preset_urban_8_slices() -> ProblemConfig:
    """Default workshop scenario: 8 heterogeneous 4G/5G network slices."""
    slices = (
        NetworkSlice("S1", "Emergency Calls (eCall)", "4G/5G", 95.0, 8.0, 3.5, 125.0, lb=0.85, ub=1.00, spectral_efficiency=4.5, min_rate_mbps=30.6, zone="Riyadh Central", antenna="ANT-RUH-01"),
        NetworkSlice("S2", "Real-Time Telemedicine", "5G NR", 150.0, 16.0, 8.0, 115.0, lb=0.65, ub=1.00, spectral_efficiency=6.5, min_rate_mbps=67.6, zone="Riyadh Central", antenna="ANT-RUH-01"),
        NetworkSlice("S3", "Connected Vehicles (V2X)", "5G NR", 135.0, 15.0, 8.5, 100.0, lb=0.50, ub=1.00, spectral_efficiency=6.0, min_rate_mbps=45.0, zone="Jeddah Corniche", antenna="ANT-JED-01"),
        NetworkSlice("S4", "Smart Grid & Industrial IoT", "4G/5G", 120.0, 14.0, 6.0, 95.0, lb=0.40, ub=1.00, spectral_efficiency=4.0, min_rate_mbps=22.4, zone="Jeddah Corniche", antenna="ANT-JED-01"),
        NetworkSlice("S5", "Video Conferencing Pro", "4G LTE", 115.0, 18.0, 11.0, 80.0, lb=0.25, ub=1.00, spectral_efficiency=3.5, min_rate_mbps=15.75, zone="Dammam Industrial", antenna="ANT-DMM-01"),
        NetworkSlice("S6", "Mobile Web & Data 4G", "4G LTE", 105.0, 20.0, 12.5, 65.0, lb=0.15, ub=1.00, spectral_efficiency=3.2, min_rate_mbps=9.6, zone="Dammam Industrial", antenna="ANT-DMM-01"),
        NetworkSlice("S7", "4K/8K Video Streaming", "5G NR", 165.0, 28.0, 21.0, 50.0, lb=0.00, ub=1.00, spectral_efficiency=7.0, min_rate_mbps=0.0, zone="Makkah Central", antenna="ANT-MAK-01"),
        NetworkSlice("S8", "Cloud Gaming & VR", "5G NR", 180.0, 26.0, 24.0, 45.0, lb=0.00, ub=1.00, spectral_efficiency=7.2, min_rate_mbps=0.0, zone="Makkah Central", antenna="ANT-MAK-01"),
    )
    return ProblemConfig(
        slices=slices,
        b_max=100.0,
        e_max=60.0,
        q_min=430.0,
        name="Urban 4G/5G (8 Slices)",
    )


def preset_smart_city_20_slices() -> ProblemConfig:
    """Medium-scale 20-slice Smart City benchmark demonstrating scalability."""
    rng = np.random.default_rng(2026)
    base_templates = [
        ("Emergency Telemetry", "4G/5G", 0.75, 1.0, 5.0),
        ("URLLC Surgery Link", "5G NR", 0.60, 1.0, 7.0),
        ("Autonomous Transit V2X", "5G NR", 0.45, 1.0, 6.5),
        ("Smart Water Sensors", "4G/5G", 0.35, 1.0, 3.8),
        ("Drone Inspection Feed", "5G NR", 0.20, 1.0, 6.0),
        ("Enterprise Cloud Sync", "4G LTE", 0.15, 1.0, 3.4),
        ("Mobile Banking & Auth", "4G LTE", 0.40, 1.0, 3.6),
        ("AR Tourism Guide", "5G NR", 0.00, 1.0, 6.8),
        ("Ultra-HD Broadcast", "5G NR", 0.00, 1.0, 7.2),
        ("Social Video Feed", "4G LTE", 0.00, 1.0, 3.1),
    ]
    slices: list[NetworkSlice] = []
    for idx in range(20):
        name, tech, lb, ub, eta = base_templates[idx % len(base_templates)]
        sector = "North" if idx < 10 else "South"
        bw = float(np.round(rng.uniform(8.0, 26.0), 1))
        # High-priority slices (higher lb) tend to have higher QoS and lower CO2 per MHz.
        qos = float(np.round(50.0 + 75.0 * lb + rng.uniform(5.0, 25.0), 1))
        co2 = float(np.round(bw * (0.85 - 0.45 * lb) + rng.uniform(1.0, 4.0), 1))
        val = float(np.round(bw * (5.2 + 2.5 * (1.0 - lb)) + rng.uniform(10.0, 35.0), 1))
        slices.append(
            NetworkSlice(
                slice_id=f"S{idx + 1}",
                name=f"{name} ({sector})",
                technology=tech,
                value=val,
                bandwidth=bw,
                energy_co2=co2,
                qos_score=qos,
                lb=lb,
                ub=ub,
                spectral_efficiency=eta,
                min_rate_mbps=round(lb * eta * bw, 2),
                zone=f"{sector} Sector",
                antenna=f"ANT-{sector[0]}-01",
            )
        )

    b_arr = np.array([s.bandwidth for s in slices])
    e_arr = np.array([s.energy_co2 for s in slices])
    q_arr = np.array([s.qos_score for s in slices])
    lb_arr = np.array([s.lb for s in slices])
    ub_arr = np.array([s.ub for s in slices])

    # Anchor at a strictly feasible interior compromise point (62% of span above lb).
    anchor = lb_arr + 0.62 * (ub_arr - lb_arr)
    return ProblemConfig(
        slices=tuple(slices),
        b_max=float(np.round(np.dot(b_arr, anchor) * 1.03, 1)),
        e_max=float(np.round(np.dot(e_arr, anchor) * 1.02, 1)),
        q_min=float(np.round(np.dot(q_arr, anchor) * 0.94, 1)),
        name="Smart City 4G/5G (20 Slices)",
    )


def preset_tight_green_scenario() -> ProblemConfig:
    """Stress scenario with strict CO2 ceiling and high QoS floor."""
    base = preset_urban_8_slices()
    return ProblemConfig(
        slices=base.slices,
        b_max=92.0,
        e_max=49.5,
        q_min=465.0,
        name="Tight Green & High-QoS Stress (8 Slices)",
    )


def generate_random_problem(
    n_slices: int = 12,
    seed: int = 42,
    tightness: float = 0.65,
    name: str | None = None,
) -> ProblemConfig:
    """Generate a guaranteed-feasible random Smart 4G/5G problem instance."""
    if n_slices < 2:
        raise ValueError("n_slices must be >= 2")
    if not (0.15 <= tightness <= 0.95):
        raise ValueError("tightness must be in [0.15, 0.95]")

    rng = np.random.default_rng(seed)
    techs = ("4G LTE", "5G NR", "4G/5G")
    zone_pool = (
        ("Riyadh Central", "ANT-RUH-01"),
        ("Jeddah Corniche", "ANT-JED-01"),
        ("Dammam Industrial", "ANT-DMM-01"),
    )
    slices: list[NetworkSlice] = []
    for i in range(n_slices):
        tech = techs[int(rng.integers(0, len(techs)))]
        lb = float(np.round(rng.choice([0.0, 0.15, 0.30, 0.50, 0.70]), 2))
        ub = 1.0
        bw = float(np.round(rng.uniform(8.0, 30.0), 1))
        eta = 6.5 if tech == "5G NR" else (3.4 if tech == "4G LTE" else 4.5)
        # Create natural trade-off: high-revenue slices consume more CO2 and offer lower QoS.
        qos = float(np.round(rng.uniform(40.0, 120.0) + 25.0 * lb, 1))
        co2 = float(np.round(bw * rng.uniform(0.45, 0.95), 1))
        val = float(np.round(bw * rng.uniform(4.5, 8.0) + co2 * 1.4, 1))
        zone, antenna = zone_pool[i % len(zone_pool)]
        slices.append(
            NetworkSlice(
                slice_id=f"S{i + 1}",
                name=f"Slice {i + 1}",
                technology=tech,
                value=val,
                bandwidth=bw,
                energy_co2=co2,
                qos_score=qos,
                lb=lb,
                ub=ub,
                spectral_efficiency=eta,
                min_rate_mbps=round(lb * eta * bw, 2),
                zone=zone,
                antenna=antenna,
            )
        )

    b_arr = np.array([s.bandwidth for s in slices])
    e_arr = np.array([s.energy_co2 for s in slices])
    q_arr = np.array([s.qos_score for s in slices])
    lb_arr = np.array([s.lb for s in slices])
    ub_arr = np.array([s.ub for s in slices])

    # Anchor x_anchor guarantees at least one strictly feasible point exists.
    x_anchor = lb_arr + tightness * (ub_arr - lb_arr)
    b_max = float(np.round(np.dot(b_arr, x_anchor) * 1.05, 2))
    e_max = float(np.round(np.dot(e_arr, x_anchor) * 1.05, 2))
    q_min = float(np.round(np.dot(q_arr, x_anchor) * 0.95, 2))

    return ProblemConfig(
        slices=tuple(slices),
        b_max=b_max,
        e_max=e_max,
        q_min=q_min,
        name=name or f"Random 4G/5G ({n_slices} Slices, seed={seed})",
    )


def load_slices_from_csv(path: str | Path) -> tuple[NetworkSlice, ...]:
    """Load network slices from a CSV file."""
    slices: list[NetworkSlice] = []
    with Path(path).open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        for idx, row in enumerate(reader, start=1):
            slices.append(
                NetworkSlice(
                    slice_id=row.get("slice_id") or f"S{idx}",
                    name=row["name"],
                    technology=row.get("technology", "4G/5G"),
                    value=float(row["value"]),
                    bandwidth=float(row["bandwidth"]),
                    energy_co2=float(row["energy_co2"]),
                    qos_score=float(row["qos_score"]),
                    lb=float(row.get("lb", 0.0)),
                    ub=float(row.get("ub", 1.0)),
                    spectral_efficiency=float(row.get("spectral_efficiency", 1.0)),
                    min_rate_mbps=float(row.get("min_rate_mbps", 0.0)),
                )
            )
    return tuple(slices)


def export_front_to_csv(
    front: list[Evaluation],
    slices: tuple[NetworkSlice, ...],
    path: str | Path,
) -> Path:
    """Export a Pareto front (objectives, constraint usage, and continuous allocations) to CSV."""
    out_path = Path(path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    headers = [
        "solution_idx",
        "revenue",
        "quality",
        "environment_co2",
        "bandwidth_used",
        "is_feasible",
        *[f"x_{s.slice_id}" for s in slices],
    ]
    with out_path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(headers)
        for idx, ev in enumerate(front, start=1):
            writer.writerow(
                [
                    idx,
                    round(ev.revenue, 6),
                    round(ev.quality, 6),
                    round(ev.environment, 6),
                    round(ev.bandwidth_used, 6),
                    ev.is_feasible,
                    *[round(float(val), 6) for val in ev.x],
                ]
            )
    return out_path
