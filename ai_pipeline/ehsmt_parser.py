#!/usr/bin/env python3
"""Parse real public E-HSMT Chương V PDFs while strictly preserving 1-indexed page_number.

Implements Smart Page Router classification (text_native vs scanned_image) so
VNPT SmartReader OCR is only triggered on pages that genuinely lack embedded text.
Outputs: data/samples/ehsmt_parsed.sample.json
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import pymupdf

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
EHSMT_DIR = ROOT / "data" / "ehsmt"
OUT_PATH = ROOT / "data" / "samples" / "ehsmt_parsed.sample.json"

UNIT_PATTERN = r"(?:Mbps|Gbps|Tbps|Mpps|GB|TB|MB|W|kW|MP|mm|cm|m|inch|U|port|cổng|giờ|tháng|năm|ngày|VHz|Hz|dB|°C|VA|kVA|VDC|VAC)"
CONSTRAINT_RE = re.compile(
    rf"(?:(≥|>=|tối thiểu|không nhỏ hơn|ít nhất|<=|≤|tối đa|không quá|bằng)\s*)?(\d+(?:[.,]\d+)?)\s*({UNIT_PATTERN})\b",
    re.IGNORECASE,
)

TECH_KEYWORDS = [
    "poe", "switch", "cổng", "port", "gbps", "mbps", "mpps", "sfp", "vlan", "camera",
    "mp", "ip67", "ip66", "ik10", "wdr", "h.265", "onvif", "lưu trữ", "tb", "hdd",
    "ssd", "raid", "bảo hành", "tháng", "cpu", "ram", "wifi", "wi-fi", "ieee", "802.3",
    "802.11", "nguồn", "watt", "băng thông", "bandwidth", "latency", "redundan", "stack",
    "chuyển mạch", "throughput", "firewall", "dpi", "ips", "vpn", "ups",
]


def infer_package_id(filename: str) -> str:
    m = re.match(r"(IB\d+)", filename)
    return m.group(1) if m else Path(filename).stem


def extract_constraints(text: str) -> list[dict]:
    out = []
    seen = set()
    for m in CONSTRAINT_RE.finditer(text):
        op_raw = (m.group(1) or "").lower().strip()
        val_raw = m.group(2).replace(",", ".")
        unit = m.group(3)
        if op_raw in ("≥", ">=", "tối thiểu", "không nhỏ hơn", "ít nhất"):
            op = ">="
        elif op_raw in ("≤", "<=", "tối đa", "không quá"):
            op = "<="
        elif op_raw == "bằng":
            op = "=="
        else:
            op = "exact_or_unspecified"
        key = (op, val_raw, unit.lower())
        if key in seen:
            continue
        seen.add(key)
        try:
            val_num = float(val_raw)
        except ValueError:
            continue
        out.append({"operator": op, "value": val_num, "unit": unit, "raw": m.group(0).strip()})
    return out[:12]


def parse_pdf(path: Path) -> tuple[dict, list[dict]]:
    doc = pymupdf.open(str(path))
    package_id = infer_package_id(path.name)
    text_pages = 0
    scan_pages = 0
    records = []

    for idx in range(doc.page_count):
        page_num = idx + 1  # Strictly 1-indexed
        raw_text = doc[idx].get_text("text") or ""
        clean = re.sub(r"[ \t]+", " ", raw_text).strip()
        is_text = len(clean) >= 80
        page_type = "text_native" if is_text else "scanned_image"
        if is_text:
            text_pages += 1
        else:
            scan_pages += 1

        if not is_text:
            continue

        # Split into meaningful requirement lines/sentences
        lines = [ln.strip() for ln in clean.splitlines() if len(ln.strip()) >= 18]
        for ln in lines:
            low = ln.lower()
            if not any(kw in low for kw in TECH_KEYWORDS):
                continue
            constraints = extract_constraints(ln)
            if not constraints and len(ln) < 35:
                continue
            section = "chapter_5"
            if "chương iii" in low or "tiêu chuẩn đánh giá" in low:
                section = "chapter_3"
            elif "webform" in low or "biểu mẫu" in low:
                section = "webform"
            primary_unit = constraints[0]["unit"] if constraints else None
            records.append({
                "package_id": package_id,
                "source_file": path.name,
                "page_number": page_num,
                "page_type": page_type,
                "section": section,
                "requirement_text": ln[:400],
                "numeric_constraints": constraints,
                "unit": primary_unit,
            })

    summary = {
        "package_id": package_id,
        "source_file": path.name,
        "total_pages": doc.page_count,
        "text_native_pages": text_pages,
        "scanned_image_pages": scan_pages,
        "scan_ratio_pct": round(100.0 * scan_pages / doc.page_count, 2) if doc.page_count else 0.0,
        "extracted_requirements": len(records),
        "smart_router_ocr_savings_pct": round(100.0 * text_pages / doc.page_count, 2) if doc.page_count else 0.0,
        "naive_smartreader_cost_vnd": doc.page_count * 685,
        "routed_smartreader_cost_vnd": scan_pages * 685,
    }
    doc.close()
    return summary, records


def main() -> None:
    pdfs = sorted(EHSMT_DIR.glob("*.pdf"))
    if not pdfs:
        raise SystemExit(f"No E-HSMT PDFs found in {EHSMT_DIR}")

    summaries = []
    all_records = []
    for p in pdfs:
        s, recs = parse_pdf(p)
        summaries.append(s)
        # Keep up to 120 high-signal requirements per package for clean sample JSON
        quant_first = sorted(recs, key=lambda r: (-len(r["numeric_constraints"]), r["page_number"]))
        all_records.extend(quant_first[:120])
        print(
            f"PARSED {p.name}: {s['total_pages']}p (text={s['text_native_pages']}, scan={s['scanned_image_pages']}) "
            f"| {len(recs)} reqs | OCR savings={s['smart_router_ocr_savings_pct']}%"
        )

    total_pages = sum(s["total_pages"] for s in summaries)
    total_scan = sum(s["scanned_image_pages"] for s in summaries)
    payload = {
        "schema_version": "1.0",
        "generated_by": "ai_pipeline/ehsmt_parser.py",
        "corpus_summary": {
            "total_files": len(summaries),
            "total_pages": total_pages,
            "total_text_native_pages": total_pages - total_scan,
            "total_scanned_pages": total_scan,
            "overall_scan_ratio_pct": round(100.0 * total_scan / total_pages, 2) if total_pages else 0.0,
            "naive_smartreader_ocr_vnd_ex_vat": total_pages * 685,
            "smart_router_ocr_vnd_ex_vat": total_scan * 685,
            "packages": summaries,
        },
        "requirements": all_records,
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\nSAVED {len(all_records)} structured requirements -> {OUT_PATH}")


if __name__ == "__main__":
    main()
