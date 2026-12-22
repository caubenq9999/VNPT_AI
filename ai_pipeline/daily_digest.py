#!/usr/bin/env python3
"""Daily Tender Digest & Addendum Watch Sample Generator (Task T1-03).

Reads real outputs from market_benchmark.sample.json and xray_result.sample.json
to build data/samples/market_digest.sample.json aligned with frontend/src/data.ts.
"""

from __future__ import annotations

import json
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
MB_PATH = ROOT / "data" / "samples" / "market_benchmark.sample.json"
XR_PATH = ROOT / "data" / "samples" / "xray_result.sample.json"
OUT_PATH = ROOT / "data" / "samples" / "market_digest.sample.json"


def main() -> None:
    mb = json.loads(MB_PATH.read_text(encoding="utf-8"))
    xr = json.loads(XR_PATH.read_text(encoding="utf-8"))
    tz = timezone(timedelta(hours=7))

    n_bids = mb["n_similar_bids"]
    disc_mean = mb["discount_mean"]
    disc_med = mb["discount_median"]
    multi = mb["segments"]["multi_bidder_it"]
    sw = mb["segments"]["switch_network"]
    cam = mb["segments"]["camera_cctv"]

    payload = {
        "schema_version": "1.0",
        "generated_at": datetime.now(tz).isoformat(timespec="seconds"),
        "digest_date": "2026-12-22",
        "recipient_role": "Giám đốc / Trưởng phòng Đấu thầu",
        # Exact match for frontend/src/data.ts updates[] shape:
        "updates": [
            {
                "type": "Sửa đổi hồ sơ",
                "time": "08:30",
                "title": "Nâng mức công suất PoE từ 180 W lên 250 W (Minh họa BT-2026-018)",
                "body": "Bản sửa đổi 01 thay đổi chỉ tiêu KT-01 ở trang 32. Đã xác minh trên PDF Cisco Catalyst 1300 (trang 9): C1300-24P-4G chỉ đạt 195 W, cần nâng lên C1300-24FP-4G (375 W) hoặc phương án thay thế TP-Link / Ubiquiti.",
                "link": "audit",
            },
            {
                "type": "Thị trường",
                "time": "08:10",
                "title": f"Cập nhật {n_bids} gói CNTT cạnh tranh thật trên muasamcong.mof.gov.vn",
                "body": (
                    f"Trung bình giảm giá {disc_mean}% (trung vị {disc_med}%). "
                    f"Riêng nhóm có ≥2 nhà thầu (n={multi['n_similar_bids']}) giảm trung bình {multi['discount_mean']}% "
                    f"với {multi['bidders_mean']} nhà thầu/gói."
                ),
                "link": "simulation",
            },
            {
                "type": "X-Ray Kỹ thuật",
                "time": "07:45",
                "title": f"Đã quét {xr['summary']['analyzed_requirements']} yêu cầu kỹ thuật trên {xr['index_stats']['total_vendors']} hãng",
                "body": (
                    f"Phát hiện {xr['summary']['high_lock_in_flags']} dòng nghi vấn tương thích tập trung 1 hãng "
                    f"và {xr['summary']['medium_review_flags']} dòng cần kỹ sư kiểm tra lại (trích dẫn 100% số trang gốc)."
                ),
                "link": "audit",
            },
            {
                "type": "Giá tham khảo",
                "time": "07:30",
                "title": "Chênh lệch mức giảm giá giữa gói Switch và gói Camera",
                "body": (
                    f"Switch/mạng (n={sw['n_similar_bids']}): giảm TB {sw['discount_mean']}% (trung vị {sw['discount_median']}%). "
                    f"Camera/CCTV (n={cam['n_similar_bids']}): giảm TB {cam['discount_mean']}% (trung vị {cam['discount_median']}%)."
                ),
                "link": "cost",
            },
        ],
        "vnsocial_sentiment_schema": {
            "status": "mock_until_t1_02_live_key",
            "note": "Schema sẵn sàng cắm trực tiếp API VNPT vnSocial sau khi nhận key từ BTC.",
            "signals": [
                {
                    "entity": "Công an TP Đà Nẵng (IB2600615415-01)",
                    "sentiment": "neutral",
                    "score": 0.62,
                    "summary": "Chưa ghi nhận phản ánh tiêu cực về hủy thầu/kiến nghị trên nguồn công khai.",
                }
            ],
        },
        "addendum_diff_example": {
            "package_id": "IB2600615415-01",
            "source_file": "IB2600615415_ChuongV_Switch_CATPDN.pdf",
            "page_number": 1,
            "detected_change": "Phiên bản thông báo -01 (có sửa đổi so với -00) — bắt buộc kỹ sư đối chiếu lại bảng giá & hiệu lực bảo lãnh.",
            "severity": "high",
        },
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"SAVED Daily Digest -> {OUT_PATH} ({len(payload['updates'])} updates)")


if __name__ == "__main__":
    main()
