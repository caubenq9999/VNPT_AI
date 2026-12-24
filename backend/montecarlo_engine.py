#!/usr/bin/env python3
"""Mô phỏng đấu thầu kín giá thấp nhất theo kịch bản (Tech #2).

Phạm vi trung thực:
- Dữ liệu e-GP chỉ cho giá trúng và số nhà thầu, không cho giá chào của từng đối thủ đã qua kỹ thuật.
  Vì vậy đây là phân tích kịch bản theo giả định, chưa phải xác suất thắng đã kiểm định ngoài mẫu.
- Số đối thủ hiệu dụng lấy từ số nhà thầu trung bình của phân khúc (làm tròn nửa lên).
- Độ lệch chuẩn 3,2 điểm phần trăm của bảng chính là giả định của nhóm, benchmark có độ lệch mẫu lớn hơn.
- Giá chào bằng đúng giá đối thủ tính là thua. Chi phí lập hồ sơ giả định bằng 0.
- Phân khúc có số nhà thầu trung bình không vượt 1 không có đối thủ quan sát được nên không mô phỏng.
"""

from __future__ import annotations

import math
from statistics import NormalDist
import sys
from typing import Any

try:
    from backend.common import AS_OF, ROOT, SAMPLES_DIR, dump_json, load_json
except ImportError:  # pragma: no cover
    sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent.parent))
    from backend.common import AS_OF, ROOT, SAMPLES_DIR, dump_json, load_json

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

BENCHMARK_PATH = ROOT / "data" / "samples" / "market_benchmark.sample.json"
HISTORICAL_PATH = ROOT / "data" / "historical_bids_it.json"
PARETO_PATH = SAMPLES_DIR / "pareto_tiers.sample.json"
OUT_PATH = SAMPLES_DIR / "montecarlo_result.sample.json"

DEFAULT_SEED = 174
ROBUST_STD_PCT = 3.2
SUPPORTED_TRIALS = (1000, 5000, 10000)
# Kỳ vọng của giá trị lớn nhất trong n mẫu chuẩn tắc (Harter), n = 1 đến 10.
EXPECTED_MAX = {1: 0.0, 2: 0.5642, 3: 0.8463, 4: 1.0294, 5: 1.1630,
                6: 1.2672, 7: 1.3522, 8: 1.4236, 9: 1.4850, 10: 1.5388}


class DeterministicRNG:
    """Bộ sinh số giả ngẫu nhiên Park-Miller, cùng công thức với frontend/src/data.ts."""

    def __init__(self, seed: int = DEFAULT_SEED) -> None:
        self.seed = seed % 2147483647
        if self.seed <= 0:
            self.seed = 1

    def random(self) -> float:
        self.seed = (self.seed * 16807) % 2147483647
        return self.seed / 2147483647.0

    def normal(self) -> float:
        u1 = max(self.random(), 1e-12)
        u2 = self.random()
        return math.sqrt(-2.0 * math.log(u1)) * math.cos(2.0 * math.pi * u2)


def effective_rivals(bidders_mean: float) -> int:
    """Số đối thủ hiệu dụng = số nhà thầu trung bình trừ chính mình, làm tròn nửa lên."""
    return max(0, math.floor(float(bidders_mean) - 1.0 + 0.5))


def expected_maximum(n: int) -> float:
    """Bảng đến 10, sau đó dùng xấp xỉ Blom cho cực đại chuẩn."""
    if type(n) is not int or n < 1:
        raise ValueError("Số đối thủ phải là số nguyên dương")
    if n in EXPECTED_MAX:
        return EXPECTED_MAX[n]
    return -NormalDist().inv_cdf(0.625 / (n + 0.25))


def sample_min_competitor_bids(budget_vnd: int, mean_pct: float, std_pct: float, n_rivals: int,
                               n_trials: int, seed: int = DEFAULT_SEED) -> list[float]:
    """Mỗi lượt lấy giá thấp nhất trong số các đối thủ. Với 1 đối thủ, std là độ lệch của chính mức giảm đó."""
    order_shift = expected_maximum(n_rivals)
    if type(n_trials) is not int or n_trials < 1 or type(budget_vnd) is not int or budget_vnd <= 0:
        raise ValueError("Ngân sách và số lượt phải là số nguyên dương")
    if not math.isfinite(mean_pct) or not math.isfinite(std_pct) or std_pct <= 0:
        raise ValueError("Tham số phân phối không hợp lệ")
    rng = DeterministicRNG(seed)
    samples: list[float] = []
    if n_rivals == 1:
        for _ in range(n_trials):
            disc = max(0.0, min(40.0, mean_pct + rng.normal() * std_pct))
            samples.append(budget_vnd * (1.0 - disc / 100.0))
        return samples
    per_rival_std = max(0.5, std_pct * 0.75)
    center = max(0.5, mean_pct - order_shift * per_rival_std)
    for _ in range(n_trials):
        best = None
        for _ in range(n_rivals):
            disc = max(0.0, min(40.0, center + rng.normal() * per_rival_std))
            bid = budget_vnd * (1.0 - disc / 100.0)
            best = bid if best is None or bid < best else best
        samples.append(best)  # type: ignore[arg-type]
    return samples


