# 📋 Bảng Tiến Độ Multi-Agent — BidTrap Hunter (Vòng 1)

> **AUTO-GENERATED** bởi `python scripts/sync_tasks.py render` từ `tasks/*.json`.  
> **KHÔNG sửa tay file này.** Để tự tick task, chạy:
> ```bash
> python scripts/sync_tasks.py set T1-01 done --note "Đã tải 3 E-HSMT + 25 Datasheet"
> ```
> *(Hạn chót nội bộ nộp bài Vòng 1: **16:00 ngày 26/12/2026** | Cập nhật lần cuối: `2026-12-24T21:54:41+07:00`)*

---

## 📊 Tổng quan Tiến độ

- **Toàn đội:** `11/17` hoàn thành — `██████████░░░░░░ 65%` *(Đang làm: **1** · Review: **0**)*
- **Mốc 1:** `5/6` — `██████████░░ 83%`
- **Mốc 2:** `6/6` — `████████████ 100%`
- **Mốc 3:** `0/5` — `░░░░░░░░░░░░ 0%`

### Tiến độ theo Thành viên

| File | Vai trò | Thành viên | Hoàn thành | Tiến độ |
|---|---|---|:---:|---|
| [`tasks/tech1.json`](./tasks/tech1.json) | Tech #1 — AI / Data (X-Ray, Market Benchmarking & Digest) | **Nguyễn Gia Huy** | `3/4` | `████████░░ 75%` |
| [`tasks/tech2.json`](./tasks/tech2.json) | Tech #2 — Backend / Thuật toán (Rule, TCO Cost Optimization, Pareto, Monte Carlo) | **Khúc Thế Hồng Phong** | `3/4` | `████████░░ 75%` |
| [`tasks/tech3.json`](./tasks/tech3.json) | Tech #3 — Frontend / Prototype | **Nguyễn Xuân Hoàng** | `2/3` | `███████░░░ 67%` |
| [`tasks/tech4.json`](./tasks/tech4.json) | Tech #4 — Lead / Proposal & Business | **Nguyễn Xuân Huy** | `2/4` | `█████░░░░░ 50%` |
| [`tasks/shared.json`](./tasks/shared.json) | Cả team | **Cả team** | `1/2` | `█████░░░░░ 50%` |

---

## Mốc 1 (21/12 – 22/12): Đăng ký, Dữ liệu thật & Dựng khung

