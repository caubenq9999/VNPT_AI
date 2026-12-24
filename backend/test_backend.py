"""Kiểm thử ngoại tuyến, gồm kiểm tra API qua FastAPI TestClient."""
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

if not __package__:
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient
from backend import rule_engine as rules, montecarlo_engine as mc, run_all as pipeline
from backend.api_server import app
from backend.common import SAMPLES_DIR, load_json
from backend.email_digest import deadline
from backend.pareto_optimizer import CONFIG_PATH, run_pareto_optimizer
from backend.tco_optimizer import QUOTES_PATH, run_tco_optimization, tco_total


class Rules(unittest.TestCase):
    def test_amounts(self):
        examples = {"Không trăm năm mươi triệu": 50_000_000, "Một nghìn tỷ": 10**12,
                    "Không đồng": 0, "Một trăm linh năm triệu": 105_000_000,
                    "Hai tỷ không trăm năm mươi triệu": 2_050_000_000,
                    "Một triệu năm trăm nghìn": 1_500_000, "Hai mươi lăm triệu": 25_000_000,
                    "Một triệu hai trăm linh năm đồng": 1_000_205, "Mười lăm triệu đồng chẵn": 15_000_000}
        for words, amount in examples.items():
            with self.subTest(words=words):
                self.assertEqual(rules.parse_vietnamese_currency_words(words), amount)
                self.assertEqual(rules.check_amount_number_vs_words(amount, words)["passed"], amount > 0)
        self.assertEqual(rules.check_amount_number_vs_words(10, "Mười một đồng")["status"], "fail")

    def test_ambiguous(self):
        for text in ("Một triệu không nghìn", "Một triệu triệu", "Một hai triệu", "- năm triệu",
                     "Hai tỷ năm", "âm năm triệu", "một nghìn một triệu", "một đồng triệu", "", None):
            with self.subTest(text=text):
                self.assertIsNone(rules.parse_vietnamese_currency_words(text))
                self.assertEqual(rules.check_amount_number_vs_words(5_000_000, text)["status"], "review")

    def test_units(self):
        for pair in [(1, "kW", 1000, "W"), (1, "TB", 1000, "GB"), (1, "TiB", 1024, "GiB"),
                     (3, "năm", 36, "tháng"), (1, "Gbps", 1000, "Mbps")]:
            self.assertTrue(rules.check_numeric_rule(*pair, "==")["passed"])
        self.assertEqual(rules.check_numeric_rule(250, "W", 195, "W")["delta"], -55)
        self.assertTrue(rules.check_numeric_rule(45, "ngày", 40, "ngày", "<=")["passed"])

    def test_unknown(self):
        for invalid in (float("inf"), float("nan"), -1, True, None, "250", 10**500, 1e308):
            self.assertEqual(rules.check_numeric_rule(1, "W", invalid, "kW")["status"], "review")
        for args in [(1, "WRONG", 1, "WRONG"), (1, "W", 1, "WRONG"), (1, "GB", 1, "GiB"),
                     (1, "W", 1, "W", "exact_or_unspecified")]:
            self.assertEqual(rules.check_numeric_rule(*args)["status"], "review")
        self.assertEqual(rules.check_exact_text(" ", " ")["status"], "review")
        self.assertTrue(rules.check_exact_text("IP67", "ip 67")["passed"])
        self.assertFalse(rules.check_exact_text("IP67", "IP66")["passed"])

    def test_dates(self):
        check = rules.check_bid_security_validity
        for closing in ("2026-12-28", "2026-12-28T10:00:00+07:00", "2026-12-27T18:00:00Z"):
            self.assertTrue(check(closing, 120, "2027-04-27")["passed"])
            self.assertEqual(check(closing, 120, "2027-04-17")["deficit_days"], 10)
        for n in (-2, 0, True, 1.5):
            self.assertEqual(check("2026-12-28", n, "2027-04-17")["status"], "review")
        self.assertEqual(check("2026-02-30", 1, "2027-04-17")["status"], "review")

    def test_cross_document(self):
        for qty, oems, text, name, status in [(1, [], "ABC", "ABC", "review"), (1, [" "], "ABC", "ABC", "review"),
                (1, ["A"], "XYZ", "ABC", "review"), (1, ["A"], "ABC", "", "review"),
                (1, ["A", "B"], "ABC", "ABC", "fail"), (2, ["A"], "ABC", "ABC", "fail"),
                (1, ["A"], "ABC cũ", "ABC", "fail"), (1, ["A"], "ABC", "ABC", "pass")]:
            result = rules.check_cross_document_consistency(1, qty, oems, text, name, ["cũ"])
            self.assertEqual((result["status"], result["passed"]), (status, status == "pass"))

    def test_corpus_mutation(self):
        src = load_json(rules.EHSMT_PARSED_PATH)
        first = rules.run_audit(src)
        c = first["ehsmt_corpus_audit"]
        self.assertEqual((c["total_sample_rows"], c["rule_ready_rows"], c["manual_review_rows"]), (279, 43, 236))
        ex = c["worked_example"]
        self.assertEqual((ex["package_id"], ex["page_number"], ex["constraint"]["value"]), ("IB2600552382", 9, 8))
        self.assertEqual([ex[k]["status"] for k in ("without_draft", "with_draft_equal_to_requirement",
                         "with_draft_one_unit_below")], ["review", "pass", "fail"])
        row = next(r for r in src["requirements"] if r["requirement_text"] == ex["requirement_text"])
        row["numeric_constraints"] = []
        second = rules.run_audit(src)
        self.assertEqual(second["ehsmt_corpus_audit"]["rule_ready_rows"], 42)
        self.assertEqual(second["findings"], first["findings"])
        self.assertEqual(rules.audit_ehsmt_corpus([])["total_sample_rows"], 0)

    def test_go_and_sources(self):
        a = rules.run_audit()
        self.assertTrue(a["summary"]["go_blocked"])
        self.assertEqual(set(a["summary"]["blocking_ids"]), {"KT-01", "BL-01", "KT-02", "HS-01"})
        for item in (a["findings"][0], run_tco_optimization()["items"][0]):
            self.assertEqual([(x["pdf_page"], x["value_w"]) for x in item["evidence_refs"]],
                             [(9, 375), (15, 370), (20, 375), (36, 370)])
            self.assertEqual(item["spec_table_discrepancy_w"], 5)
            self.assertTrue(item["post_fix_conservative_check_passed"])