def evaluate_price(bid_price_vnd: int, cost_vnd: int, min_comp_bids: list[float]) -> dict[str, Any]:
    if not min_comp_bids:
        raise ValueError("Không có mẫu giá đối thủ để đánh giá")
    if any(not math.isfinite(x) or x <= 0 for x in min_comp_bids):
        raise ValueError("Mẫu giá không hợp lệ")
    wins = sum(1 for comp in min_comp_bids if bid_price_vnd < comp)
    rate = wins / len(min_comp_bids)
    margin = bid_price_vnd - cost_vnd
    profit = margin * rate
    return {
        "bid_price_vnd": bid_price_vnd,
        "bid_price_trieu": round(bid_price_vnd / 1_000_000, 1),
        "cost_vnd": cost_vnd,
        "margin_if_win_vnd": margin,
        "win_prob_pct": round(rate * 100.0, 2),
        "expected_profit_vnd": int(round(profit)),
        "expected_profit_trieu": round(profit / 1_000_000, 2),
    }


def price_curve(cost_vnd: int, samples: list[float]) -> list[dict[str, Any]]:
    return [evaluate_price((890 + i * 5) * 1_000_000, cost_vnd, samples) for i in range(21)]


def best_point(curve: list[dict[str, Any]]) -> dict[str, Any]:
    best = curve[0]
    for point in curve[1:]:
        if point["expected_profit_vnd"] > best["expected_profit_vnd"]:
            best = point
    return best


def summarize_tiers(tiers: list[dict[str, Any]], samples: list[float]) -> list[dict[str, Any]]:
    out = []
    for t in tiers:
        price = int(t["bid_price_vnd"])
        opt = evaluate_price(price, int(t["cost_optimized_vnd"]), samples)
        base = evaluate_price(price, int(t["cost_baseline_vnd"]), samples)
        out.append({
            "tier_id": t["tier_id"], "name": t["name"], "bid_price_vnd": price,
            "cost_optimized_vnd": int(t["cost_optimized_vnd"]), "cost_baseline_vnd": int(t["cost_baseline_vnd"]),
            "win_prob_pct": opt["win_prob_pct"],
            "expected_profit_optimized_vnd": opt["expected_profit_vnd"],
            "expected_profit_baseline_vnd": base["expected_profit_vnd"],
            "expected_profit_uplift_vnd": opt["expected_profit_vnd"] - base["expected_profit_vnd"],
        })
    return out


def in_sample_dispersion_check(historical: list[dict[str, Any]], mean: float, std: float) -> dict[str, Any]:
    comp = [b for b in historical if b.get("has_full_budget_and_bidders")]
    if not comp:
        return {"n_rows": 0}
    diffs = [abs(float(b["discount_pct"]) - mean) for b in comp]
    return {
        "scope": "độ phủ nội mẫu, tham số lấy từ chính tập 16 gói này, chưa phải kiểm định ngoài mẫu",
        "n_rows": len(comp),
        "anchor_mean_pct": mean,
        "anchor_std_pct": std,
        "within_1_sigma_count": sum(d <= std for d in diffs),
        "within_1_sigma_pct": round(100.0 * sum(1 for d in diffs if d <= std) / len(comp), 1),
        "within_2_sigma_pct": round(100.0 * sum(1 for d in diffs if d <= 2.0 * std) / len(comp), 1),
        "mean_abs_distance_pct": round(sum(diffs) / len(comp), 2),
        "note": "Chưa đo đúng sai của dự báo trúng thầu. Kiểm định theo thời gian trên tập mở rộng làm ở Vòng 2.",
    }