| Done | ID | Người làm | Đầu việc | Output bàn giao | Điểm | Deadline | Trạng thái | Ghi chú |
|:---:|:---:|---|---|---|---|---|---|---|
| [x] | **`S-01`** | Cả team | Chốt tên đội, tên dự án (BidTrap Hunter), phân vai 4 Tech & nộp Form đăng ký trên web BTC | Ảnh/email xác nhận đăng ký thành công | Điều kiện dự thi | `21/12 (20:00)` | ✅ Hoàn thành | Đã xem ảnh email BTC cấp tài khoản nộp bài; không lưu thông tin đăng nhập trong repo. |
| [x] | **`T1-01`** | Nguyễn Gia Huy | Tải 2–3 bộ E-HSMT CNTT thật (Mẫu 4A), 20–30 Datasheet đa hãng & bộ dữ liệu lịch sử 30–100 gói thầu CNTT tương tự (giá gói, giá trúng, % giảm, số nhà thầu, chủ đầu tư, nhà thầu trúng) trên muasamcong | data/ehsmt/, data/datasheets/, data/historical_bids_it.json + JSON trích xuất có giữ page_number | Mục 4 & 6 (35đ) | `22/12 (18:00)` | ✅ Hoàn thành | Đã tải 3 E-HSMT thật (160p text-native), 32 datasheet PDF từ 10 hãng (61.25 MB, manifest SHA-256), 44 bản ghi KQLCNT thật (16 gói cạnh tranh) + ehsmt_parsed (279 yêu cầu giữ page_number) |
| [ ] | **`T1-02`** | Nguyễn Gia Huy | Ngày 22/12 (Khai mạc): Nhận tài liệu API từ BTC, test gọi thật SmartReader, SmartBot & vnSocial | Log test API VNPT AI chạy thành công | Mục 4 (25đ) | `22/12 (22:00)` | 🟡 Đang làm | Đã dựng harness test_vnpt_apis.py (--dry-run PASS) + .env.example + api_smoke_test.md. Chờ API Key từ BTC hoặc Free Trial vnptai.io để chạy live. |
| [x] | **`T2-01`** | Khúc Thế Hồng Phong | Thiết kế quy trình rà hồ sơ, giá vốn, Pareto, mô phỏng và thư mẫu | Ba sơ đồ PNG 2880×1640 | Mục 5 (15đ) | `22/12 (22:00)` | ✅ Hoàn thành | Dựng bằng Chrome Headless trong docs/architecture/ gồm sovereign_cloud.png, hybrid_montecarlo_flow.png, user_flow.png. Phân biệt kiến trúc mục tiêu và bản chạy cục bộ. |
| [x] | **`T3-01`** | Nguyễn Xuân Hoàng | Dựng khung Web Prototype (React/Next.js) cho 4 màn hình: Audit/Fix & X-Ray, Market Benchmark + TCO Cost Optimizer + 3 gói giá, Biểu đồ Monte Carlo Win%/Profit, Daily Digest & Go/No-Go | Repo Frontend chạy local đủ 4 màn hình khung | Mục 5 (15đ) | `22/12 (22:00)` | ✅ Hoàn thành | frontend/ · React + Vite, đủ 4 màn hình mẫu, benchmark/TCO, biểu đồ và CSV. Đã build và thử trên Chrome. Xem frontend/README.md. |
| [x] | **`T4-01`** | Nguyễn Xuân Huy | Gửi mini-survey 5 câu lấy phản hồi thực tế + gom số liệu 2025/NĐ 214/TT 79 + lập Outline 6 phần Proposal theo template BTC | Link Survey + Outline 6 phần chốt cứng | Mục 1–3 (50đ) | `22/12 (22:00)` | ✅ Hoàn thành | Đã đăng khảo sát https://tally.so/r/Eq0Wrq (đang tiếp tục gom phản hồi) và chốt dàn ý 6 phần + tổng hợp nguồn tại docs/proposal/OUTLINE.md. |

---

## Mốc 2 (23/12 – 24/12): Chạy Prototype thật & Hoàn tất Proposal Tiếng Việt

