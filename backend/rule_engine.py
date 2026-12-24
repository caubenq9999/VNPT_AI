#!/usr/bin/env python3
"""Bộ quy tắc kiểm toán tất định cho hồ sơ dự thầu (Tech #2).

Toàn bộ phép so sánh số học, tính ngày hiệu lực bảo lãnh, đọc số tiền bằng chữ và đối chiếu
Webform với PDF được xử lý bằng mã Python thuần, không dùng mô hình ngôn ngữ.

Phạm vi trung thực:
- 12 tiêu chí của gói minh họa BT-2026-018 là bộ ca mẫu (evaluation_mode = fixture_demo_bt_2026_018).
- Corpus 279 dòng yêu cầu của Tech #1 được phân loại thật bằng audit_ehsmt_corpus(): dòng nào đủ
  toán tử và đơn vị hỗ trợ thì đi qua quy tắc, các dòng còn lại chuyển sang rà soát thủ công.
"""

from __future__ import annotations

import math
import re
import sys
from datetime import date, datetime, timedelta, timezone
from typing import Any

try:  # chạy dạng module (python -m backend.rule_engine) hoặc dạng script
    from backend.common import AS_OF, CLOSING_DATE, ROOT, SAMPLES_DIR, cisco_evidence, dump_json, load_json
except ImportError:  # pragma: no cover
    sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent.parent))
    from backend.common import AS_OF, CLOSING_DATE, ROOT, SAMPLES_DIR, cisco_evidence, dump_json, load_json

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

EHSMT_PARSED_PATH = ROOT / "data" / "samples" / "ehsmt_parsed.sample.json"
XRAY_PATH = ROOT / "data" / "samples" / "xray_result.sample.json"
OUT_PATH = SAMPLES_DIR / "audit_result.sample.json"
VN_TZ = timezone(timedelta(hours=7))

# Quy ước dung lượng: hệ thập phân SI (1 TB = 1000 GB) như nhà sản xuất ổ đĩa.
# Đơn vị nhị phân (GiB, TiB) có cơ số riêng nên khi so với GB/TB sẽ chuyển sang rà soát thủ công.
UNIT_CONVERSION: dict[str, tuple[str, float]] = {
    "w": ("W", 1.0),
    "kw": ("W", 1000.0),
    "mb": ("MB", 1.0),
    "gb": ("MB", 1000.0),
    "tb": ("MB", 1_000_000.0),
    "mib": ("MiB", 1.0),
    "gib": ("MiB", 1024.0),
    "tib": ("MiB", 1024.0 * 1024.0),
    "mbps": ("Mbps", 1.0),
    "gbps": ("Mbps", 1000.0),
    "tbps": ("Mbps", 1_000_000.0),
    "ngày": ("days", 1.0),
    "tháng": ("months", 1.0),
    "năm": ("months", 12.0),
    "mp": ("MP", 1.0),
    "cổng": ("ports", 1.0),
    "port": ("ports", 1.0),
    "vnd": ("VND", 1.0),
    "đồng": ("VND", 1.0),
}
SUPPORTED_OPERATORS = (">=", "<=", "==")