def run_scenario(n_trials: int = 10000, shift_pp: float = 0.0, cost_vnd: int | None = None,
                 pareto: dict[str, Any] | None = None, benchmark: dict[str, Any] | None = None,
                 *, mode: str = "egp") -> dict[str, Any]:
    """Một kịch bản mô phỏng theo tham số, dùng cho API và kiểm thử."""
    if mode not in ("egp", "demo"):
        raise ValueError("mode phải là egp hoặc demo")
    if cost_vnd is not None and (type(cost_vnd) is not int or not 0 < cost_vnd <= 2**53 - 1):
        raise ValueError("Giá vốn phải là số nguyên VND dương trong miền an toàn của JavaScript.")
    if type(n_trials) is not int or n_trials not in SUPPORTED_TRIALS:
        raise ValueError(f"n_trials phải thuộc {SUPPORTED_TRIALS}")
    if type(shift_pp) not in (int, float) or not (-4.0 <= shift_pp <= 4.0):
        raise ValueError("shift_pp phải nằm trong khoảng từ -4 đến 4 điểm phần trăm")
    pareto = pareto if pareto is not None else load_json(PARETO_PATH)
    benchmark = benchmark if benchmark is not None else load_json(BENCHMARK_PATH)
    multi = benchmark["segments"]["multi_bidder_it"]
    rivals = 1 if mode == "demo" else effective_rivals(multi["bidders_mean"])
    mean = 6.0 if mode == "demo" else float(multi["discount_median"])
    samples = sample_min_competitor_bids(int(pareto["budget_vnd"]), mean + shift_pp,
                                         ROBUST_STD_PCT, rivals, n_trials)
    cost = int(cost_vnd) if cost_vnd is not None else int(pareto["tiers"][1]["cost_optimized_vnd"])
    curve = price_curve(cost, samples)
    return {
        "schema_version": "1.1", "mode": mode, "seed": DEFAULT_SEED,
        "cost_scope": "cost_vnd áp dụng cho đường giá và điểm tốt nhất. Ba kịch bản giữ giá vốn từng cấu hình.",
        "n_trials": n_trials, "shift_pp": shift_pp, "cost_vnd": cost, "n_rivals_effective": rivals,
        "optimal_price_point": best_point(curve), "tiers": summarize_tiers(pareto["tiers"], samples),
        "price_curve": curve,
    }