class Economics(unittest.TestCase):
    def test_boq(self):
        src = load_json(QUOTES_PATH)
        t = run_tco_optimization(src)
        self.assertEqual((t["baseline_cost_vnd"], t["optimized_cost_vnd"], t["savings_vnd"]),
                         (925_000_000, 880_000_000, 45_000_000))
        for line, item in zip(src["lines"], t["items"], strict=True):
            self.assertEqual(item["optimized_line_tco_vnd"], min(tco_total(x) for x in line["candidates"] if x["meets_spec"]))
            self.assertNotIn("kèm", item["alt_sku"])
        self.assertEqual([i["alt_sku"] for i in t["items"]], ["C1300-24FP-4G", "IPC-HFW5442E-ZE", "RS1221+"])
        self.assertIsNone(t["items"][1]["catalog_file"])
        self.assertEqual(sum(i["optimized_vnd"] for i in t["cost_breakdown"]), 880_000_000)
        src["lines"][0]["candidates"] = []
        with self.assertRaises(ValueError):
            run_tco_optimization(src)
        empty = run_tco_optimization({"lines": []})
        self.assertEqual(empty["status"], "insufficient_data")
        with self.assertRaises(ValueError):
            run_pareto_optimizer(empty)

    def test_frontier(self):
        p = run_pareto_optimizer()
        self.assertEqual({c["id"] for c in p["pareto_frontier"]}, {"opt_core", "plus_redundancy"})
        self.assertEqual(len(p["dominated_configs_pruned"]), 2)
        self.assertEqual(len(p["rejected_below_tech_threshold"]), 1)
        for bad in ("low_spec_rejected", "orig_suboptimal", "unknown"):
            cfg = load_json(CONFIG_PATH)
            cfg["price_scenarios"][0]["config_id"] = bad
            with self.assertRaises(ValueError):
                run_pareto_optimizer(config=cfg)

    def test_samples(self):
        self.assertEqual(mc.evaluate_price(100, 80, [100, 101])["win_prob_pct"], 50)
        with self.assertRaises(ValueError):
            mc.evaluate_price(100, 80, [])
        for n, count in ((0, 10), (2, 0), (2, -1)):
            with self.assertRaises(ValueError):
                mc.sample_min_competitor_bids(100, 5, 3, n, count)

    def test_rivals(self):
        self.assertEqual([mc.effective_rivals(x) for x in (1, 2.5, 6, 7)], [0, 2, 5, 6])
        values = [mc.expected_maximum(n) for n in range(1, 21)]
        self.assertTrue(all(x < y for x, y in zip(values, values[1:])))
        rates = [mc.evaluate_price(930, 880, mc.sample_min_competitor_bids(1000, 5.51, 3.2, n, 10000))
                 ["win_prob_pct"] for n in (5, 6)]
        self.assertLess(abs(rates[0] - rates[1]), 5)
        self.assertNotEqual(*rates)
        print("5 -> 6 rivals, win %", rates)

    def test_scenarios(self):
        m = load_json(mc.OUT_PATH)
        for mode, name in (("egp", "egp_calibrated_10k"), ("demo", "frontend_demo_parity_10k")):
            self.assertEqual(mc.run_scenario(mode=mode)["tiers"], m[name]["tiers"])
        for cost in (880_000_000, 892_000_000):
            curve = mc.run_scenario(cost_vnd=cost)["price_curve"]
            self.assertEqual(curve, m["egp_calibrated_10k"]["price_curve_by_cost"][str(cost)])
            self.assertTrue(all(x["win_prob_pct"] >= y["win_prob_pct"] for x, y in zip(curve, curve[1:])))
        camera = m["segment_calibration_impact"]["camera_cctv"]
        self.assertTrue(camera["single_bidder_sample_no_rival_observed"])
        self.assertEqual((camera["simulated"], camera["n_trials"], camera["balanced_930m_win_prob_pct"]), (False, 0, None))
        self.assertEqual(m["in_sample_dispersion_check"]["within_1_sigma_count"], 15)
        self.assertEqual(len(m["sensitivity_grid"]), 17)