| Done | ID | Người làm | Đầu việc | Output bàn giao | Điểm | Deadline | Trạng thái | Ghi chú |
|:---:|:---:|---|---|---|---|---|---|---|
| [x] | **`T1-03`** | Nguyễn Gia Huy | POC Spec Fingerprint X-Ray (% trùng hãng + số trang) & Market Benchmarking: tìm gói tương tự, tính phân phối % giảm giá/số đối thủ (μ, σ) theo phân khúc + mẫu tin Daily Digest | xray_result.sample.json + market_benchmark.sample.json (phân phối đối thủ đã hiệu chỉnh) + sample Daily Digest | Mục 3 & 4 (40đ) | `24/12 (15:00)` | ✅ Hoàn thành | Đã chạy POC xray_engine.py (494p/10 hãng, 45 req, 3 minh chứng BT-2026-018), market_benchmark.py (16 gói cạnh tranh thật), daily_digest.py (4 updates + vnSocial schema) |
| [x] | **`T1-04`** | Nguyễn Gia Huy | Viết hoàn chỉnh Mục 4 (5 API VNPT + Market Benchmarking → Calibrated Monte Carlo + TCO/Pareto + 4 Metrics) & Mục 6 (Dữ liệu, NĐ 13, Điều 16) | Bản thảo Tiếng Việt Mục 4 & 6 | Mục 4 & 6 (35đ) | `24/12 (19:00)` | ✅ Hoàn thành | Đã hoàn tất bản thảo Tiếng Việt docs/proposal/sec4_ai.md (Mục 4 – 25đ) và docs/proposal/sec6_risk.md (Mục 6 – 10đ) cập nhật NĐ 13/2023, Luật 91/2025, Luật AI 134/2025, NĐ 214/2025, TT 79/2025. |
| [x] | **`T2-02`** | Khúc Thế Hồng Phong | Chạy quy tắc, TCO từng dòng, 2 cấu hình Pareto, 3 giá mẫu, mô phỏng và hộp thư | 5 mô-đun, FastAPI và 6 tệp trong backend/samples/ | Mục 4 & 5 (40đ) | `24/12 (15:00)` | ✅ Hoàn thành | Schema 1.1. Python sinh 4 JSON và 1 HTML trùng từng byte giữa hai lượt, Chrome chụp 1 PNG. 17 bài kiểm thử đạt. T3-02 chờ nối giao diện. |
| [x] | **`T2-03`** | Khúc Thế Hồng Phong | Viết Mục 5 về bốn màn hình, kiến trúc mục tiêu và kế hoạch MVP năm ngày | docs/proposal/sec5_arch.md | Mục 5 (15đ) | `24/12 (19:00)` | ✅ Hoàn thành | Tách 12 tiêu chí mẫu khỏi 279 dòng E-HSMT. Ghi rõ chi phí, căn cứ pháp lý, phép đo nội mẫu, năng suất cần thử và phụ thuộc API ở Vòng 2. |
| [x] | **`T3-02`** | Nguyễn Xuân Hoàng | Đổ dữ liệu thật (X-Ray, benchmark giá trúng thị trường, giá vốn trước/sau tối ưu TCO, 3 gói giá, Win%/Profit, preview Daily Email) lên 4 màn hình; chụp bộ ảnh chèn Proposal | Prototype bấm chạy mượt + 4–6 ảnh UI chất lượng cao | Mục 5 (15đ) | `24/12 (19:00)` | ✅ Hoàn thành | Đã nối đủ T1-03 và T2-02 schema 1.1 (audit, TCO, Pareto, Monte Carlo e-GP/Demo 10.000 lượt, hộp thư 3 mẫu + hỗ trợ live FastAPI /api/v1). Đã cập nhật 6 ảnh UI tại slides/screenshots/demo/, build và kiểm chứng trên Chrome. |
| [x] | **`T4-02`** | Nguyễn Xuân Huy | Viết Mục 1 (Vấn đề + Survey), Mục 2 (TAM-SAM-SOM + case 940tr: giá vốn 925tr→880tr, chào 930tr lời 50tr), Mục 3 (Cạnh tranh ≥30% vs DauThau.info, AI HSMT, Anovatech Bid Intelligence + GTM) & ghép Proposal Tiếng Việt 100% | GATE 2: Proposal Tiếng Việt hoàn chỉnh (Freeze Content) | Mục 1–3 (50đ) | `24/12 (23:00)` | ✅ Hoàn thành | Đã ghép hoàn chỉnh docs/proposal/FINAL_VI.md (đủ 6 mục 100đ + 3 sơ đồ PNG + 6 ảnh UI + ảnh Email, rà khớp toàn bộ số liệu T1/T2/T3). |

---

## Mốc 3 (25/12 – 26/12): Song ngữ Anh–Việt, Slide/Video & Nộp sớm