def run_montecarlo(pareto: dict[str, Any] | None = None, benchmark: dict[str, Any] | None = None,
                   historical: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    pareto = pareto if pareto is not None else load_json(PARETO_PATH)
    benchmark = benchmark if benchmark is not None else load_json(BENCHMARK_PATH)
    historical = historical if historical is not None else load_json(HISTORICAL_PATH)
    budget = int(pareto["budget_vnd"])
    tiers = pareto["tiers"]
    balanced_cost = int(tiers[1]["cost_optimized_vnd"])
    safe_cost = int(tiers[2]["cost_optimized_vnd"])
    multi = benchmark["segments"]["multi_bidder_it"]
    mean = float(multi["discount_median"])
    rivals = effective_rivals(multi["bidders_mean"])

    by_count: dict[str, Any] = {}
    for count in SUPPORTED_TRIALS:
        s = sample_min_competitor_bids(budget, mean, ROBUST_STD_PCT, rivals, count)
        curve = price_curve(balanced_cost, s)
        by_count[str(count)] = {"n_trials": count, "optimal_price_point": best_point(curve),
                                "tiers": summarize_tiers(tiers, s)}
    s10k = sample_min_competitor_bids(budget, mean, ROBUST_STD_PCT, rivals, 10000)
    curve_balanced = price_curve(balanced_cost, s10k)
    curve_safe = price_curve(safe_cost, s10k)
    main_block = {**by_count["10000"], "price_curve": curve_balanced,
                  "price_curve_by_cost": {str(balanced_cost): curve_balanced, str(safe_cost): curve_safe}}

    grid = []
    for k in range(-8, 9):
        shift = k * 0.5
        s = sample_min_competitor_bids(budget, mean + shift, ROBUST_STD_PCT, rivals, 10000)
        ev = evaluate_price(930_000_000, balanced_cost, s)
        grid.append({"shift_pp": shift, "effective_discount_pct": round(mean + shift, 2),
                     "balanced_930m_win_prob_pct": ev["win_prob_pct"],
                     "balanced_930m_expected_profit_vnd": ev["expected_profit_vnd"]})

    demo = sample_min_competitor_bids(budget, 6.0, 3.2, 1, 10000)
    demo_curve = price_curve(balanced_cost, demo)

    segments: dict[str, Any] = {}
    for key, name in (("multi_bidder_it", "multi_bidder_it"), ("switch_network_trimmed", "switch_network_trimmed"),
                      ("camera_cctv", "camera_cctv"), ("server_storage", "server_storage_fallback")):
        seg = benchmark["segments"][key]
        r = effective_rivals(seg["bidders_mean"])
        if key == "multi_bidder_it":
            sigma, sigma_source = ROBUST_STD_PCT, "giả định của nhóm, giống bảng chính"
        else:
            sigma = min(max(float(seg["discount_std"]), 1.2), 4.0)
            sigma_source = "độ lệch mẫu của phân khúc, giới hạn trong khoảng 1,2 đến 4,0"
        entry = {
            "segment_label": seg["segment"], "n_similar_bids": seg["n_similar_bids"],
            "discount_mean": seg["discount_mean"], "discount_median": seg["discount_median"],
            "bidders_mean": seg["bidders_mean"], "fallback_used": seg["fallback_used"],
            "low_sample": seg["n_similar_bids"] < 5, "n_rivals_effective": r,
            "sigma_used_pct": sigma, "sigma_source": sigma_source, "n_trials": 10000,
        }
        if r < 1:
            entry.update({"simulated": False, "single_bidder_sample_no_rival_observed": True,
                          "n_trials": 0, "sigma_used_pct": None, "sigma_source": None, "balanced_930m_win_prob_pct": None,
                          "balanced_930m_expected_profit_vnd": None,
                          "note": "Không quan sát được đối thủ trong phân khúc này nên không mô phỏng tỷ lệ thắng."})
        else:
            s = sample_min_competitor_bids(budget, float(seg["discount_median"]), sigma, r, 10000)
            ev = evaluate_price(930_000_000, balanced_cost, s)
            entry.update({"simulated": True, "balanced_930m_win_prob_pct": ev["win_prob_pct"],
                          "balanced_930m_expected_profit_vnd": ev["expected_profit_vnd"],
                          "note": "Cỡ mẫu dưới 5, dùng mức dự phòng toàn quốc." if seg["n_similar_bids"] < 5 else "Kịch bản theo giả định."})
        if r and seg["fallback_used"]:
            entry["sigma_source"] = "Tham số dự phòng trong benchmark, chưa ước lượng từ mẫu phân khúc."
        segments[name] = entry

    return {
        "schema_version": "1.1",
        "generated_by": "backend/montecarlo_engine.py",
        "generated_at": AS_OF,
        "project_id": "BT-2026-018",
        "budget_vnd": budget,
        "auction_model": "đấu thầu kín giá thấp nhất, phân tích kịch bản theo giả định",
        "seed": DEFAULT_SEED,
        "scenarios_supported": list(SUPPORTED_TRIALS),
        "parameters": {
            "primary_segment": "multi_bidder_it",
            "n_similar_bids": multi["n_similar_bids"],
            "discount_median_pct": mean,
            "discount_mean_pct": multi["discount_mean"],
            "std_pct_assumed": ROBUST_STD_PCT,
            "std_note": "giả định của nhóm, độ lệch mẫu của benchmark là 10,11 điểm phần trăm",
            "bidders_mean": multi["bidders_mean"],
            "n_rivals_effective": rivals,
            "tie_rule": "giá chào bằng giá đối thủ tính là thua",
            "bid_cost_assumption": "chi phí lập hồ sơ bằng 0",
            "competitive_price_vnd": multi["competitive_price_vnd"],
            "competitive_price_note": "mốc quy chiếu e-GP trên ngân sách 1 tỷ, khác mốc minh họa 940 triệu của giao diện mẫu",
            "fallback_used": multi["fallback_used"],
        },
        "egp_calibrated_10k": main_block,
        "scenarios_by_count": by_count,
        "sensitivity_grid": grid,
        "frontend_demo_parity_10k": {
            "n_trials": 10000,
            "note": "Khớp tham số giao diện mẫu (trung bình 6,0%, độ lệch 3,2, 1 đối thủ tổng hợp). Ngân sách lấy mẫu là 1 tỷ đồng, 940 triệu chỉ là mốc hiển thị. Không phải dữ liệu e-GP.",
            "optimal_price_point": best_point(demo_curve),
            "tiers": summarize_tiers(tiers, demo),
            "price_curve": demo_curve,
        },
        "segment_calibration_impact": segments,
        "in_sample_dispersion_check": in_sample_dispersion_check(
            historical, float(benchmark["discount_mean"]), float(benchmark["discount_std"])),
        "transparency_note": (
            "Chỉ dùng dữ liệu công khai trên muasamcong.mof.gov.vn. Đây là phân tích kịch bản theo giả định, "
            "không phải xác suất thắng thầu đã kiểm định, và không cam kết trúng thầu."
        ),
    }


def main() -> None:
    payload = run_montecarlo()
    dump_json(OUT_PATH, payload)
    bal = payload["egp_calibrated_10k"]["tiers"][1]
    print(f"SAVED {OUT_PATH} | 930M: win={bal['win_prob_pct']}% profit={bal['expected_profit_optimized_vnd']:,}")


if __name__ == "__main__":
    main()
