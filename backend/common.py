"""Tiện ích dùng chung cho backend BidTrap Hunter (Tech #2).

Mọi tệp mẫu đều dùng chung mốc thời gian AS_OF và cách ghi JSON để kết quả tái lập
từng byte khi chạy lại trên cùng đầu vào.
"""

from __future__ import annotations

import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
SAMPLES_DIR = ROOT / "backend" / "samples"
DATA_DIR = ROOT / "backend" / "data"

# Mốc thời gian cố định của bộ dữ liệu mẫu, có thể ghi đè bằng biến môi trường.
AS_OF = os.getenv("BIDTRAP_AS_OF", "2026-12-24T12:00:00+07:00")
_tz = timezone(timedelta(hours=7))
_moment = datetime.fromisoformat(AS_OF.replace("Z", "+00:00"))
AS_OF_DATE = (_moment.astimezone(_tz) if _moment.tzinfo else _moment).date().isoformat()
CLOSING_DATE = "2026-12-28"


def normalize_numbers(value: Any) -> Any:
    """Đổi số thực nguyên (96.0) thành số nguyên (96) để Python và Node in giống nhau."""
    if isinstance(value, float) and value.is_integer():
        return int(value)
    if isinstance(value, dict):
        return {k: normalize_numbers(v) for k, v in value.items()}
    if isinstance(value, list):
        return [normalize_numbers(v) for v in value]
    return value


def dump_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(normalize_numbers(payload), allow_nan=False, ensure_ascii=False, indent=2) + "\n"
    path.write_text(text, encoding="utf-8", newline="\n")


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def cisco_evidence() -> dict[str, Any]:
    """Vị trí bảng theo từng bản PDF của C1300-24FP-4G."""
    web = ("https://www.cisco.com/c/en/us/products/collateral/switches/"
           "catalyst-1300-series-switches/nb-06-cat1300-ser-data-sheet-cte-en.pdf")
    refs = [
        {"source": source, "pdf_page": page, "table": table, "value_w": watts}
        for source, power, ordering in (("cisco_cat1300_hi.pdf", 9, 15), (web, 20, 36))
        for page, table, watts in ((power, "Công suất PoE", 375), (ordering, "Đặt hàng", 370))
    ]
    values = [ref["value_w"] for ref in refs]
    return {"evidence_refs": refs, "spec_table_discrepancy_w": max(values) - min(values),
            "conservative_power_w": min(values), "post_fix_conservative_check_passed": min(values) >= 250}
