# 🎯 BidTrap Hunter

**Hệ thống AI Phản biện Chấm thầu Thử, Tối ưu 3 Kịch bản Giá & Giả lập Cạnh tranh Đấu thầu**  
*Dự án tham dự **VNPT AI Hackathon 2026 — Sovereign Intelligence, NOW!** | **Track 1 – The Dreamer** | **Đề 06 (AI Đấu thầu)***

[![Competition](https://img.shields.io/badge/VNPT%20AI%20Hackathon-2026-1D4ED8)](https://vnptai.io/sovereign-intelligence-now)
[![Track](https://img.shields.io/badge/Track%201-The%20Dreamer-2563EB)](https://vnptai.io/sovereign-intelligence-now)
[![Challenge](https://img.shields.io/badge/%C4%90%E1%BB%81%2006-AI%20%C4%90%E1%BA%A5u%20th%E1%BA%A7u-059669)](./summary.md)
[![Compliance](https://img.shields.io/badge/Chu%E1%BA%A9n-N%C4%90%20214%2F2025%20%7C%20TT%2079%2F2025-D97706)](./summary.md)

---

## 📌 Tổng quan

**BidTrap Hunter** giúp doanh nghiệp đi đấu thầu trên Hệ thống mạng đấu thầu quốc gia (`muasamcong.mpi.gov.vn`) **tiếp cận nhiều gói thầu hơn và nâng cao tỷ lệ thắng thầu mà không cần tăng tương ứng nhân lực**.

> **Ví dụ giá trị:** Thị trường đang cạnh tranh quanh **940 triệu**, giá vốn công ty **925 triệu** (lời 15 triệu). AI tìm cấu hình tương đương đạt 100% kỹ thuật với giá vốn **880 triệu** → chào **930 triệu**: rẻ hơn thị trường mà lời **50 triệu**.

> **Nguyên tắc pháp lý cốt lõi:** *KHÔNG* làm "AI tự bịa / tự viết E-HSDT" (tránh vi phạm hành vi gian lận tại **Điều 16 Luật Đấu thầu**). Mọi đề xuất sửa lỗi và thay thế thiết bị đều đối chiếu từ Catalog thật, trích dẫn số trang gốc và yêu cầu kỹ sư phê duyệt (*Human-in-the-loop*).

---

## 🚀 4 Trụ cột Giải pháp

| # | Trụ cột | Giải quyết vấn đề gì? |
|---|---|---|
| **1** | **Audit/Fix & Spec Fingerprint X-Ray** | Chấm thử **2 chiều** (`E-HSMT` vs `E-HSDT nháp`, Catalog, Bảo lãnh, Webform) bằng **Rule Engine Python tất định 100%**. Phát hiện hành vi **cài cắm thông số hãng ẩn** (Khoản 3 Điều 44 & NĐ 214/2025) và tự soạn công văn yêu cầu làm rõ. |
| **2** | **TCO Cost Optimization + Pareto 3-Tier** | Tối ưu **giá vốn nội bộ** (thiết bị tương đương, nhà cung cấp khác, license, bảo hành, phụ kiện) từ Kho Catalog (*Sovereign Vault*) mà vẫn đạt 100% kỹ thuật, rồi sinh **3 cấu hình**: **Giá rẻ (Tấn công)** · **Giá vừa (Cân bằng)** · **Giá cao (An toàn tuyệt đối)**. |
| **3** | **Market Benchmarking + Calibrated Monte Carlo** | Phân tích **giá trúng, mức giảm giá & hành vi bỏ giá** của các gói tương tự trong lịch sử e-GP để hiệu chỉnh phân phối đối thủ theo phân khúc (chỉ fallback `7,29%` khi thiếu dữ liệu), rồi giả lập **1.000–10.000 kịch bản** (*First-Price Sealed-Bid Auction*) → **`Win%`** & **`Expected Profit`**. |
| **4** | **Daily Tender Digest & Addendum Watch** | Quét văn bản sửa đổi E-HSMT (*Addendum Diff*), tin thị trường & rủi ro uy tín chủ đầu tư qua `vnSocial`, gửi báo cáo **Email hằng ngày** + cảnh báo khẩn **OTT `vnFace`**. |

---

## 🧩 Hệ sinh thái VNPT AI & Kiến trúc

Toàn bộ dữ liệu nhạy cảm (giá vốn, chiết khấu hãng, hồ sơ năng lực) được lưu trữ và xử lý có chủ quyền trên **VNPT Cloud** (tuân thủ **Nghị định 13/2023/NĐ-CP**):

```text
E-HSMT (PDF/Scan/Webform) + Catalog nội bộ + E-HSDT nháp
        │
        ▼
  [SmartReader] ──► OCR giữ page_number + bóc tách cấu trúc
        │
        ▼
  [SmartBot nâng cao (RAG)] ──► Luật Đấu thầu · NĐ 214/2025 · E-HSMT · Catalog
        │
        ├──► Python Rule Engine (Exact-Match 100%: bảo lãnh, toán học, Webform–PDF)
        ├──► Spec Fingerprint X-Ray (Vector DB Datasheet đa hãng)
        ├──► Market Benchmarking (Historical Bids DB: giá trúng, % giảm, đối thủ)
        ├──► TCO Cost Optimizer → Pareto / NSGA-II (3 gói: Giá rẻ / Giá vừa / Giá cao)
        └──► Calibrated Monte Carlo Engine (Win% & Expected Profit)
        │
        ▼
  [SmartUX] Dashboard theo vai trò (Kỹ sư thầu vs. Giám đốc Go/No-Go)
  [vnSocial] Quét uy tín chủ đầu tư/liên danh cho Daily Email Digest
  [vnFace] Xác thực duyệt nội bộ + cảnh báo OTT khẩn
```

---

## 👥 Đội ngũ (4 Tech)

| Mã vai | Thành viên | Phụ trách chính |
|---|---|---|
| **Tech #1** | **Nguyễn Gia Huy** | AI / Data (`Spec Fingerprint X-Ray`, `Market Benchmarking`, VNPT AI APIs, Market Digest) |
| **Tech #2** | **Khúc Thế Hồng Phong** | Backend / Thuật toán (`Rule Engine`, `TCO Cost Optimizer`, `Pareto`, `Calibrated Monte Carlo`, Daily Email, Kiến trúc) |
| **Tech #3** | **Nguyễn Xuân Hoàng** | Frontend / Prototype (4 màn hình tương tác, Slide & Video demo) |
| **Tech #4** | **Nguyễn Xuân Huy** | Lead / Proposal & Business (Đăng ký, Khảo sát, Proposal song ngữ Việt–Anh) |

---

## 📅 Lộ trình Chính (Track 1)

| Mốc thời gian | Hoạt động |
|---|---|
| **21–22/12/2026** | **Mốc 1:** Đăng ký đội, tải E-HSMT thật (Mẫu 4A) & Datasheet, test API VNPT AI (khai mạc 22/12), vẽ kiến trúc & khung UI |
| **23–24/12/2026** | **Mốc 2:** Chạy POC X-Ray, Rule Engine, Pareto, Monte Carlo & Email Digest; **Freeze Proposal Tiếng Việt** (24/12 · 23:00) |
| **25–26/12/2026** | **Mốc 3:** Dịch Proposal Tiếng Anh (song ngữ bắt buộc), làm Slide/Video demo, tự chấm 100đ & **nộp trước 16:00 ngày 26/12** |
| **29/12/2026** | Công bố Top 20 |
| **02/01/2027** | Hạn nộp MVP Vòng 2 |
| **04/01/2027** | Công bố Top 05 |
| **07/01/2027** | Đêm Chung kết |

---

## 🤖 Multi-Agent Workflow (Cho team 4 Tech)

Repo này dùng **GitHub làm bảng điều phối trực tiếp** cho các AI coding agent của cả 4 thành viên (tách file `tasks/<owner>.json` theo người → **0% merge conflict**):

1. Đọc **[AGENTS.md](./AGENTS.md)** để nắm quy tắc thư mục sở hữu và luồng commit.
2. Xem tiến độ trực quan tại **[TASKS.md](./TASKS.md)** và bảng bàn giao API/schema tại **[HANDOFF.md](./HANDOFF.md)**.
3. Tự tick task bằng 1 lệnh *(tự cập nhật JSON + render lại `TASKS.md`)*:
   ```bash
   python scripts/sync_tasks.py list --owner tech1
   python scripts/sync_tasks.py set T1-01 done --note "Đã tải 3 E-HSMT + 25 Datasheet"
   ```
4. **Auto-sync nền trên từng máy** *(tự kéo bài mới + đẩy commit đã chốt mỗi 3 phút, không auto-commit code đang dở)*:
   ```bash
   python scripts/auto_sync.py --interval 180
   ```
   Đồng thời **GitHub Action** [`.github/workflows/sync-tasks.yml`](./.github/workflows/sync-tasks.yml) tự động render lại `TASKS.md` mỗi khi ai đó push thay đổi trong `tasks/*.json` → **triệt tiêu conflict `TASKS.md`**.

---

## 📂 Tài liệu Liên quan

- 📋 **[TASKS.md](./TASKS.md)** — Bảng tiến độ tự động (17 task · 3 mốc · 3 Gates).
- 🤖 **[AGENTS.md](./AGENTS.md)** — Luật phối hợp & sở hữu thư mục cho AI Agent.
- 🤝 **[HANDOFF.md](./HANDOFF.md)** — Bảng tin bàn giao contract/schema/API/ảnh giữa 4 người.
- 📄 **[summary.md](./summary.md)** — Tài liệu tổng hợp chi tiết dự án (số liệu thị trường 2025, pháp lý, pain points 6 bước, bảng so sánh đối thủ, 4 metrics đánh giá, GTM & kế hoạch chi tiết).
- 📊 **[Google Sheet — Thông tin đội thi & Kế hoạch Vòng 1](https://docs.google.com/spreadsheets/d/1UL6jZfTZ1o2fv_BUlS3iwNTghcNHUGVdPiiyp4bvikE/edit)** — Bản đối chiếu dạng bảng tính.
- 🌐 **[Trang chính thức cuộc thi](https://vnptai.io/sovereign-intelligence-now)** — VNPT AI Hackathon 2026.
