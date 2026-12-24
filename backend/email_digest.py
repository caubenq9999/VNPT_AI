"""Hộp thư cục bộ. Không gọi dịch vụ hoặc gửi thông báo."""
from __future__ import annotations

import sys
from datetime import date
from html import escape
from pathlib import Path

if not __package__:
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from backend.common import AS_OF_DATE, CLOSING_DATE, ROOT, SAMPLES_DIR, load_json

OUT_HTML = SAMPLES_DIR / "daily_email_preview.html"
DIGEST_PATH = ROOT / "data" / "samples" / "market_digest.sample.json"


def fmt_trieu(vnd: int) -> str:
    return f"{vnd / 1_000_000:.6f}".rstrip("0").rstrip(".").replace(".", ",")


def deadline(day: str, closing: str) -> str:
    days = (date.fromisoformat(closing) - date.fromisoformat(day)).days
    if days == 0:
        return "Đóng thầu hôm nay"
    return f"Còn {days} ngày đến đóng thầu" if days > 0 else f"Đã qua ngày đóng thầu {-days} ngày"


def render_email_html(audit=None, tco=None, pareto=None, mc=None) -> str:
    def sample(obj, name):
        return obj if obj is not None else load_json(SAMPLES_DIR / f"{name}.sample.json")

    audit = sample(audit, "audit_result")
    tco = sample(tco, "tco_optimization")
    pareto = sample(pareto, "pareto_tiers")
    mc = sample(mc, "montecarlo_result")
    # Chỉ đọc mã phiên bản. Nội dung thay đổi trong ví dụ của Tech #1 là giả định.
    public_id = escape(load_json(DIGEST_PATH)["addendum_diff_example"]["package_id"])
    date_str = date.fromisoformat(AS_OF_DATE).strftime("%d/%m/%Y")
    closing = date.fromisoformat(CLOSING_DATE).strftime("%d/%m/%Y")
    summary = audit["summary"]
    blocks = [f for f in audit["findings"] if f["id"] in summary["blocking_ids"]]
    rows = "".join(
        f'<tr><td>{escape(f["id"])}</td><td>{escape(f["title"])}</td>'
        f'<td>{escape(f["value"])}</td><td>{"Chưa đạt" if f["status"] == "fail" else "Cần rà"}</td></tr>'
        for f in blocks
    )
    stats = mc["egp_calibrated_10k"]
    prices = "".join(
        f'<tr><td>{escape(t["name"])}</td><td>{fmt_trieu(t["bid_price_vnd"])}</td>'
        f'<td>{fmt_trieu(t["cost_optimized_vnd"])}</td><td>{str(t["win_prob_pct"]).replace(".", ",")}%</td>'
        f'<td>{fmt_trieu(t["expected_profit_optimized_vnd"])}</td></tr>' for t in stats["tiers"]
    )
    cards = [
        ("Cảnh báo", "08:30", f"BT-2026-018-01 · {len(blocks)} mục chặn quyết định dự thầu",
         "Tình huống giả định nâng ngưỡng PoE từ 180 W lên 250 W. Rà lại thiết bị và bảo lãnh.", "OTT vnFace (mô phỏng)"),
        ("Bản tin sáng", "08:00", "Rà phiên bản hồ sơ trên e-GP",
         "Hậu tố -01 cần được đối chiếu với hồ sơ công khai trước khi kết luận.", "vnSocial · dữ liệu mẫu"),
        ("Báo cáo TCO", "07:45", f"BT-2026-018 · Giá vốn mẫu {fmt_trieu(tco['optimized_cost_vnd'])} triệu đồng",
         "So sánh chi phí và lợi nhuận kỳ vọng của ba mức giá chào.", "Mô phỏng 10.000 lượt"),
    ]
    buttons = ""
    headers = []
    for i, (sender, time, subject, snippet, tag) in enumerate(cards, 1):
        buttons += f"""
        <button class="mailCard {'selected' if i == 1 else ''}" data-target="mail{i}" onclick="openMail('mail{i}', this)">
          <div class="mailMeta"><span class="sender"><i class="unreadDot"></i>BidTrap {sender}</span>
          <span class="time">{time}</span></div>
          <div class="subject">{subject}</div><div class="snippet">{snippet}</div>
          <div class="tagRow"><span class="pill" style="color:#235fdb;background:#edf5ff">{tag}</span></div>
        </button>"""
        headers.append(f"""
          <div class="mailSubject">{subject}</div>
          <div class="mailHeaderBox"><div class="senderInfo"><div class="senderBadge">BT</div>
          <div class="addr"><b>BidTrap {sender}</b><br>Gửi nhóm dự thầu · Thư mẫu</div></div>
          <div class="mailDate">{date_str} · {time}<br><b style="color:#be3142">
          {deadline(AS_OF_DATE, CLOSING_DATE) if i == 1 else ""}</b></div></div>""")

    return f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hộp thư BidTrap Hunter · 3 thư minh họa</title>
  <style>
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{
      font-family: "Inter Variable", "Segoe UI", sans-serif;
      background: #e9eef6; color: #17263f; font-size: 13.5px; line-height: 1.5;
      padding: 18px;
    }}
    .shell {{
      max-width: 1280px; margin: 0 auto; background: #ffffff;
      border-radius: 14px; border: 1px solid #d5dfec;
      box-shadow: 0 10px 28px rgba(14, 32, 60, 0.08); overflow: hidden;
    }}
    /* Mail top bar */
    .topbar {{
      height: 58px; background: #ffffff; border-bottom: 1px solid #e1e7ef;
      padding: 0 20px; display: flex; align-items: center; justify-content: space-between; gap: 16px;
    }}
    .brand {{ display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 15.5px; color: #0e203c; }}
    .brandMark {{
      width: 30px; height: 30px; border-radius: 8px; background: #0e203c; color: #7aa9ff;
      display: grid; place-items: center; font-size: 13px; font-weight: 800;
    }}
    .searchBox {{
      flex: 1; max-width: 460px; height: 36px; background: #f5f7fb;
      border: 1px solid #e1e7ef; border-radius: 9px; padding: 0 12px;
      display: flex; align-items: center; gap: 8px; color: #62738c; font-size: 13px;
    }}
    .account {{ display: flex; align-items: center; gap: 10px; font-size: 12.5px; color: #485d7a; }}
    .avatar {{
      width: 32px; height: 32px; border-radius: 50%; background: #cee1ff; color: #144ba9;
      display: grid; place-items: center; font-weight: 700; font-size: 12px;
    }}

    /* 3-column desktop email client */
    .layout {{ display: grid; grid-template-columns: 188px 344px 1fr; min-height: 760px; }}
    .folders {{
      background: #f8fafd; border-right: 1px solid #e1e7ef; padding: 14px 10px;
      display: flex; flex-direction: column; gap: 4px;
    }}
    .folderItem {{
      display: flex; align-items: center; justify-content: space-between;
      padding: 9px 12px; border-radius: 8px; font-size: 13px; color: #485d7a; font-weight: 500;
    }}
    .folderItem.active {{ background: #edf5ff; color: #235fdb; font-weight: 650; }}
    .count {{
      font-size: 11.5px; font-weight: 700; background: #235fdb; color: #ffffff;
      padding: 1px 7px; border-radius: 99px;
    }}
    .countMuted {{ font-size: 11.5px; color: #62738c; font-weight: 600; }}
    .folderDivider {{ height: 1px; background: #e1e7ef; margin: 10px 8px; }}
    .folderHeading {{ font-size: 11.5px; font-weight: 650; color: #62738c; padding: 4px 12px; }}
    .labelDot {{ display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 8px; }}

    /* Email list column */
    .mailList {{ background: #ffffff; border-right: 1px solid #e1e7ef; display: flex; flex-direction: column; }}
    .listHead {{
      padding: 13px 16px; border-bottom: 1px solid #e1e7ef;
      display: flex; justify-content: space-between; align-items: center;
    }}
    .listHead b {{ font-size: 14px; color: #17263f; }}
    .listHead span {{ font-size: 12px; color: #62738c; }}
    .mailCard {{
      width: 100%; text-align: left; border: 0; background: #ffffff; cursor: pointer;
      padding: 14px 16px; border-bottom: 1px solid #edf1f7; transition: background 0.15s;
      display: block; font: inherit;
    }}
    .mailCard:hover {{ background: #f8faff; }}
    .mailCard.selected {{ background: #eef5ff; box-shadow: inset 3px 0 0 #235fdb; }}
    .mailMeta {{ display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 4px; }}
    .sender {{ font-size: 12.5px; font-weight: 650; color: #17263f; display: flex; align-items: center; gap: 6px; }}
    .unreadDot {{ width: 7px; height: 7px; border-radius: 50%; background: #235fdb; display: inline-block; }}
    .time {{ font-size: 11.5px; color: #62738c; white-space: nowrap; }}
    .subject {{ font-size: 13.5px; font-weight: 650; color: #17263f; margin-bottom: 4px; line-height: 1.35; }}
    .snippet {{ font-size: 12px; color: #62738c; line-height: 1.45; margin-bottom: 8px; }}
    .tagRow {{ display: flex; gap: 6px; flex-wrap: wrap; }}

    .pill {{
      display: inline-flex; align-items: center; gap: 5px;
      padding: 3px 9px; border-radius: 20px; font-size: 11px; font-weight: 600;
    }}
    .pill i {{ width: 6px; height: 6px; border-radius: 50%; display: inline-block; }}

    /* Reading pane */
    .reader {{ background: #f5f7fb; padding: 20px 24px; overflow-y: auto; }}
    .emailPane {{ display: none; }}
    .emailPane.active {{ display: block; }}
    .mailPaper {{
      background: #ffffff; border: 1px solid #e1e7ef; border-radius: 13px;
      padding: 22px 26px; box-shadow: 0 2px 5px rgba(18, 43, 84, 0.04);
    }}
    .mailSubject {{ font-size: 19px; font-weight: 700; color: #17263f; letter-spacing: -0.35px; line-height: 1.35; margin-bottom: 14px; }}
    .mailHeaderBox {{
      display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;
      padding-bottom: 14px; border-bottom: 1px solid #e7ebf2; margin-bottom: 16px;
    }}
    .senderInfo {{ display: flex; gap: 11px; align-items: center; }}
    .senderBadge {{
      width: 38px; height: 38px; border-radius: 10px; background: #0e203c; color: #7aa9ff;
      display: grid; place-items: center; font-weight: 700; font-size: 13px; flex-shrink: 0;
    }}
    .addr {{ font-size: 12px; color: #62738c; line-height: 1.45; }}
    .addr b {{ color: #17263f; font-size: 13px; }}
    .mailDate {{ font-size: 12px; color: #62738c; text-align: right; white-space: nowrap; }}

    .alertBox {{
      background: #fff6df; border: 1px solid #f2d58a; border-radius: 10px;
      padding: 12px 14px; color: #88520c; font-size: 13px; line-height: 1.5; margin: 14px 0;
    }}
    .infoBox {{
      background: #eff5fd; border: 1px solid #c8daf5; border-radius: 10px;
      padding: 12px 14px; color: #34527c; font-size: 13px; line-height: 1.5; margin: 14px 0;
    }}
    .kpiStrip {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 14px 0; }}
    .kpiCard {{ border: 1px solid #e1e7ef; border-radius: 10px; padding: 11px 13px; background: #f8fafd; }}
    .kpiCard small {{ display: block; font-size: 11.5px; color: #62738c; }}
    .kpiCard strong {{ display: block; font-size: 18px; margin-top: 3px; }}

    table.dataTbl {{
      width: 100%; border-collapse: collapse; border: 1px solid #e1e7ef;
      border-radius: 10px; overflow: hidden; font-size: 12.8px; margin: 12px 0;
    }}
    table.dataTbl th {{ background: #f8f9fc; color: #62738c; font-weight: 600; padding: 9px 12px; font-size: 12px; }}
    .recTag {{ background: #edf5ff; color: #235fdb; font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: 10px; margin-left: 4px; }}
    .attachments {{ display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; padding-top: 14px; border-top: 1px solid #e7ebf2; }}
    .att {{
      display: inline-flex; align-items: center; gap: 7px; padding: 7px 11px;
      border: 1px solid #d5dfec; border-radius: 8px; background: #f8fafd; font-size: 12px; color: #17263f; font-weight: 500;
    }}
    .ctaRow {{ display: flex; gap: 10px; margin-top: 16px; }}
    .btnPrimary {{
      background: #235fdb; color: #ffffff; padding: 9px 15px; border-radius: 8px;
      font-size: 12.5px; font-weight: 600; text-decoration: none; display: inline-block;
    }}
    .btnSecondary {{
      background: #ffffff; color: #17263f; border: 1px solid #d1dbe7; padding: 9px 15px; border-radius: 8px;
      font-size: 12.5px; font-weight: 600; text-decoration: none; display: inline-block;
    }}
    .signature {{
      margin-top: 18px; padding-top: 12px; border-top: 1px solid #edf1f7;
      font-size: 12px; color: #62738c; line-height: 1.55;
    }}
    .dataTbl td {{ padding: 10px 12px; border-bottom: 1px solid #e1e7ef; }}
    .dataTbl th {{ text-align: left; }}
    .dataTbl td:first-child {{ white-space: nowrap; font-weight: 600; }}
    .reader {{ min-width: 0; }}
    @media (max-width: 1120px) {{
      .layout {{ grid-template-columns: 280px minmax(0,1fr); }}
      .folders, .searchBox {{ display:none; }}
    }}
    @media (max-width: 760px) {{
      .layout {{ display:block; }}
      .reader, .mailPaper, body {{ padding:6px; }}
      .account {{ display:none; }}
      .mailPaper {{ overflow-x:auto; }}
    }}
  </style>
</head>
<body>
  <div class="shell">
    <!-- Top Mail Toolbar -->
    <div class="topbar">
      <div class="brand">
        <div class="brandMark">BT</div>
        <span>Hộp thư minh họa (Demo cục bộ)</span>
      </div>
      <div class="searchBox">BidTrap Hunter · Bản xem trước, chưa gửi thư</div>
      <div class="account">
        <span>Nhóm dự thầu</span>
        <div class="avatar">AP</div>
      </div>
    </div>

    <div class="layout">
      <!-- Left Folder Navigation -->
      <aside class="folders">
        <div class="folderItem active"><span>Hộp thư đến</span><span class="count">3</span></div>
        <div class="folderItem"><span>Cảnh báo khẩn</span><span class="countMuted">1</span></div>
        <div class="folderItem"><span>Bản tin sáng</span><span class="countMuted">1</span></div>
        <div class="folderItem"><span>Báo cáo TCO</span><span class="countMuted">1</span></div>
        <div class="folderDivider"></div>
        <div class="folderHeading">Nhãn tự động</div>
        <div class="folderItem"><span><i class="labelDot" style="background:#eb4c5e;"></i>Sửa đổi HSMT</span></div>
        <div class="folderItem"><span><i class="labelDot" style="background:#235fdb;"></i>Thị trường e-GP</span></div>
        <div class="folderItem"><span><i class="labelDot" style="background:#0aa87a;"></i>Tối ưu giá vốn</span></div>
      </aside>

      <!-- Middle Column: 3 Distinct Emails Clearly Separated -->
      <section class="mailList">
        <div class="listHead">
          <b>Ngày {date_str}</b>
          <span>3 email riêng biệt</span>
        </div>

        {buttons}
      </section>
      <section class="reader">
        <article id="mail1" class="emailPane active"><div class="mailPaper">
          {headers[0]}
          <p>Nhóm dự thầu cần xử lý các mục dưới đây trước khi chốt hồ sơ mẫu ngày {closing} lúc 10 giờ (GMT+7).</p>
          <div class="alertBox"><b>Thay đổi giả định · BT-2026-018-01</b><br>
          Ngưỡng PoE tăng từ 180 W lên <b>250 W</b>. Thiết bị 195 W thiếu 55 W.
          Vui lòng kiểm tra mã thay thế và yêu cầu ngân hàng rà thời hạn bảo lãnh.</div>
          <div class="kpiStrip">
            <div class="kpiCard"><small>Đạt</small><strong style="color:#098563">{summary["pass"]} / {summary["total"]}</strong></div>
            <div class="kpiCard"><small>Chưa đạt</small><strong style="color:#c73143">{summary["fail"]}</strong></div>
            <div class="kpiCard"><small>Cần xác minh</small><strong style="color:#ad6305">{summary["review"]}</strong></div>
          </div>
          <table class="dataTbl"><tr><th>Mã</th><th>Hạng mục</th><th>Bản nháp</th><th>Kết quả</th></tr>{rows}</table>
          <p><b>Việc cần làm</b> · Xác nhận chênh lệch 370/375 W với hãng, bù 10 ngày bảo lãnh,
          kiểm tra bản quyền 24 kênh và phạm vi bảo hành tại chỗ.</p>
          <div class="ctaRow"><span class="btnPrimary">Xem kiểm toán (minh họa)</span>
          <span class="btnSecondary">Xem bản tin (minh họa)</span></div>
          <div class="signature">OTT vnFace (mô phỏng) · Chưa gửi thông báo. Chuyên viên quyết định và tự nộp hồ sơ.</div>
        </div></article>
        <article id="mail2" class="emailPane"><div class="mailPaper">
          {headers[1]}
          <p>Hồ sơ công khai <b>{public_id}</b> có hậu tố phiên bản <b>-01</b>.
          Hãy mở các phiên bản trên e-GP và so sánh tài liệu để xác định nội dung thay đổi.</p>
          <div class="infoBox"><b>vnSocial</b><br>Dữ liệu mẫu chờ khóa API từ BTC (T1-02).
          Chưa có tín hiệu trực tiếp về chủ đầu tư.</div>
          <div class="signature">Bản tin cục bộ · Cần xác minh tại nguồn.</div>
        </div></article>
        <article id="mail3" class="emailPane"><div class="mailPaper">
          {headers[2]}
          <p>Báo giá giả định cho ba dòng hàng giảm từ {fmt_trieu(tco["baseline_cost_vnd"])} xuống
          {fmt_trieu(tco["optimized_cost_vnd"])} triệu đồng. Có {len(pareto["pareto_frontier"])} cấu hình
          trên biên Pareto. Các giá trị tiền trong bảng tính bằng triệu đồng.</p>
          <table class="dataTbl"><tr><th>Kịch bản</th><th>Giá</th><th>Vốn</th><th>Tỷ lệ thắng</th><th>Lãi kỳ vọng</th></tr>{prices}</table>
          <div class="infoBox">Mô phỏng theo nhóm e-GP có cạnh tranh, 10.000 lượt. Tỷ lệ này phụ thuộc giả định.
          Chưa kiểm định ngoài mẫu. Nhóm dự thầu cần xác nhận cấu hình và duyệt giá.</div>
        </div></article>
      </section>
    </div>
  </div>
  <script>
    function openMail(id, el) {{
      document.querySelectorAll('.emailPane').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.mailCard').forEach(c => c.classList.remove('selected'));
      document.getElementById(id).classList.add('active');
      el.classList.add('selected');
    }}
  </script>
</body>
</html>
"""


if __name__ == "__main__":
    OUT_HTML.parent.mkdir(exist_ok=True)
    OUT_HTML.write_text(render_email_html(), encoding="utf-8", newline="\\n")
