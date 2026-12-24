#!/usr/bin/env python3
"""Lọc cấu hình theo Pareto và nêu ba kịch bản giá chào mẫu (Tech #2).

Phạm vi trung thực: biên Pareto ở đây có 2 cấu hình không bị trội (xét giá vốn và điểm kỹ thuật),
ba mức giá chào là kịch bản mẫu do nhóm đặt, không tự sinh. Ngưỡng 70% là ngưỡng của kịch bản chấm điểm,
phương pháp và điểm tối thiểu thật phải đọc từ E-HSMT của từng gói.
"""

from __future__ import annotations

import sys
from typing import Any

try:
    from backend.common import AS_OF, DATA_DIR, SAMPLES_DIR, dump_json, load_json
except ImportError:  # pragma: no cover
    sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent.parent))
    from backend.common import AS_OF, DATA_DIR, SAMPLES_DIR, dump_json, load_json

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

OUT_PATH = SAMPLES_DIR / "pareto_tiers.sample.json"
TCO_PATH = SAMPLES_DIR / "tco_optimization.sample.json"
CONFIG_PATH = DATA_DIR / "pareto_config.json"
BENCHMARK_PATH = __import__("pathlib").Path(__file__).resolve().parent.parent / "data" / "samples" / "market_benchmark.sample.json"


def is_dominated(candidate: dict[str, Any], others: list[dict[str, Any]]) -> bool:
    """Bị trội khi có cấu hình khác không đắt hơn, không kém điểm kỹ thuật và hơn ít nhất một mặt."""
    for o in others:
        if o["id"] == candidate["id"]:
            continue
        no_worse = o["cost_vnd"] <= candidate["cost_vnd"] and o["tech_score"] >= candidate["tech_score"]
        better = o["cost_vnd"] < candidate["cost_vnd"] or o["tech_score"] > candidate["tech_score"]
        if no_worse and better:
            return True
    return False


def run_pareto_optimizer(tco: dict[str, Any] | None = None, config: dict[str, Any] | None = None,
                         benchmark: dict[str, Any] | None = None) -> dict[str, Any]:
    tco = tco if tco is not None else load_json(TCO_PATH)
    config = config if config is not None else load_json(CONFIG_PATH)
    benchmark = benchmark if benchmark is not None else load_json(BENCHMARK_PATH)
    opt_cost = int(tco["optimized_cost_vnd"])
    base_cost = int(tco["baseline_cost_vnd"])
    if tco.get("status") != "ok" or min(opt_cost, base_cost) <= 0:
        raise ValueError("Thiếu giá vốn hợp lệ.")
    threshold = float(config["min_tech_threshold"])

    candidates = []
    for c in config["candidates"]:
        delta = int(c["delta_vs_optimized_vnd"])
        candidates.append({
            "id": c["id"], "label": c["label"], "cost_vnd": opt_cost + delta, "extra_cost_vnd": delta,
            "tech_score": c["tech_score"], "delivery_days": c["delivery_days"],
            "warranty_risk_score": c["warranty_risk_score"],
            "meets_100pct_mandatory_specs": c["meets_100pct_mandatory_specs"],
        })
    if len({c["id"] for c in candidates}) != len(candidates) or any(c["cost_vnd"] <= 0 for c in candidates):
        raise ValueError("Mã cấu hình bị lặp hoặc giá vốn không hợp lệ.")
    rejected = [c for c in candidates if (not c["meets_100pct_mandatory_specs"]) or c["tech_score"] < threshold]
    feasible = [c for c in candidates if c["meets_100pct_mandatory_specs"] and c["tech_score"] >= threshold]
    frontier = [{**c, "pareto_optimal": True} for c in feasible if not is_dominated(c, feasible)]
    dominated = [{**c, "pareto_optimal": False} for c in feasible if is_dominated(c, feasible)]
    frontier_ids = {c["id"] for c in frontier}
    by_id = {c["id"]: c for c in candidates}

    tiers = []
    for t in config["price_scenarios"]:
        if t["config_id"] not in frontier_ids:
            raise ValueError(f"Kịch bản {t['tier_id']} dùng cấu hình {t['config_id']} không nằm trên biên Pareto")
        cfg = by_id[t["config_id"]]
        price = t["bid_price_vnd"]
        if type(price) is not int or not 0 < price <= config["budget_vnd"]:
            raise ValueError("Giá kịch bản ngoài khoảng ngân sách.")
        cost_opt = opt_cost + cfg["extra_cost_vnd"]
        cost_base = base_cost + cfg["extra_cost_vnd"]
        tiers.append({
            "tier_id": t["tier_id"], "name": t["name"], "config_id": t["config_id"], "bid_price_vnd": price,
            "extra_cost_vnd": cfg["extra_cost_vnd"], "cost_optimized_vnd": cost_opt, "cost_baseline_vnd": cost_base,
            "margin_if_win_optimized_vnd": price - cost_opt, "margin_if_win_baseline_vnd": price - cost_base,
            "margin_pct_optimized": round(100.0 * (price - cost_opt) / price, 2),
            "tech_score": cfg["tech_score"], "pareto_optimal": True, "recommended": t["recommended"],
            "detail": t["detail"],
        })

    return {
        "schema_version": "1.1",
        "generated_by": "backend/pareto_optimizer.py",
        "generated_at": AS_OF,
        "project_id": "BT-2026-018",
        "scope_note": "2 cấu hình không bị trội ứng với 3 kịch bản giá chào mẫu. Giá chào do nhóm đặt, mục recommended chỉ là gợi ý chờ phê duyệt.",
        "budget_vnd": config["budget_vnd"],
        "market_reference_vnd": config["market_reference_vnd"],
        "market_reference_label": config["market_reference_label"],
        "real_egp_multi_bidder_ref_vnd": benchmark["segments"]["multi_bidder_it"]["competitive_price_vnd"],
        "min_tech_threshold": threshold,
        "threshold_note": "Ngưỡng 70% chỉ dùng cho kịch bản chấm điểm (Điều 26 NĐ 214/2025). Phương pháp đánh giá và điểm tối thiểu thật đọc từ E-HSMT.",
        "rejected_below_tech_threshold": rejected,
        "pareto_frontier": frontier,
        "dominated_configs_pruned": dominated,
        "tiers": tiers,
    }


def main() -> None:
    payload = run_pareto_optimizer()
    dump_json(OUT_PATH, payload)
    print(f"SAVED {OUT_PATH} | frontier={len(payload['pareto_frontier'])} pruned={len(payload['dominated_configs_pruned'])} "
          f"rejected={len(payload['rejected_below_tech_threshold'])}")


if __name__ == "__main__":
    main()
