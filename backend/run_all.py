"""Sinh và kiểm tra bộ mẫu ngoại tuyến trước khi thay từng tệp."""
from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path
from shutil import copyfile

if not __package__:
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from backend import email_digest, montecarlo_engine, pareto_optimizer, rule_engine, tco_optimizer
from backend.common import AS_OF, SAMPLES_DIR, dump_json, load_json

JSON_NAMES = [mod.OUT_PATH.name for mod in (rule_engine, tco_optimizer, pareto_optimizer, montecarlo_engine)]
HTML_NAME = email_digest.OUT_HTML.name


def require(condition, label):
    if not condition:
        raise ValueError(f"Vi phạm hợp đồng mẫu 1.1 · {label}")


def validate(a, t, p, m, html):
    for obj in (a, t, p, m):
        require(obj["schema_version"] == "1.1" and obj["generated_at"] == AS_OF, "schema hoặc thời gian")
        require((obj["project"]["id"] if obj is a else obj["project_id"]) == "BT-2026-018", "mã dự án")
    require(a["project"]["budget_vnd"] == p["budget_vnd"] == m["budget_vnd"], "ngân sách")
    s, findings = a["summary"], a["findings"]
    require(len({f["id"] for f in findings}) == len(findings) == s["total"] == 12, "ID kiểm toán")
    require(all(f["page_number"] >= 1 and f["evaluation_mode"] == "fixture_demo_bt_2026_018"
                for f in findings), "nguồn kiểm toán")
    for key, expected in (("pass", 8), ("fail", 2), ("review", 2)):
        require(sum(f["status"] == key for f in findings) == s[key] == expected, key)
    require(s["blocking_ids"] == [f["id"] for f in findings if f["status"] != "pass"]
            and s["go_blocked"] == bool(s["blocking_ids"]), "chặn Go")
    c = a["ehsmt_corpus_audit"]
    require(c["rule_ready_rows"] == c["rule_ready_rows_missing_draft_value"] ==
            sum(row["reason"] == "missing_draft" for row in c["rows"]), "thiếu bản nháp")
    require(sum(c["manual_review_breakdown"].values()) == c["manual_review_rows"] and
            c["rule_ready_rows"] + c["manual_review_rows"] == c["total_sample_rows"] == len(c["rows"])
            == sum(v["rows"] for v in c["per_package"].values()), "phân loại E-HSMT")
    require(t["status"] == "ok" and t["unit_basis"] == "line_total_vnd" and t["all_specs_compliant"], "BoQ")
    for key in ("baseline", "optimized"):
        require(t[key + "_cost_vnd"] == sum(x[key + "_line_tco_vnd"] for x in t["items"])
                == sum(x[key + "_vnd"] for x in t["cost_breakdown"]), key)
    require(t["baseline_cost_vnd"] - t["optimized_cost_vnd"] == t["savings_vnd"]
            == sum(x["line_savings_vnd"] for x in t["items"]), "tiết kiệm")
    require(t["items"][0]["evidence_refs"] == findings[0]["evidence_refs"], "Cisco")
    frontier = {x["id"]: x["cost_vnd"] for x in p["pareto_frontier"]}
    require(len(frontier) == 2 and not set(frontier).intersection(x["id"] for x in
            p["rejected_below_tech_threshold"] + p["dominated_configs_pruned"]), "biên Pareto")
    require([t["tier_id"] for t in p["tiers"]] == ["aggressive", "balanced", "safe"], "kịch bản")
    for tier in p["tiers"]:
        require(frontier.get(tier["config_id"]) == tier["cost_optimized_vnd"]
                == t["optimized_cost_vnd"] + tier["extra_cost_vnd"] and
                tier["cost_baseline_vnd"] == t["baseline_cost_vnd"] + tier["extra_cost_vnd"], "vốn cấu hình")
    block = m["egp_calibrated_10k"]
    require(set(m["scenarios_by_count"]) == {"1000", "5000", "10000"} and
            block["tiers"] == m["scenarios_by_count"]["10000"]["tiers"], "số lượt")
    for scenario in [*m["scenarios_by_count"].values(), m["frontend_demo_parity_10k"]]:
        require(len(scenario["tiers"]) == 3, "số giá")
        for tier, result in zip(p["tiers"], scenario["tiers"]):
            require(all(tier[k] == result[k] for k in ("tier_id", "bid_price_vnd", "cost_optimized_vnd",
                    "cost_baseline_vnd")) and 0 <= result["win_prob_pct"] <= 100, "giá và tỷ lệ")
    curves = block["price_curve_by_cost"]
    require(set(curves) == {str(cost) for cost in frontier.values()}, "đường giá theo vốn")
    for cost, curve in curves.items():
        require(len(curve) == 21 and all(pt["cost_vnd"] == int(cost) for pt in curve)
                and all(x["bid_price_vnd"] < y["bid_price_vnd"] and x["win_prob_pct"] >= y["win_prob_pct"]
                        for x, y in zip(curve, curve[1:])), "đơn điệu đường giá")
    for tier in block["tiers"]:
        point = next(x for x in curves[str(tier["cost_optimized_vnd"])] if x["bid_price_vnd"] == tier["bid_price_vnd"])
        require(point["win_prob_pct"] == tier["win_prob_pct"] and
                point["expected_profit_vnd"] == tier["expected_profit_optimized_vnd"], "đối chiếu đường giá")
    grid, impact = m["sensitivity_grid"], m["segment_calibration_impact"]
    require([g["shift_pp"] for g in grid] == [i / 2 for i in range(-8, 9)], "lưới độ nhạy")
    require(grid[8]["balanced_930m_win_prob_pct"] == block["tiers"][1]["win_prob_pct"]
            == impact["multi_bidder_it"]["balanced_930m_win_prob_pct"], "đồng nhất phân khúc")
    require(not impact["camera_cctv"]["simulated"] and impact["camera_cctv"]["balanced_930m_win_prob_pct"] is None,
            "mẫu một nhà thầu")
    require(html.count("<article ") == 3 and all(k in html for k in s["blocking_ids"])
            and 'href="#' not in html, "thư mẫu")


