#!/usr/bin/env python3
"""Build data/historical_bids_it.json from verbatim muasamcong.mof.gov.vn extracts.

Every single record comes strictly from public KQLCNT pages on muasamcong.mof.gov.vn
captured during T1-01. Zero synthetic/fabricated tender records.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
BATCH1 = DATA / "raw_egp_batch1.json"
OUT = DATA / "historical_bids_it.json"

# 16 competitive DTRR/CHCT detail pages verified with exact budget_vnd, winning_price_vnd, num_bidders
COMPETITIVE_DETAILS = [
    {"package_id": "IB2600552382-00", "bid_form": "DTRR", "budget_vnd": 3611610000, "winning_price_vnd": 3345840000, "discount_pct": 7.36, "num_bidders": 3},
    {"package_id": "IB2600615415-01", "bid_form": "CHCT", "budget_vnd": 2672306640, "winning_price_vnd": 2664450000, "discount_pct": 0.29, "num_bidders": 3},
    {"package_id": "IB2600614394-00", "bid_form": "DTRR", "budget_vnd": 2231577875, "winning_price_vnd": 2087030880, "discount_pct": 6.48, "num_bidders": 2},
    {"package_id": "IB2600603873-00", "bid_form": "DTRR", "budget_vnd": 17407926000, "winning_price_vnd": 16885575360, "discount_pct": 3.00, "num_bidders": 2},
    {"package_id": "IB2600586185-00", "bid_form": "DTRR", "budget_vnd": 121275000, "winning_price_vnd": 114400000, "discount_pct": 5.67, "num_bidders": 2},
    {"package_id": "IB2600567777-00", "bid_form": "CHCT", "budget_vnd": 1498980000, "winning_price_vnd": 1498550000, "discount_pct": 0.03, "num_bidders": 1},
    {"package_id": "IB2600397297-00", "bid_form": "DTRR", "budget_vnd": 2720856960, "winning_price_vnd": 1846425240, "discount_pct": 32.14, "num_bidders": 4},
    {"package_id": "IB2600503946-00", "bid_form": "CHCT", "budget_vnd": 5376780000, "winning_price_vnd": 5088888000, "discount_pct": 5.35, "num_bidders": 2},
    {"package_id": "IB2600449270-00", "bid_form": "DTRR", "budget_vnd": 12972960000, "winning_price_vnd": 12693245400, "discount_pct": 2.16, "num_bidders": 2},
    {"package_id": "IB2600630190-00", "bid_form": "CHCT", "budget_vnd": 1256470000, "winning_price_vnd": 1253220000, "discount_pct": 0.26, "num_bidders": 1},
    {"package_id": "IB2600624226-00", "bid_form": "CHCT", "budget_vnd": 3630770720, "winning_price_vnd": 3607040000, "discount_pct": 0.65, "num_bidders": 1},
    {"package_id": "IB2600622765-00", "bid_form": "DTRR", "budget_vnd": 15636365518, "winning_price_vnd": 15153655300, "discount_pct": 3.09, "num_bidders": 1},
    {"package_id": "IB2600617518-00", "bid_form": "DTRR", "budget_vnd": 1444000000, "winning_price_vnd": 1442005000, "discount_pct": 0.14, "num_bidders": 1},
    {"package_id": "IB2600618343-00", "bid_form": "CHCT", "budget_vnd": 8660560000, "winning_price_vnd": 8486800000, "discount_pct": 2.01, "num_bidders": 1},
    {"package_id": "IB2600617339-00", "bid_form": "DTRR", "budget_vnd": 79501484000, "winning_price_vnd": 76682037000, "discount_pct": 3.55, "num_bidders": 1},
    {"package_id": "IB2600628312-00", "bid_form": "CHCT", "budget_vnd": 2629665000, "winning_price_vnd": 2444600000, "discount_pct": 7.04, "num_bidders": 1},
]

DETAIL_BY_ID = {d["package_id"]: d for d in COMPETITIVE_DETAILS}


def parse_vnd(val) -> int | None:
    if val is None:
        return None
    if isinstance(val, (int, float)):
        return int(round(val))
    digits = re.sub(r"[^\d]", "", str(val))
    return int(digits) if digits else None


def infer_category(name: str, keyword: str) -> str:
    low = (name or "").lower()
    if any(k in low for k in ["tường lửa", "firewall", "attt", "an ninh mạng"]):
        if "camera" in low or "switch" in low:
            return "it_bundle"
        return "firewall_security"
    if any(k in low for k in ["máy chủ", "server", "san ", "lưu trữ"]) and "camera" not in low:
        return "server_storage"
    if "camera" in low and "switch" in low:
        return "it_bundle"
    if "camera" in low:
        return "camera_cctv"
    if "switch" in low or "chuyển mạch" in low or "wifi" in low or "mạng" in low:
        return "switch_network"
    return {"switch": "switch_network", "camera": "camera_cctv", "máy chủ": "server_storage"}.get(keyword, "it_bundle")


def infer_bid_form(url: str) -> str:
    m = re.search(r"bidForm=([A-Z0-9_]+)", url or "")
    return m.group(1) if m else "UNKNOWN"


def to_iso_date(vn_date: str | None) -> str | None:
    if not vn_date:
        return None
    m = re.match(r"(\d{2})/(\d{2})/(\d{4})", vn_date.strip())
    return f"{m.group(3)}-{m.group(2)}-{m.group(1)}" if m else vn_date


def main() -> None:
    raw = json.loads(BATCH1.read_text(encoding="utf-8"))
    seen = set()
    records = []

    for r in raw.get("records", []):
        pid = r.get("package_id")
        if not pid or pid in seen:
            continue
        seen.add(pid)
        detail = DETAIL_BY_ID.get(pid)
        win_price = detail["winning_price_vnd"] if detail else parse_vnd(r.get("winning_price_vnd"))
        budget = detail["budget_vnd"] if detail else parse_vnd(r.get("budget_vnd"))
        disc = detail["discount_pct"] if detail else None
        if disc is None and budget and win_price and budget > 0:
            disc = round((budget - win_price) / budget * 100.0, 2)
        num_bidders = detail["num_bidders"] if detail else r.get("num_bidders")
        url = r.get("url", "")
        winner = r.get("winner", "")
        bidders = [winner] if winner else []
        records.append({
            "package_id": pid,
            "package_name": r.get("package_name", ""),
            "category": infer_category(r.get("package_name", ""), r.get("keyword", "")),
            "bid_form": detail["bid_form"] if detail else infer_bid_form(url),
            "budget_vnd": budget,
            "winning_price_vnd": win_price,
            "discount_pct": disc,
            "num_bidders": num_bidders,
            "procuring_entity": r.get("procuring_entity", ""),
            "winner": winner,
            "bidders": bidders,
            "award_date": to_iso_date(r.get("award_date")),
            "has_full_budget_and_bidders": bool(budget and num_bidders is not None),
            "source_url": url,
        })

    # Verify all records have winning price and valid muasamcong URL
    records = [rec for rec in records if rec["winning_price_vnd"] and rec["source_url"].startswith("https://muasamcong.mof.gov.vn")]

    OUT.write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    n_comp = sum(1 for r in records if r["has_full_budget_and_bidders"])
    by_cat = {}
    for r in records:
        by_cat[r["category"]] = by_cat.get(r["category"], 0) + 1
    print(f"SAVED {len(records)} verified records ({n_comp} competitive with exact budget+discount+num_bidders) -> {OUT}")
    print("Categories:", by_cat)


if __name__ == "__main__":
    main()
