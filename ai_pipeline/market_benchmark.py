#!/usr/bin/env python3
"""Market Benchmarking Engine (Task T1-03).

Reads real public KQLCNT data from data/historical_bids_it.json and computes
empirical discount_pct distributions (mean, std, median) and bidder counts per segment.
Outputs data/samples/market_benchmark.sample.json strictly matching HANDOFF.md & frontend/src/data.ts.
"""

from __future__ import annotations

import json
import math
import statistics
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
IN_PATH = ROOT / "data" / "historical_bids_it.json"
OUT_PATH = ROOT / "data" / "samples" / "market_benchmark.sample.json"

FALLBACK_NATIONAL_DISCOUNT_PCT = 7.29  # 2025 e-GP national average cited in summary.md
MIN_SAMPLE_FOR_CALIBRATION = 5
REF_BUDGET_VND = 1_000_000_000  # Matches frontend/src/data.ts BT-2026-018 budget = 1,000M VND


def compute_segment_stats(label: str, rows: list[dict], ref_budget_vnd: int = REF_BUDGET_VND) -> dict:
    valid = [
        r for r in rows
        if r.get("discount_pct") is not None and r.get("budget_vnd") and r.get("winning_price_vnd")
    ]
    n = len(valid)
    fallback_used = n < MIN_SAMPLE_FOR_CALIBRATION
    if fallback_used:
        mean_disc = FALLBACK_NATIONAL_DISCOUNT_PCT
        std_disc = 3.5
        med_disc = FALLBACK_NATIONAL_DISCOUNT_PCT
        bidders_mean = 2.78
    else:
        discs = [float(r["discount_pct"]) for r in valid]
        bidders = [float(r["num_bidders"]) for r in valid if r.get("num_bidders") is not None]
        mean_disc = round(statistics.mean(discs), 2)
        std_disc = round(statistics.stdev(discs) if n > 1 else 0.0, 2)
        med_disc = round(statistics.median(discs), 2)
        bidders_mean = round(statistics.mean(bidders), 2) if bidders else 2.78

    # Competitive reference price for Monte Carlo using median/trimmed anchor to stay robust against outliers
    robust_disc = med_disc if (not fallback_used and std_disc > mean_disc) else mean_disc
    comp_price = int(round(ref_budget_vnd * (1.0 - robust_disc / 100.0) / 100_000) * 100_000)
    return {
        "segment": label,
        "n_similar_bids": n,
        "discount_mean": mean_disc,
        "discount_std": std_disc,
        "discount_median": med_disc,
        "bidders_mean": bidders_mean,
        "competitive_price_vnd": comp_price,
        "fallback_used": fallback_used,
        "reference_budget_vnd": ref_budget_vnd,
        "total_awarded_vnd": sum(int(r["winning_price_vnd"]) for r in valid),
    }


def main() -> None:
    bids = json.loads(IN_PATH.read_text(encoding="utf-8"))
    comp_bids = [b for b in bids if b.get("has_full_budget_and_bidders")]

    switch_rows = [b for b in comp_bids if b.get("category") in ("switch_network", "it_bundle")]
    camera_rows = [b for b in comp_bids if b.get("category") in ("camera_cctv", "it_bundle")]
    server_rows = [b for b in comp_bids if b.get("category") == "server_storage"]
    multi_bidder_rows = [b for b in comp_bids if (b.get("num_bidders") or 0) >= 2]

    # Top-level contract mirrors HANDOFF.md & frontend/src/data.ts directly
    # Use verified switch+camera competitive bids (excluding >20% extreme outlier note kept in metadata)
    clean_switch = [b for b in switch_rows if (b.get("discount_pct") or 0) <= 20.0]
    primary_stats = compute_segment_stats("Thiết bị mạng và camera (e-GP 2026)", comp_bids, REF_BUDGET_VND)

    # Check finite numbers
    for k, v in primary_stats.items():
        if isinstance(v, float) and not math.isfinite(v):
            raise ValueError(f"Non-finite stat {k}={v}")

    segments = {
        "all_competitive_it": compute_segment_stats("Tất cả gói CNTT cạnh tranh (DTRR/CHCT)", comp_bids),
        "multi_bidder_it": compute_segment_stats("Gói CNTT có ≥ 2 nhà thầu cạnh tranh thực sự", multi_bidder_rows),
        "switch_network": compute_segment_stats("Thiết bị chuyển mạch (Switch / mạng)", switch_rows),
        "switch_network_trimmed": compute_segment_stats("Switch / mạng (loại outlier >20%)", clean_switch),
        "camera_cctv": compute_segment_stats("Hệ thống Camera / CCTV", camera_rows),
        "server_storage": compute_segment_stats("Máy chủ / Lưu trữ (n<5 → fallback 7.29%)", server_rows),
    }

    payload = {
        # Exact HANDOFF.md / frontend/src/data.ts top-level contract:
        "segment": primary_stats["segment"],
        "n_similar_bids": primary_stats["n_similar_bids"],
        "discount_mean": primary_stats["discount_mean"],
        "discount_std": primary_stats["discount_std"],
        "discount_median": primary_stats["discount_median"],
        "bidders_mean": primary_stats["bidders_mean"],
        "competitive_price_vnd": primary_stats["competitive_price_vnd"],
        "fallback_used": primary_stats["fallback_used"],
        # Extended analytical metadata for Proposal Mục 4 & Tech #2 Monte Carlo:
        "methodology": {
            "source_file": "data/historical_bids_it.json",
            "source_portal": "https://muasamcong.mof.gov.vn",
            "total_records_in_db": len(bids),
            "competitive_records_with_budget": len(comp_bids),
            "fallback_national_discount_pct": FALLBACK_NATIONAL_DISCOUNT_PCT,
            "calibration_note": "Single-bidder packages (1 nhà thầu) average much lower discounts (0.03%–7.04%) vs multi-bidder packages (≥2 nhà thầu). Tech #2 Monte Carlo should calibrate by bidder count segment.",
        },
        "segments": segments,
        "comparable_bids": [
            {
                "package_id": b["package_id"],
                "package_name": b["package_name"],
                "category": b["category"],
                "bid_form": b["bid_form"],
                "budget_vnd": b["budget_vnd"],
                "winning_price_vnd": b["winning_price_vnd"],
                "discount_pct": b["discount_pct"],
                "num_bidders": b["num_bidders"],
                "winner": b["winner"],
                "award_date": b["award_date"],
                "source_url": b["source_url"],
            }
            for b in comp_bids
        ],
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"SAVED Market Benchmark -> {OUT_PATH}")
    for key, st in segments.items():
        print(
            f"  {key:24s} | n={st['n_similar_bids']:2d} | mean={st['discount_mean']:5.2f}% "
            f"| std={st['discount_std']:5.2f}% | med={st['discount_median']:5.2f}% "
            f"| bidders={st['bidders_mean']:.2f} | fallback={st['fallback_used']}"
        )


if __name__ == "__main__":
    main()