def build():
    audit = rule_engine.run_audit()
    tco = tco_optimizer.run_tco_optimization()
    pareto = pareto_optimizer.run_pareto_optimizer(tco)
    mc = montecarlo_engine.run_montecarlo(pareto)
    return audit, tco, pareto, mc, email_digest.render_email_html(audit, tco, pareto, mc)


def publish(bundle, target=SAMPLES_DIR):
    validate(*bundle)
    target.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target) as temp:
        staging = Path(temp)
        for name, obj in zip(JSON_NAMES, bundle[:4]):
            dump_json(staging / name, obj)
        (staging / HTML_NAME).write_text(bundle[-1], encoding="utf-8", newline="\n")
        validate(*(load_json(staging / name) for name in JSON_NAMES), bundle[-1])
        done = []
        try:
            for name in [*JSON_NAMES, HTML_NAME]:
                if (target / name).exists():
                    copyfile(target / name, staging / (name + ".bak"))
                os.replace(staging / name, target / name)
                done.append(name)
        except OSError:
            for name in reversed(done):
                backup = staging / (name + ".bak")
                if backup.exists():
                    os.replace(backup, target / name)
                else:
                    (target / name).unlink()
            raise


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    bundle = build()
    publish(bundle)
    a, t, p, m, _ = bundle
    c = a["ehsmt_corpus_audit"]
    print(f"Python {sys.version.split()[0]} | schema 1.1 | as_of={AS_OF}")
    print(f"Audit pass/fail/review: {a['summary']['pass']}/{a['summary']['fail']}/{a['summary']['review']}"
          f" | E-HSMT {c['total_sample_rows']} rows: ready={c['rule_ready_rows']} manual={c['manual_review_rows']}")
    print(f"TCO {t['baseline_cost_vnd']} -> {t['optimized_cost_vnd']} VND | frontier={len(p['pareto_frontier'])}"
          f" | tiers={len(p['tiers'])}")
    for tier in m["egp_calibrated_10k"]["tiers"]:
        print(f"{tier['tier_id']} {tier['bid_price_vnd']} VND | win={tier['win_prob_pct']}%"
              f" | E(profit)={tier['expected_profit_optimized_vnd']} VND")
    print("PASS | 4 JSON + 1 HTML | Chrome PNG is a separate render")