class Delivery(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bundle = pipeline.build()

    def test_email(self):
        html = self.bundle[-1]
        _, first, second, third = html.split("<article ")
        self.assertIn("BT-2026-018-01", first)
        self.assertIn("180 W", first)
        self.assertIn("OTT vnFace (mô phỏng)", first)
        self.assertIn("IB2600615415-01", second)
        self.assertNotIn("PoE", second)
        self.assertNotIn("IB2600615415", first + third)
        self.assertIn("Dữ liệu mẫu chờ khóa API từ BTC (T1-02)", second)
        self.assertIn("38,925", third)
        self.assertEqual(deadline("2026-12-24", "2026-12-28"), "Còn 4 ngày đến đóng thầu")
        self.assertEqual(deadline("2026-12-28", "2026-12-28"), "Đóng thầu hôm nay")
        self.assertIn("Đã qua", deadline("2026-12-29", "2026-12-28"))

    def test_published_bytes(self):
        with TemporaryDirectory() as tmp:
            pipeline.publish(self.bundle, Path(tmp))
            for name in [*pipeline.JSON_NAMES, pipeline.HTML_NAME]:
                self.assertEqual((Path(tmp) / name).read_bytes(), (SAMPLES_DIR / name).read_bytes(), name)

    def test_rollback(self):
        replace = os.replace
        with TemporaryDirectory() as tmp:
            folder = Path(tmp)
            (folder / pipeline.JSON_NAMES[0]).write_bytes(b"old")
            def inject(src, dst):
                if src.name == pipeline.JSON_NAMES[2]:
                    raise OSError("test error")
                replace(src, dst)
            with patch.object(os, "replace", inject), self.assertRaises(OSError):
                pipeline.publish(self.bundle, folder)
            self.assertEqual([p.read_bytes() for p in folder.iterdir()], [b"old"])

    def test_http(self):
        with TestClient(app) as client:
            def get(endpoint, expected):
                response = client.get("/api/v1/" + endpoint)
                print("GET", endpoint, response.status_code)
                self.assertEqual(response.status_code, expected, endpoint)
                return response
            with patch.dict(os.environ, DEPLOYMENT_MODE="test-local"):
                health = get("health", 200).json()
                self.assertEqual((health["deployment_mode"], health["data_mode"]), ("test-local", "local-fixtures"))
            for i, route in enumerate(("audit", "tco", "pareto")):
                self.assertEqual(get(route, 200).json(), self.bundle[i])
            self.assertEqual(get("digest/preview", 200).text, self.bundle[-1])
            self.assertEqual(get("montecarlo", 200).json(), mc.run_scenario())
            for n, shift, mode in ((1000, -4, "demo"), (5000, 0.25, "egp"), (10000, 4, "egp")):
                result = get(f"montecarlo?n_trials={n}&shift={shift}&mode={mode}&cost_vnd=892000000", 200)
                self.assertEqual(result.json(), mc.run_scenario(n, shift, 892000000, mode=mode))
            for q in ("n_trials=1", "n_trials=1000.5", "shift=-4.1", "shift=4.1", "shift=nan",
                      "shift=inf", "cost_vnd=0", "cost_vnd=-10", "cost_vnd=0.5", "mode=wrong"):
                get("montecarlo?" + q, 422)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    unittest.main(verbosity=2, testRunner=unittest.TextTestRunner(stream=sys.stdout, verbosity=2))
