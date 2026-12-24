#!/usr/bin/env python3
"""Tối ưu giá vốn nội bộ theo 4 khoản tiền (Tech #2).

Phạm vi trung thực: chọn báo giá có tổng thấp nhất cho từng dòng BoQ, trong các báo giá giả định
đã được gắn cờ đạt kỹ thuật. Bốn khoản tiền được cộng là thiết bị sau chiết khấu, bản quyền,
bảo hành và phụ kiện triển khai. Nhà cung cấp là chiều chọn báo giá, chiết khấu đã nằm trong giá thiết bị.
Chưa xét ràng buộc liên dòng (chiết khấu theo gói, bản quyền phụ thuộc phần cứng): để Vòng 2.
"""

from __future__ import annotations

import sys
from typing import Any

try:
    from backend.common import AS_OF, DATA_DIR, SAMPLES_DIR, cisco_evidence, dump_json, load_json
except ImportError:  # pragma: no cover
    sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent.parent))
    from backend.common import AS_OF, DATA_DIR, SAMPLES_DIR, cisco_evidence, dump_json, load_json

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

OUT_PATH = SAMPLES_DIR / "tco_optimization.sample.json"
QUOTES_PATH = DATA_DIR / "vault_quotes.json"
SCOPE_NOTE = (
    "Chọn giá thấp nhất độc lập trên từng dòng BoQ, trong các báo giá giả định đã gắn cờ đạt kỹ thuật. "
    "Chưa xét ràng buộc liên dòng như chiết khấu theo gói hay bản quyền phụ thuộc phần cứng."
)
BUSINESS_NOTE = (
    "Phép tính minh họa trước thuế và chi phí ngoài giá vốn: giá vốn giảm từ 925 triệu xuống 880 triệu, "
    "tiết kiệm 45 triệu trên bộ báo giá giả định đã gắn cờ đạt kỹ thuật."
)


def tco_total(q: dict[str, Any]) -> int:
    costs = [q[key] for key in ("device_cost", "license_cost", "warranty_cost", "accessory_cost")]
    if any(type(v) is not int or v < 0 for v in costs):
        raise ValueError("Chi phí phải là số nguyên không âm theo VND.")
    return sum(costs)



def run_tco_optimization(quotes: dict[str, Any] | None = None) -> dict[str, Any]:
    quotes = quotes if quotes is not None else load_json(QUOTES_PATH)
    lines = quotes.get("lines", [])
    head = {
        "schema_version": "1.1",
        "generated_by": "backend/tco_optimizer.py",
        "generated_at": AS_OF,
    }
    if not lines:
        return {**head, "status": "insufficient_data", "project_id": "BT-2026-018", "currency": "VND",
                "unit_basis": "line_total_vnd", "baseline_cost_vnd": 0, "optimized_cost_vnd": 0, "savings_vnd": 0,
                "savings_pct": 0, "all_specs_compliant": False, "optimization_scope": SCOPE_NOTE,
                "cost_breakdown": [], "items": [], "rejected_non_compliant_candidates": [],
                "illustrative_business_note": "Chưa có dòng BoQ nào để tối ưu."}

    items: list[dict[str, Any]] = []
    rejected: list[dict[str, Any]] = []
    base = {"device": 0, "license": 0, "warranty": 0, "accessory": 0}
    opt = {"device": 0, "license": 0, "warranty": 0, "accessory": 0}
    for line in lines:
        if type(line["quantity"]) is not int or line["quantity"] < 1:
            raise ValueError("Số lượng BoQ phải là số nguyên dương.")
        baseline = line["baseline"]
        feasible = [c for c in line["candidates"] if c.get("meets_spec") is True]
        for c in line["candidates"]:
            if not c.get("meets_spec"):
                rejected.append({
                    "boq_line": line["boq_line"], "sku": c["sku"], "total_cost_vnd": tco_total(c),
                    "reject_reason": c.get("reject_reason", "Không đạt yêu cầu kỹ thuật"),
                    "catalog_file": c["catalog_file"], "catalog_page": c["catalog_page"],
                })
        if not feasible:
            raise ValueError(f"Không có báo giá nào đạt kỹ thuật cho {line['boq_line']}")
        best = min(feasible, key=tco_total)
        for key, field in (("device", "device_cost"), ("license", "license_cost"),
                           ("warranty", "warranty_cost"), ("accessory", "accessory_cost")):
            base[key] += baseline[field]
            opt[key] += best[field]
        items.append({
            "boq_line": line["boq_line"], "item_name": line["item_name"], "quantity": line["quantity"],
            "original_sku": baseline["sku"], "alt_sku": best["sku"], "supplier": best["supplier"],
            "vendor": best.get("vendor"), "original_vendor": baseline.get("vendor"),
            "evidence_scope": ("Đối chiếu PoE trên hai bảng Cisco, cần xác nhận với hãng."
                               if best["sku"].endswith("C1300-24FP-4G") else
                               "Thông số do báo giá mẫu khai báo. Chưa có PDF kiểm chứng trong gói."),
            "device_cost": best["device_cost"], "license_cost": best["license_cost"],
            "warranty_cost": best["warranty_cost"], "accessory_cost": best["accessory_cost"],
            "baseline_line_tco_vnd": tco_total(baseline), "optimized_line_tco_vnd": tco_total(best),
            "line_savings_vnd": tco_total(baseline) - tco_total(best),
            "meets_spec": best["meets_spec"], "catalog_file": best["catalog_file"],
            "catalog_page": best["catalog_page"], "spec_summary": best["spec_summary"],
            "unit_basis": "line_total_vnd",
            **(cisco_evidence() if best["sku"].endswith("C1300-24FP-4G") else {}),
        })

    baseline_cost = sum(base.values())
    optimized_cost = sum(opt.values())
    savings = baseline_cost - optimized_cost
    return {
        **head,
        "status": "ok",
        "project_id": "BT-2026-018",
        "currency": "VND",
        "unit_basis": "line_total_vnd",
        "baseline_cost_vnd": baseline_cost,
        "optimized_cost_vnd": optimized_cost,
        "savings_vnd": savings,
        "savings_pct": round(100.0 * savings / baseline_cost, 2) if baseline_cost else 0,
        "all_specs_compliant": all(it["meets_spec"] for it in items),
        "optimization_scope": SCOPE_NOTE,
        "cost_breakdown": [
            {"label": "Thiết bị sau chiết khấu", "baseline_vnd": base["device"], "optimized_vnd": opt["device"]},
            {"label": "Bản quyền 24 kênh", "baseline_vnd": base["license"], "optimized_vnd": opt["license"]},
            {"label": "Bảo hành 36 tháng", "baseline_vnd": base["warranty"], "optimized_vnd": opt["warranty"]},
            {"label": "Phụ kiện và triển khai", "baseline_vnd": base["accessory"], "optimized_vnd": opt["accessory"]},
        ],
        "items": items,
        "rejected_non_compliant_candidates": rejected,
        "illustrative_business_note": BUSINESS_NOTE,
    }


def main() -> None:
    payload = run_tco_optimization()
    dump_json(OUT_PATH, payload)
    print(f"SAVED {OUT_PATH} | baseline={payload['baseline_cost_vnd']:,} optimized={payload['optimized_cost_vnd']:,} "
          f"savings={payload['savings_vnd']:,}")


if __name__ == "__main__":
    main()