VI_DIGITS = {
    "không": 0, "một": 1, "mốt": 1, "hai": 2, "ba": 3, "bốn": 4, "tư": 4,
    "năm": 5, "lăm": 5, "sáu": 6, "bảy": 7, "bẩy": 7, "tám": 8, "chín": 9,
}
VI_SCALES = {"nghìn": 10**3, "ngàn": 10**3, "triệu": 10**6, "tỷ": 10**9, "tỉ": 10**9}
LEAD_DIGITS = ("một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "bẩy", "tám", "chín")
UNIT_AFTER_TEN = LEAD_DIGITS + ("lăm",)
UNIT_AFTER_TENS = LEAD_DIGITS + ("mốt", "lăm", "tư")


def _parse_group(tokens: list[str]) -> int | None:
    """Đọc một nhóm 1 đến 999 theo ngữ pháp chặt, trả None khi mơ hồ hoặc sai ngữ pháp."""
    if not tokens:
        return None
    hundreds, has_hundred, i = 0, False, 0
    if len(tokens) >= 2 and tokens[1] == "trăm" and (tokens[0] in LEAD_DIGITS or tokens[0] == "không"):
        hundreds, has_hundred, i = VI_DIGITS[tokens[0]], True, 2
    rest = tokens[i:]
    base = hundreds * 100
    if not rest:
        return base if has_hundred else None
    first = rest[0]
    if first in ("lẻ", "linh"):
        if has_hundred and len(rest) == 2 and rest[1] in LEAD_DIGITS:
            return base + VI_DIGITS[rest[1]]
        return None
    if first == "mười":
        if len(rest) == 1:
            return base + 10
        if len(rest) == 2 and rest[1] in UNIT_AFTER_TEN:
            return base + 10 + VI_DIGITS[rest[1]]
        return None
    if first in LEAD_DIGITS and len(rest) >= 2 and rest[1] == "mươi":
        if first == "một":
            return None
        tens = VI_DIGITS[first] * 10
        if len(rest) == 2:
            return base + tens
        if len(rest) == 3 and rest[2] in UNIT_AFTER_TENS:
            return base + tens + VI_DIGITS[rest[2]]
        return None
    if first in LEAD_DIGITS and len(rest) == 1:
        # "một trăm năm" thường hiểu là 150 nên coi là mơ hồ
        return None if has_hundred else VI_DIGITS[first]
    return None


def parse_vietnamese_currency_words(words_vi: str) -> int | None:
    """Đọc số tiền bằng chữ tiếng Việt, trả None khi sai ngữ pháp, mơ hồ hoặc có dấu âm."""
    if not isinstance(words_vi, str):
        return None
    text = words_vi.lower().strip().rstrip(".")
    text = re.sub(r"\s+(?:đồng(?: việt nam)?|vnđ|vnd)(?: chẵn)?$", "", text)
    if "-" in text:
        return None
    tokens = [t for t in re.split(r"[\s,.;:()]+", text) if t]
    if not tokens or any(t in ("âm", "trừ") for t in tokens):
        return None
    if tokens == ["không"]:
        return 0
    segments: list[tuple[list[str], int]] = []
    current: list[str] = []
    i = 0
    while i < len(tokens):
        tok = tokens[i]
        if tok in VI_SCALES:
            scale = VI_SCALES[tok]
            if tok in ("nghìn", "ngàn") and i + 1 < len(tokens) and tokens[i + 1] in ("tỷ", "tỉ"):
                scale = 10**12
                i += 1
            if not current:
                return None
            segments.append((current, scale))
            current = []
        else:
            current.append(tok)
        i += 1
    total, previous_scale = 0, None
    for group, scale in segments:
        value = _parse_group(group)
        if value is None or value == 0:
            return None
        if previous_scale is not None and scale >= previous_scale:
            return None
        previous_scale = scale
        total += value * scale
    if current:
        tail = _parse_group(current)
        if not tail or (segments and len(current) == 1 and current[0] != "mười"):
            return None  # "hai tỷ năm" không xác định rõ giá trị phần lẻ
        total += tail
    return total


def _review(note: str) -> dict[str, Any]:
    return {"status": "review", "passed": False, "delta": None, "note": note}


def _usable_number(value: Any) -> bool:
    if type(value) is int:
        return 0 <= value <= 2**53 - 1
    return isinstance(value, float) and math.isfinite(value) and value >= 0


def normalize_unit(value: float, unit: str) -> tuple[float, str] | None:
    key = str(unit).strip().lower()
    if key in UNIT_CONVERSION:
        base, factor = UNIT_CONVERSION[key]
        scaled = value * factor
        return (scaled, base) if math.isfinite(scaled) else None
    return None


def check_numeric_rule(
    req_value: Any, req_unit: str, draft_value: Any, draft_unit: str, operator: str = ">="
) -> dict[str, Any]:
    """So sánh số học có quy đổi đơn vị. Đầu vào thiếu, âm, vô hạn hoặc đơn vị lạ thì chuyển review."""
    if draft_value is None:
        return _review("Chưa có giá trị tương ứng trong hồ sơ dự thầu nháp.")
    if operator not in SUPPORTED_OPERATORS:
        return _review(f"Toán tử {operator} chưa được hỗ trợ.")
    if not (_usable_number(req_value) and _usable_number(draft_value)):
        return _review("Giá trị thiếu, âm hoặc không hữu hạn, cần kỹ sư kiểm tra.")
    req = normalize_unit(float(req_value), req_unit)
    draft = normalize_unit(float(draft_value), draft_unit)
    if req is None or draft is None:
        return _review(f"Đơn vị chưa được hỗ trợ ({req_unit} hoặc {draft_unit}).")
    (req_norm, base_req), (draft_norm, base_draft) = req, draft
    if base_req != base_draft:
        return _review(f"Khác hệ đo ({req_unit} và {draft_unit}), cần kỹ sư kiểm tra.")
    if operator == ">=":
        passed, delta = draft_norm >= req_norm, draft_norm - req_norm
    elif operator == "<=":
        passed, delta = draft_norm <= req_norm, req_norm - draft_norm
    else:
        passed, delta = abs(draft_norm - req_norm) < 1e-9, draft_norm - req_norm
    return {
        "status": "pass" if passed else "fail",
        "passed": passed,
        "req_normalized": req_norm,
        "draft_normalized": draft_norm,
        "base_unit": base_req,
        "delta": round(delta, 4),
    }


def _parse_date(value: Any) -> date | None:
    try:
        text = str(value).strip()
        if len(text) == 10:
            return date.fromisoformat(text)
        parsed = datetime.fromisoformat(text)
        if parsed.tzinfo is not None:
            parsed = parsed.astimezone(VN_TZ)
        return parsed.date()
    except (ValueError, TypeError, OverflowError):
        return None


def check_exact_text(required: str, offered: str) -> dict[str, Any]:
    """So khớp chuỗi thông số định danh như IP67, không phân biệt hoa thường và khoảng trắng."""
    if not all(isinstance(v, str) and v.strip() for v in (required, offered)):
        return _review("Thiếu giá trị để so khớp.")
    same = "".join(required.split()).lower() == "".join(offered.split()).lower()
    return {"status": "pass" if same else "fail", "passed": same, "required": required, "offered": offered}


def check_bid_security_validity(closing: Any, required_days: Any, guarantee_expiry: Any) -> dict[str, Any]:
    """Tính hiệu lực bảo lãnh theo ngày lịch GMT+7. Mốc giờ cụ thể do chuyên viên đối chiếu E-HSMT."""
    if isinstance(required_days, bool) or not isinstance(required_days, int) or required_days <= 0:
        return _review("Số ngày hiệu lực yêu cầu phải là số nguyên dương.")
    closing_date, expiry_date = _parse_date(closing), _parse_date(guarantee_expiry)
    if closing_date is None or expiry_date is None:
        return _review("Không đọc được ngày đóng thầu hoặc ngày hết hạn bảo lãnh.")
    actual = (expiry_date - closing_date).days
    return {
        "passed": actual >= required_days,
        "status": "pass" if actual >= required_days else "fail",
        "closing_date": closing_date.isoformat(),
        "guarantee_expiry": expiry_date.isoformat(),
        "required_days": required_days,
        "actual_days": actual,
        "deficit_days": max(0, required_days - actual),
    }


def check_amount_number_vs_words(amount_vnd: Any, words_vi: str) -> dict[str, Any]:
    if isinstance(amount_vnd, bool) or not isinstance(amount_vnd, int) or amount_vnd <= 0:
        return {"passed": False, "status": "review", "amount_vnd": amount_vnd, "parsed_words_vnd": None,
                "words_vi": words_vi, "note": "Số tiền bằng số phải là số nguyên dương."}
    parsed = parse_vietnamese_currency_words(words_vi)
    if parsed is None:
        return {"passed": False, "status": "review", "amount_vnd": amount_vnd, "parsed_words_vnd": None,
                "words_vi": words_vi, "note": "Không đọc chắc chắn được số tiền bằng chữ, chuyển kiểm tra thủ công."}
    ok = parsed == amount_vnd
    return {"passed": ok, "status": "pass" if ok else "fail", "amount_vnd": amount_vnd,
            "parsed_words_vnd": parsed, "words_vi": words_vi}


def check_cross_document_consistency(
    webform_qty: int,
    pdf_qty: int,
    declared_oems_for_single_line: list[str],
    draft_text: str,
    expected_employer: str,
    stale_employer_blacklist: list[str],
) -> dict[str, Any]:
    """Webform khớp PDF, một hãng mỗi dòng, có đúng tên bên mời thầu và không sót tên cũ."""
    draft_text = (draft_text or "").strip()
    expected_employer = (expected_employer or "").strip()
    if not all(type(q) is int and q > 0 for q in (webform_qty, pdf_qty)):
        return _review("Thiếu số lượng hợp lệ trên biểu mẫu hoặc PDF.")
    oems = {o.strip().lower() for o in (declared_oems_for_single_line or []) if isinstance(o, str) and o.strip()}
    qty_match = webform_qty == pdf_qty
    oem_declared = len(oems) >= 1
    single_oem_ok = len(oems) == 1
    employer_present = bool(expected_employer) and expected_employer.lower() in draft_text.lower()
    stale_hits = [s for s in stale_employer_blacklist if s and s.lower() in draft_text.lower()]
    hard_fail = (not qty_match) or (len(oems) > 1) or bool(stale_hits)
    missing_evidence = (not oem_declared) or (not employer_present)
    status = "fail" if hard_fail else ("review" if missing_evidence else "pass")
    return {
        "webform_pdf_qty_match": qty_match,
        "oem_declared": oem_declared,
        "single_oem_per_line_ok": single_oem_ok,
        "expected_employer": expected_employer,
        "employer_found_in_draft": employer_present,
        "stale_employer_hits": stale_hits,
        "status": status,
        "passed": status == "pass",
    }


def audit_ehsmt_corpus(requirements: list[dict[str, Any]]) -> dict[str, Any]:
    """Phân loại thật từng dòng yêu cầu của Tech #1 vào quy tắc hoặc rà soát thủ công."""
    rule_ready: list[dict[str, Any]] = []
    needs_manual = {"no_numeric_constraint": 0, "operator_not_supported": 0, "unit_not_supported": 0, "invalid_value": 0}
    per_package: dict[str, dict[str, int]] = {}
    trace = []
    for index, row in enumerate(requirements):
        record = {"row_index": index, "package_id": row.get("package_id"),
                  "page_number": row.get("page_number"), "status": "review"}
        trace.append(record)
        pkg = per_package.setdefault(str(row.get("package_id")), {"rows": 0, "rule_ready": 0, "manual_review": 0})
        pkg["rows"] += 1
        constraints = row.get("numeric_constraints") or []
        usable = None
        reason = "no_numeric_constraint" if not constraints else "operator_not_supported"
        for c in constraints:
            if c.get("operator") not in SUPPORTED_OPERATORS:
                continue
            if not _usable_number(c.get("value")):
                reason = "invalid_value"
                continue
            if normalize_unit(c["value"], str(c.get("unit", ""))) is None:
                reason = "unit_not_supported"
                continue
            usable = c
            break
        if usable is None:
            record["reason"] = reason
            needs_manual[reason] += 1
            pkg["manual_review"] += 1
            continue
        pkg["rule_ready"] += 1
        record.update(reason="missing_draft", constraint=usable)
        rule_ready.append({"row": row, "constraint": usable})
    example = None
    for item in rule_ready:
        row, c = item["row"], item["constraint"]
        if (row.get("package_id") == "IB2600552382" and row.get("page_number") == 9
                and c["operator"] == ">=" and c["unit"] == "cổng" and c["value"] > 0
                and "PoE++" in row.get("requirement_text", "")):
            req = float(c["value"])
            example = {
                "package_id": row["package_id"],
                "source_file": row["source_file"],
                "page_number": row["page_number"],
                "requirement_text": row["requirement_text"],
                "constraint": {"operator": c["operator"], "value": c["value"], "unit": c["unit"]},
                "without_draft": check_numeric_rule(req, c["unit"], None, c["unit"], ">="),
                "draft_source": "giá trị giả định để minh họa, chưa lấy từ E-HSDT thật",
                "with_draft_equal_to_requirement": check_numeric_rule(req, c["unit"], req, c["unit"], ">="),
                "with_draft_one_unit_below": check_numeric_rule(req, c["unit"], max(req - 1, 0), c["unit"], ">="),
            }
            break
    total = len(requirements)
    with_page = sum(1 for r in requirements if isinstance(r.get("page_number"), int) and r["page_number"] >= 1)
    return {
        "source_file": "data/samples/ehsmt_parsed.sample.json",
        "note": f"{total} dòng là mẫu đã cắt tối đa 120 dòng mỗi gói của Tech #1, không phải toàn bộ E-HSMT.",
        "total_sample_rows": total,
        "rows_with_page_number": with_page,
        "rows_with_page_number_pct": round(100.0 * with_page / total, 1) if total else 0.0,
        "rule_ready_rows": len(rule_ready),
        "manual_review_rows": total - len(rule_ready),
        "manual_review_breakdown": needs_manual,
        "rule_ready_rows_missing_draft_value": len(rule_ready),
        "per_package": per_package,
        "worked_example": example,
        "rows": trace,
    }


def _finding(**kw: Any) -> dict[str, Any]:
    kw.setdefault("deterministic", True)
    kw["evaluation_mode"] = "fixture_demo_bt_2026_018"
    return kw


def run_audit(ehsmt: dict[str, Any] | None = None, xray: dict[str, Any] | None = None) -> dict[str, Any]:
    ehsmt = ehsmt if ehsmt is not None else load_json(EHSMT_PARSED_PATH)
    xray = xray if xray is not None else load_json(XRAY_PATH)

    demo_evidence = xray.get("bt_2026_018_demo_evidence", [])
    cisco_ev = next((e for e in demo_evidence if e.get("id") == "KT-01"), None)
    cisco_page = cisco_ev["page_number"] if cisco_ev else 9
    alt_vendors = [e for e in demo_evidence if e.get("id") != "KT-01"]
    poe = check_numeric_rule(250, "W", 195, "W", ">=")
    ports = check_numeric_rule(24, "cổng", 24, "cổng", ">=")
    storage = check_numeric_rule(12, "TB", 16, "TB", ">=")
    camera_mp = check_numeric_rule(4, "MP", 4, "MP", ">=")
    delivery = check_numeric_rule(45, "ngày", 40, "ngày", "<=")
    validity = check_numeric_rule(90, "ngày", 90, "ngày", ">=")
    security = check_bid_security_validity(CLOSING_DATE, 120, "2027-04-17")
    security_amount = check_numeric_rule(15_000_000, "VND", 15_000_000, "VND", ">=")
    security_words = check_amount_number_vs_words(15_000_000, "Mười lăm triệu đồng chẵn")
    cross_doc = check_cross_document_consistency(
        24, 24, ["Cisco"],
        "Hồ sơ dự thầu gói BT-2026-018 gửi Ban Quản lý dự án CNTT về mua sắm thiết bị mạng và camera.",
        "Ban Quản lý dự án CNTT", ["Sở Thông tin cũ", "Công an tỉnh cũ"],
    )
    ingress = check_exact_text("IP67", "IP67")
    security_amount_status = "pass" if (security_amount["passed"] and security_words["passed"]) else "review"

    findings = [
        _finding(
            id="KT-01", rule_code="numeric_gte_power_w", title="Công suất cấp nguồn PoE", group="Kỹ thuật",
            status=poe["status"], page_number=32, requirement="Tổng công suất PoE ≥ 250 W",
            source="Catalogue Cisco", source_file="cisco_cat1300_hi.pdf", draftPage=cisco_page,
            value="C1300-24P-4G · 195 W",
            reason=f"Thiết bị trong bản khai thiếu {abs(int(poe['delta']))} W so với mức tối thiểu. Đã đối chiếu tại trang {cisco_page} tài liệu Cisco.",
            action=(
                f"Kiểm tra mã C1300-24FP-4G: bảng công suất PoE trang {cisco_page} ghi 375 W, bảng đặt hàng trang 15 ghi 370 W. "
                "Cả hai đều trên mức 250 W nhưng kỹ sư cần xác nhận số chính thức với hãng, hoặc xem phương án Ubiquiti 400 W và TP-Link 250 W."
            ),
            correction="C1300-24FP-4G · 370 W theo mức thấp hơn, chờ hãng xác nhận", check_detail=poe, **cisco_evidence(),
            verified_alternatives=alt_vendors,
        ),
        _finding(
            id="BL-01", rule_code="calendar_bid_security_days", title="Hiệu lực bảo lãnh dự thầu", group="Bảo lãnh",
            status=security["status"], page_number=8, requirement="Ít nhất 120 ngày từ ngày đóng thầu",
            source="Thư bảo lãnh", source_file="thu_bao_lanh_nhap.pdf", draftPage=1,
            value="110 ngày từ ngày đóng thầu",
            reason=f"Thư bảo lãnh thiếu {security['deficit_days']} ngày hiệu lực so với yêu cầu. Cần rà lại trước khi nộp.",
            action=("Đề nghị ngân hàng cấp lại thư bảo lãnh đạt thời hạn tối thiểu theo E-HSMT. Chuyên viên cần xác minh mẫu bảo lãnh, bên thụ hưởng, "
                    "số tiền, chữ ký và quy định làm rõ hoặc gia hạn áp dụng cho gói thầu."),
            correction="120 ngày từ ngày đóng thầu", check_detail=security,
        ),
        _finding(
            id="KT-02", rule_code="hitl_missing_license_channels", title="Bản quyền quản lý camera", group="Kỹ thuật",
            status="review", page_number=36, requirement="Kích hoạt đủ 24 kênh khi bàn giao",
            source="Bảng chào giá", source_file="bang_chao_gia_nhap.pdf", draftPage=3, value="Chưa ghi số kênh bản quyền",
            reason="Báo giá có liệt kê phần mềm quản lý nhưng chưa ghi rõ số kênh đã kích hoạt.",
            action="Đối chiếu phụ lục bản quyền với nhà cung cấp B và xác nhận phí kích hoạt đủ 24 kênh đã nằm trong giá vốn.",
            correction="Đã xác nhận bản quyền 24 kênh",
        ),
        _finding(
            id="KT-03", rule_code="numeric_gte_ports", title="Số cổng mạng hỗ trợ PoE", group="Kỹ thuật",
            status=ports["status"], page_number=32, requirement="Tối thiểu 24 cổng PoE",
            source="Catalogue Cisco", source_file="cisco_cat1300_hi.pdf", draftPage=cisco_page, value="24 cổng PoE",
            reason="Cả hai mã thiết bị chuyển mạch đều có đủ 24 cổng cấp nguồn PoE.", check_detail=ports,
        ),
        _finding(
            id="HS-01", rule_code="hitl_warranty_onsite_scope", title="Thời hạn bảo hành", group="Thương mại",
            status="review", page_number=41, requirement="Bảo hành tại chỗ trong 36 tháng",
            source="Cam kết bảo hành", source_file="cam_ket_bao_hanh.pdf", draftPage=2, value="36 tháng, chưa rõ địa điểm",
            reason="Thời hạn đạt 36 tháng nhưng chưa ghi rõ cam kết thực hiện tại địa điểm lắp đặt.",
            action="Yêu cầu nhà cung cấp xác nhận phạm vi bảo hành tại chỗ và rà lại chi phí triển khai.",
            correction="36 tháng tại địa điểm lắp đặt",
        ),
        _finding(
            id="BL-02", rule_code="bid_security_amount_and_words", title="Giá trị bảo lãnh dự thầu", group="Bảo lãnh",
            status=security_amount_status, page_number=8, requirement="Tối thiểu 15.000.000 đồng, khớp số và chữ",
            source="Thư bảo lãnh", source_file="thu_bao_lanh_nhap.pdf", draftPage=1, value="15.000.000 đồng",
            reason="Giá trị bảo lãnh đạt ngưỡng tối thiểu và khớp giữa phần số với phần chữ.",
            check_detail={"amount": security_amount, "words_cross_check": security_words},
        ),
        _finding(
            id="HS-02", rule_code="numeric_lte_delivery_days", title="Tiến độ bàn giao", group="Thương mại",
            status=delivery["status"], page_number=14, requirement="Trong 45 ngày kể từ khi hợp đồng có hiệu lực",
            source="Kế hoạch triển khai", source_file="ke_hoach_trien_khai.pdf", draftPage=2,
            value="40 ngày kể từ khi hợp đồng có hiệu lực", reason="Tiến độ dự kiến sớm hơn yêu cầu 5 ngày.",
            check_detail=delivery,
        ),
        _finding(
            id="KT-04", rule_code="numeric_gte_camera_mp", title="Độ phân giải camera", group="Kỹ thuật",
            status=camera_mp["status"], page_number=35, requirement="Tối thiểu 4 MP",
            source="Bảng hàng kỹ thuật", source_file="bang_hang_ky_thuat.pdf", draftPage=3, value="4 MP",
            reason="Độ phân giải bằng đúng ngưỡng tối thiểu.", check_detail=camera_mp,
        ),
        _finding(
            id="HS-03", rule_code="crossdoc_webform_pdf_qty", title="Số lượng camera", group="Biểu mẫu",
            status=cross_doc["status"], page_number=12, requirement="24 camera IP, khớp Webform và PDF",
            source="Bảng chào giá", source_file="bang_chao_gia_nhap.pdf", draftPage=3, value="24 camera IP",
            reason="Số lượng trên Webform và PDF khớp nhau, chỉ khai một hãng cho mỗi dòng, có đúng tên bên mời thầu và không sót tên cũ.",
            check_detail=cross_doc,
        ),
        _finding(
            id="KT-05", rule_code="numeric_gte_storage_tb", title="Dung lượng lưu trữ", group="Kỹ thuật",
            status=storage["status"], page_number=37, requirement="Tối thiểu 12 TB hữu dụng",
            source="Bảng hàng kỹ thuật", source_file="bang_hang_ky_thuat.pdf", draftPage=4, value="16 TB hữu dụng",
            reason="Dung lượng hữu dụng cao hơn mức tối thiểu 4 TB.", check_detail=storage,
        ),
        _finding(
            id="KT-06", rule_code="exact_ingress_rating", title="Chuẩn bảo vệ ngoài trời", group="Kỹ thuật",
            status=ingress["status"], page_number=35, requirement="IP67",
            source="Bảng hàng kỹ thuật", source_file="bang_hang_ky_thuat.pdf", draftPage=3, value="IP67",
            reason="Chuẩn bảo vệ ngoài trời trùng khớp yêu cầu trong Chương V.", check_detail=ingress,
        ),
        _finding(
            id="HS-04", rule_code="numeric_gte_bid_validity_days", title="Hiệu lực hồ sơ dự thầu", group="Biểu mẫu",
            status=validity["status"], page_number=9, requirement="Tối thiểu 90 ngày",
            source="Đơn dự thầu", source_file="don_du_thau_webform.pdf", draftPage=1, value="90 ngày",
            reason="Thời hạn trong đơn dự thầu đáp ứng yêu cầu tối thiểu.", check_detail=validity,
        ),
    ]

    counts = {
        "total": len(findings),
        "pass": sum(1 for f in findings if f["status"] == "pass"),
        "fail": sum(1 for f in findings if f["status"] == "fail"),
        "review": sum(1 for f in findings if f["status"] == "review"),
    }
    corpus = audit_ehsmt_corpus(ehsmt.get("requirements", []))
    return {
        "schema_version": "1.1",
        "generated_by": "backend/rule_engine.py",
        "generated_at": AS_OF,
        "project": {
            "id": "BT-2026-018",
            "title": "Mua sắm thiết bị mạng và hệ thống camera",
            "budget_vnd": 1_000_000_000,
            "closing_date": f"{CLOSING_DATE}T10:00:00+07:00",
            "data_status": "gói minh họa, không phải gói thầu thật",
        },
        "summary": {
            **counts,
            "evaluation_mode": "fixture_demo_bt_2026_018",
            "pass_rate_pct": round(100.0 * counts["pass"] / counts["total"], 1),
            "go_blocked": (counts["fail"] + counts["review"]) > 0,
            "blocking_ids": [f["id"] for f in findings if f["status"] != "pass"],
            "fixture_findings_with_page_number_pct": round(
                100.0 * sum(1 for f in findings if f["page_number"] >= 1) / counts["total"], 1),
            "accuracy_scope": "Chỉ chạy bộ ca minh họa. Chưa đo độ chính xác trên tập hồ sơ độc lập.",
        },
        "ehsmt_corpus_audit": corpus,
        "findings": findings,
        "compliance_disclaimer": (
            "Theo chính sách dự án, công cụ chỉ đối chiếu và đề xuất. "
            "Chuyên viên xác minh quy định từng gói, phê duyệt thay đổi và tự nộp hồ sơ."
        ),
    }


def main() -> None:
    payload = run_audit()
    dump_json(OUT_PATH, payload)
    s = payload["summary"]
    c = payload["ehsmt_corpus_audit"]
    print(f"SAVED {OUT_PATH} | pass={s['pass']} fail={s['fail']} review={s['review']} "
          f"| corpus rule_ready={c['rule_ready_rows']}/{c['total_sample_rows']}")


if __name__ == "__main__":
    main()
