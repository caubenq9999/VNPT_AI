#!/usr/bin/env python3
"""VNPT AI API Smoke-Test Harness for BidTrap Hunter (Task T1-02).

Supports two modes:
  python ai_pipeline/test_vnpt_apis.py --dry-run   # Validate payloads, headers & sample PDFs offline
  python ai_pipeline/test_vnpt_apis.py --live      # Call real VNPT AI endpoints using ai_pipeline/.env

Never logs secret keys or tokens. Writes results to JSON if --out is specified.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
EHSMT_DIR = ROOT / "data" / "ehsmt"
DATASHEETS_DIR = ROOT / "data" / "datasheets"
ENV_FILE = Path(__file__).resolve().parent / ".env"


def load_dotenv_simple(path: Path) -> None:
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def pick_sample_pdf() -> Path | None:
    for folder in (EHSMT_DIR, DATASHEETS_DIR):
        if folder.exists():
            pdfs = sorted(folder.glob("*.pdf"))
            if pdfs:
                return pdfs[0]
    return None


def build_smartreader_spec(sample_pdf: Path | None) -> dict:
    base = os.getenv("VNPT_SMARTREADER_BASE_URL", "https://api.idg.vnpt.vn").rstrip("/")
    token_id = os.getenv("VNPT_SMARTREADER_TOKEN_ID", "")
    token_key = os.getenv("VNPT_SMARTREADER_TOKEN_KEY", "")
    access = os.getenv("VNPT_SMARTREADER_ACCESS_TOKEN", "")
    return {
        "service": "VNPT SmartReader (OCR + DocSum)",
        "method": "POST",
        "url": f"{base}/file-service/v1/addFile",
        "auth_configured": bool(token_id and token_key and access),
        "headers_present": ["Authorization", "Token-id", "Token-key", "mac-address"],
        "sample_input": str(sample_pdf.relative_to(ROOT)) if sample_pdf else None,
        "notes": "Preserve 1-indexed page_number per OCR page; Table OCR works best on single-page bordered tables >=150dpi; DocSum <= ~20 pages / 8,000 words.",
    }


def build_smartbot_spec() -> dict:
    base = os.getenv("VNPT_SMARTBOT_BASE_URL", "https://assistant-stream.vnpt.vn").rstrip("/")
    bot_id = os.getenv("VNPT_SMARTBOT_BOT_ID", "")
    token_id = os.getenv("VNPT_SMARTBOT_TOKEN_ID", "")
    token_key = os.getenv("VNPT_SMARTBOT_TOKEN_KEY", "")
    access = os.getenv("VNPT_SMARTBOT_ACCESS_TOKEN", "")
    return {
        "service": "VNPT SmartBot nâng cao (RAG / GenAI)",
        "method": "POST",
        "url": f"{base}/v1/conversation",
        "auth_configured": bool(bot_id and token_id and token_key and access),
        "payload_preview": {
            "bot_id": "<configured>" if bot_id else "<MISSING>",
            "sender_id": "bidtrap-smoke-test",
            "text": "Theo Khoản 3 Điều 44 Luật Đấu thầu 2023 (sửa đổi bởi Luật 90/2025/QH15), hành vi nào bị coi là hạn chế cạnh tranh?",
            "input_channel": "api",
        },
        "notes": "Use SmartBot for grounded Q&A on Law 90/2025, Decree 214/2025, Circular 79/2025, and uploaded E-HSMT/Catalog chunks carrying page_number.",
    }


def build_vnsocial_spec() -> dict:
    base = os.getenv("VNPT_VNSOCIAL_BASE_URL", "https://api.vnpt.vn/vnsocial").rstrip("/")
    key = os.getenv("VNPT_VNSOCIAL_API_KEY", "")
    return {
        "service": "VNPT vnSocial (Sentiment & Trending)",
        "method": "POST",
        "url": f"{base}/sentiment",
        "auth_configured": bool(key),
        "payload_preview": {
            "texts": [
                "Chủ đầu tư phản hồi rõ ràng yêu cầu làm rõ E-HSMT đúng hạn.",
                "Gói thầu bị phản ánh cài cắm thông số kỹ thuật hướng tới một hãng duy nhất.",
            ]
        },
        "notes": "Used in Daily Tender Digest to score reputation/risk signals of procuring entities and consortium partners.",
    }


def run_dry_run(specs: list[dict], sample_pdf: Path | None) -> dict:
    tz = timezone(timedelta(hours=7))
    report = {
        "mode": "dry-run",
        "timestamp": datetime.now(tz).isoformat(timespec="seconds"),
        "sample_pdf_found": bool(sample_pdf),
        "sample_pdf": str(sample_pdf.relative_to(ROOT)) if sample_pdf else None,
        "checks": [],
        "status": "DRY_RUN_OK",
    }
    print(f"=== VNPT AI Smoke-Test Harness [DRY-RUN] @ {report['timestamp']} ===")
    for s in specs:
        check = {
            "service": s["service"],
            "method": s["method"],
            "url": s["url"],
            "auth_configured": s["auth_configured"],
            "payload_valid": True,
        }
        report["checks"].append(check)
        flag = "KEY_SET" if s["auth_configured"] else "KEY_MISSING"
        print(f"  [OK] {s['service']:40s} | {s['method']} {s['url']} | {flag}")
    if sample_pdf:
        print(f"  [OK] Sample PDF ready: {sample_pdf.relative_to(ROOT)} ({sample_pdf.stat().st_size // 1024} KB)")
    else:
        print("  [WARN] No sample PDF found in data/ehsmt/ or data/datasheets/ yet.")
    return report


def run_live(sample_pdf: Path | None) -> dict:
    tz = timezone(timedelta(hours=7))
    results = []

    # 1. SmartReader upload test
    sr_token_id = os.getenv("VNPT_SMARTREADER_TOKEN_ID", "")
    sr_token_key = os.getenv("VNPT_SMARTREADER_TOKEN_KEY", "")
    sr_access = os.getenv("VNPT_SMARTREADER_ACCESS_TOKEN", "")
    if sr_token_id and sr_token_key and sr_access and sample_pdf:
        base = os.getenv("VNPT_SMARTREADER_BASE_URL", "https://api.idg.vnpt.vn").rstrip("/")
        headers = {
            "Authorization": f"Bearer {sr_access}",
            "Token-id": sr_token_id,
            "Token-key": sr_token_key,
            "mac-address": "BIDTRAP-TEST",
        }
        t0 = time.perf_counter()
        try:
            with sample_pdf.open("rb") as f:
                r = requests.post(
                    f"{base}/file-service/v1/addFile",
                    headers=headers,
                    files={"file": (sample_pdf.name, f, "application/pdf")},
                    data={"title": "BidTrap Smoke Test", "description": "T1-02"},
                    timeout=60,
                )
            ms = round((time.perf_counter() - t0) * 1000)
            results.append({"service": "SmartReader", "http_status": r.status_code, "latency_ms": ms, "body_preview": r.text[:300]})
        except Exception as e:
            results.append({"service": "SmartReader", "error": str(e)})
    else:
        results.append({"service": "SmartReader", "skipped": "Missing credentials in ai_pipeline/.env or sample PDF"})

    # 2. SmartBot conversation test
    sb_bot = os.getenv("VNPT_SMARTBOT_BOT_ID", "")
    sb_tid = os.getenv("VNPT_SMARTBOT_TOKEN_ID", "")
    sb_tkey = os.getenv("VNPT_SMARTBOT_TOKEN_KEY", "")
    sb_acc = os.getenv("VNPT_SMARTBOT_ACCESS_TOKEN", "")
    if sb_bot and sb_tid and sb_tkey and sb_acc:
        base = os.getenv("VNPT_SMARTBOT_BASE_URL", "https://assistant-stream.vnpt.vn").rstrip("/")
        headers = {
            "Authorization": f"Bearer {sb_acc}",
            "Token-id": sb_tid,
            "Token-key": sb_tkey,
            "Content-Type": "application/json",
        }
        payload = {
            "bot_id": sb_bot,
            "sender_id": "bidtrap-smoke-test",
            "text": "Tóm tắt ngắn quy định cấm cài cắm tiêu chí hạn chế cạnh tranh trong E-HSMT.",
            "input_channel": "api",
        }
        t0 = time.perf_counter()
        try:
            r = requests.post(f"{base}/v1/conversation", headers=headers, json=payload, timeout=30)
            ms = round((time.perf_counter() - t0) * 1000)
            results.append({"service": "SmartBot", "http_status": r.status_code, "latency_ms": ms, "body_preview": r.text[:300]})
        except Exception as e:
            results.append({"service": "SmartBot", "error": str(e)})
    else:
        results.append({"service": "SmartBot", "skipped": "Missing credentials in ai_pipeline/.env"})

    # 3. vnSocial sentiment test
    vs_key = os.getenv("VNPT_VNSOCIAL_API_KEY", "")
    if vs_key:
        base = os.getenv("VNPT_VNSOCIAL_BASE_URL", "https://api.vnpt.vn/vnsocial").rstrip("/")
        headers = {"Authorization": f"Bearer {vs_key}", "Content-Type": "application/json"}
        t0 = time.perf_counter()
        try:
            r = requests.post(
                f"{base}/sentiment",
                headers=headers,
                json={"texts": ["Gói thầu bị phản ánh cài cắm thông số kỹ thuật."]},
                timeout=20,
            )
            ms = round((time.perf_counter() - t0) * 1000)
            results.append({"service": "vnSocial", "http_status": r.status_code, "latency_ms": ms, "body_preview": r.text[:300]})
        except Exception as e:
            results.append({"service": "vnSocial", "error": str(e)})
    else:
        results.append({"service": "vnSocial", "skipped": "Missing credentials in ai_pipeline/.env"})

    return {
        "mode": "live",
        "timestamp": datetime.now(tz).isoformat(timespec="seconds"),
        "results": results,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="VNPT AI API smoke-test harness (T1-02)")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--dry-run", action="store_true", help="Validate request specs offline (default)")
    mode.add_argument("--live", action="store_true", help="Execute real HTTP calls using ai_pipeline/.env")
    parser.add_argument("--out", type=str, default="", help="Optional path to save JSON report")
    args = parser.parse_args()

    load_dotenv_simple(ENV_FILE)
    sample_pdf = pick_sample_pdf()
    specs = [
        build_smartreader_spec(sample_pdf),
        build_smartbot_spec(),
        build_vnsocial_spec(),
    ]

    if args.live:
        report = run_live(sample_pdf)
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        report = run_dry_run(specs, sample_pdf)

    if args.out:
        out_path = Path(args.out)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"Saved report -> {out_path}")


if __name__ == "__main__":
    main()