| Done | ID | Người làm | Đầu việc | Output bàn giao | Điểm | Deadline | Trạng thái | Ghi chú |
|:---:|:---:|---|---|---|---|---|---|---|
| [ ] | **`S-02`** | Cả team | Review & tự chấm ngược theo đủ 16 tiêu chí con thang 100đ (check Việt–Anh, khác biệt ≥30%, metrics, NĐ 13, Điều 16) | Checklist 100đ đạt ≥ 85/100 | Toàn bộ 100đ | `26/12 (12:00)` | ⬜ Chưa làm | — |
| [ ] | **`T2-04`** | Khúc Thế Hồng Phong | Quay video 2–3 phút cùng Tech #3 sau khi nối giao diện | Video minh họa rà hồ sơ, giá vốn, mô phỏng và thư mẫu | Bonus Vòng 1 | `25/12 (23:00)` | ⬜ Chưa làm | Chờ T3-02 nối mẫu 1.1. Gắn nhãn rõ các bước dùng dữ liệu giả định. |
| [ ] | **`T3-03`** | Nguyễn Xuân Hoàng | Đóng gói Slide tóm tắt (12–15 slide) nhiều sơ đồ, biểu đồ Win%/Profit & ảnh Prototype | Bộ Slide trình bày (.pptx / .pdf) | Đầu ra Vòng 1 | `25/12 (21:00)` | ⬜ Chưa làm | — |
| [ ] | **`T4-03`** | Nguyễn Xuân Huy | Dịch toàn bộ Proposal sang Tiếng Anh chuẩn thuật ngữ (E-BD, Compliance Matrix, Bid Security, Vendor Lock-in, Market Benchmarking, TCO Optimization, Calibrated Monte Carlo) & rà khớp số liệu | Proposal bản Tiếng Anh hoàn chỉnh (song ngữ bắt buộc) | Bắt buộc Vòng 1 | `25/12 (20:00)` | ⬜ Chưa làm | — |
| [ ] | **`T4-04`** | Nguyễn Xuân Huy | Nộp trọn bộ tài liệu lên Portal BTC trước giờ cao điểm & chụp ảnh biên nhận xác nhận | GATE 3: Nộp bài thành công trước 16:00 | Chốt Vòng 1 | `26/12 (16:00)` | ⬜ Chưa làm | — |

---

## 🚪 Checklist Chốt Cửa (Gates)

| Gate | Thời hạn | Tiêu chí đạt | Trạng thái | Ghi chú |
|:---:|---|---|---|---|
| **`GATE-1`** | `22/12 · 22:00` | Đã nộp form đăng ký + có 2 E-HSMT thật & 20 Datasheet + 3 sơ đồ kiến trúc + khung 4 màn UI + Outline Proposal | ✅ Đạt | Đủ S-01, T1-01, T2-01 (3 sơ đồ PNG), T3-01 (4 màn UI), T4-01 (OUTLINE + Survey). |
| **`GATE-2`** | `24/12 · 23:00` | FREEZE bản Proposal Tiếng Việt 100% (đủ 6 mục) + đã nhét ảnh Prototype (X-Ray, 3 gói giá, biểu đồ Monte Carlo Win%/Profit, Daily Email) | ✅ Đạt | Đã chốt docs/proposal/FINAL_VI.md (đủ 6/6 mục + 10 hình minh họa thật, khớp số liệu toàn bài). |
| **`GATE-3`** | `26/12 · 16:00` | Nộp xong trọn bộ Proposal song ngữ Việt–Anh + Slide (+ Video) lên Portal BTC trước 16:00 ngày 26/12 | 🔴 Chưa đạt | — |

---

## 🔗 Liên kết Nhanh

- [AGENTS.md](./AGENTS.md) — Luật phối hợp & sở hữu thư mục cho AI Agent
- [HANDOFF.md](./HANDOFF.md) — Bảng tin bàn giao schema/API/asset giữa 4 thành viên
- [summary.md](./summary.md) — Tổng hợp toàn bộ dự án & pháp lý 2025
- [Google Sheet (Kế hoạch Vòng 1)](https://docs.google.com/spreadsheets/d/1UL6jZfTZ1o2fv_BUlS3iwNTghcNHUGVdPiiyp4bvikE/edit)
