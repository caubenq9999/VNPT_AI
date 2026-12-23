# 🤝 HANDOFF.md — Bảng Tin Bàn Giao Giữa Các Agent

File này dùng để các agent bàn giao **schema JSON, API endpoint, file dữ liệu mẫu, ảnh UI và outline** cho nhau.  
**Quy tắc:** Ai hoàn thành đầu mối bàn giao nào thì cập nhật đúng mục đó (chuyển `[ ]` → `[x]`, điền đường dẫn file/endpoint thật và timestamp).

---

## 1. Tech #1 (Nguyễn Gia Huy) → Tech #2 & Tech #3

- [x] **Bộ dữ liệu E-HSMT thật (Mẫu 4A CNTT) & Datasheet đa hãng** (`T1-01`)
  - *Đường dẫn:* `data/ehsmt/` (3 PDF Chương V thật 2026: `IB2600552382`, `IB2600615415`, `IB2600630190` — 160/160 trang `text_native`), `data/datasheets/manifest.json` (32 PDF chính hãng từ 10 hãng, 61,25 MB — toàn bộ bản PDF gốc lưu trên Google Drive nhóm `2. Data & Pipeline (Tech #1)/datasheets`, Git giữ `manifest.json` + mẫu nhỏ `cisco_cat1300_hi.pdf`).
  - *Dữ liệu lịch sử 44 gói CNTT thật trên `muasamcong.mof.gov.vn`:* `data/historical_bids_it.json` (**16 gói cạnh tranh DTRR/CHCT** có đủ `budget_vnd`, `winning_price_vnd`, `discount_pct`, `num_bidders`; `switch_network: 16`, `camera_cctv: 14`, `server_storage: 10`, `it_bundle: 4`).
  - *Ghi chú:* Đã xác minh trực tiếp nguồn công khai ngày `22/12/2026`.
- [x] **Schema JSON trích xuất E-HSMT có `page_number`** (`T1-01`)
  - *Đường dẫn:* `data/samples/ehsmt_parsed.sample.json` (279 yêu cầu có cấu trúc, giữ `page_number` 1-indexed + `page_type` của `Smart Page Router`).
- [ ] **Kết quả test API VNPT AI (`SmartReader`, `SmartBot`, `vnSocial`)** (`T1-02`)
  - *Đường dẫn:* `ai_pipeline/api_smoke_test.md`, `ai_pipeline/test_vnpt_apis.py` (`--dry-run` PASS), `ai_pipeline/.env.example`.
  - *Ghi chú:* `in_progress` — chờ API Key/docs từ BTC (hoặc Free Trial `vnptai.io`) để chạy `--live`.
- [x] **Output mẫu `Spec Fingerprint X-Ray`, `Market Benchmarking` & tin thị trường cho Daily Digest** (`T1-03`)
  - *Đường dẫn:* `data/samples/xray_result.sample.json` (index 494 trang/10 hãng, 45 yêu cầu, 3 minh chứng thật `BT-2026-018`: Cisco `C1300-24P-4G 195W` vs `C1300-24FP-4G 375W` p.9, Ubiquiti `400W` p.2, TP-Link `250W` p.9), `data/samples/market_benchmark.sample.json` (khớp exact contract `HANDOFF.md` & `frontend/src/data.ts`), `data/samples/market_digest.sample.json` (4 updates + schema `vnSocial` + `addendum_diff_example`).
  - *Bản thảo Proposal V1 (`T1-04`):* Đã bàn giao `docs/proposal/sec4_ai.md` (Mục 4 — 25đ) & `docs/proposal/sec6_risk.md` (Mục 6 — 10đ).

---

## 2. Tech #2 (Khúc Thế Hồng Phong) → Tech #3

- [ ] **3 sơ đồ kiến trúc PNG** (`T2-01`)
  - *Đường dẫn dự kiến:* `docs/architecture/sovereign_cloud.png`, `hybrid_montecarlo_flow.png`, `user_flow.png`
  - *Ghi chú:* Chưa bàn giao.
- [ ] **API Endpoint & JSON output: Rule Engine Audit/Fix** (`T2-02`)
  - *Endpoint / file mẫu dự kiến:* `backend/samples/audit_result.sample.json`
  - *Ghi chú:* Chưa bàn giao.
- [ ] **API Endpoint & JSON output: TCO Cost Optimizer** (`T2-02`)
  - *Endpoint / file mẫu dự kiến:* `backend/samples/tco_optimization.sample.json`
  - *Trường đề xuất:* `baseline_cost_vnd`, `optimized_cost_vnd`, `savings_vnd`, `items[]` (`boq_line`, `original_sku`, `alt_sku`, `supplier`, `device_cost`, `license_cost`, `warranty_cost`, `accessory_cost`, `meets_spec`, `catalog_page`).
  - *Ghi chú:* Chưa bàn giao.
- [ ] **API Endpoint & JSON output: Pareto 3 gói (Giá rẻ – Giá vừa – Giá cao)** (`T2-02`)
  - *Endpoint / file mẫu dự kiến:* `backend/samples/pareto_tiers.sample.json`
  - *Ghi chú:* Chưa bàn giao.
- [ ] **API Endpoint & JSON output: Calibrated Monte Carlo (`Win%` & `Expected Profit`, input từ `market_benchmark`)** (`T2-02`)
  - *Endpoint / file mẫu dự kiến:* `backend/samples/montecarlo_result.sample.json`
  - *Ghi chú:* Chưa bàn giao.
- [ ] **Template & ảnh mẫu Daily Email Digest** (`T2-02`)
  - *Đường dẫn dự kiến:* `backend/samples/daily_email_preview.html`
  - *Ghi chú:* Chưa bàn giao.

---

## 3. Tech #3 (Nguyễn Xuân Hoàng) → Tech #4 & Cả team

- [x] **Khung Web Prototype 4 màn hình** (`T3-01`)
  - Bàn giao lúc 21:11 ngày 21/12/2026 (GMT+7) trong [frontend/](frontend/). Xem [hướng dẫn chạy và kịch bản thử](frontend/README.md).
  - Bốn màn hình dùng dữ liệu mẫu cục bộ trong `frontend/src/data.ts`. Đã build và thử luồng duyệt, đổi báo giá, mô phỏng và xuất CSV trên Chrome. T3-02 sẽ nối dữ liệu từ T1-03 và T2-02.
- [ ] **Bộ 4–6 ảnh screenshot UI sắc nét chèn Proposal** (`T3-02`)
  - *Đường dẫn dự kiến:* `docs/proposal/assets/`
  - *Ghi chú:* Chưa bàn giao.
- [ ] **Bộ Slide tóm tắt (12–15 slide) & Video demo 2–3 phút** (`T3-03`, `T2-04`)
  - *Đường dẫn dự kiến:* `slides/`
  - *Ghi chú:* Chưa bàn giao.

---

## 4. Tech #4 (Nguyễn Xuân Huy) → Cả team

- [x] **Xác nhận đăng ký đội thi thành công** (`S-01`)
  - *Ghi chú:* Đã xem ảnh email BTC cấp tài khoản nộp bài; không lưu ảnh hoặc thông tin đăng nhập trong repo.
- [x] **Link mini-survey 5 câu & Outline chốt cứng 6 phần Proposal** (`T4-01`)
  - *Link khảo sát:* https://tally.so/r/Eq0Wrq (thiết kế câu hỏi tại [`docs/proposal/SURVEY.md`](docs/proposal/SURVEY.md), đã đăng group Đấu thầu Online, đang tiếp tục thu thập phản hồi).
  - *Outline 6 phần (100đ / 16 tiêu chí con):* [`docs/proposal/OUTLINE.md`](docs/proposal/OUTLINE.md) — đồng bộ đầy đủ với `sec4_ai.md` & `sec6_risk.md` (Tech #1), kèm bảng tham chiếu chung & từ điển thuật ngữ Việt–Anh.
- [ ] **Bản Proposal Tiếng Việt Freeze (`GATE-2`) & Tiếng Anh (`T4-03`)**
  - *Đường dẫn:* Đã hoàn thiện & push `docs/proposal/sec1_problem.md` (20đ), `sec2_value.md` (15đ), `sec3_innovation.md` (15đ) — khớp `sec4_ai.md`, `sec6_risk.md` & `OUTLINE.md`.
  - *Còn thiếu để ghép `FINAL_VI.md`:* cập nhật số `n` khảo sát cuối từ `https://tally.so/r/Eq0Wrq`, nhận `sec5_arch.md` + 3 sơ đồ PNG (`T2-01/T2-03` — Tech #2) và 4–6 ảnh UI (`T3-02` — Tech #3).

---

## Nhật ký Cập nhật Gần đây (Append-only)

- `2026-12-21`: Khởi tạo hệ thống Multi-Agent (`tasks/*.json`, `scripts/sync_tasks.py`, `TASKS.md`, `AGENTS.md`, `HANDOFF.md`).
- `2026-12-21`: Nâng cấp Trụ cột 2 & 3 — thêm **Market Benchmarking** (Tech #1) và **TCO Cost Optimization** (Tech #2); Monte Carlo chuyển sang **Calibrated** theo phân khúc. Thêm đối thủ **Anovatech Bid Intelligence** vào phân tích cạnh tranh.
- `2026-12-21 21:11 GMT+7` · Tech #3 bàn giao T3-01 trong `frontend/` với bốn màn hình React và kịch bản kiểm tra tại `frontend/README.md`.
- `2026-12-22` · Tech #4: Soạn mini-survey 5 câu tại `docs/proposal/SURVEY.md`; chưa tạo form, chưa gửi và chưa có phản hồi. T4-01 còn cần link khảo sát, tổng hợp nguồn và outline.
- `2026-12-22` · Tech #4: Mini-survey đã xuất bản tại https://tally.so/r/Eq0Wrq và đã đăng trong group Đấu thầu Online. Đang chờ phản hồi; T4-01 còn cần tổng hợp nguồn và chốt outline 6 phần.
- `2026-12-22` · Cả team: Người dùng xác nhận đăng ký đội thi thành công; chưa lưu ảnh/email xác nhận trong repo.
- `2026-12-22` · Cả team: Đã xem ảnh email BTC cấp tài khoản nộp bài làm bằng chứng; không lưu ảnh hoặc thông tin đăng nhập trong repo.
- `2026-12-23` · Tech #1 (Nguyễn Gia Huy): Hoàn thành `T1-01` (3 E-HSMT Chương V thật 160p text-native + 32 datasheet PDF từ 10 hãng + 44 bản ghi KQLCNT thật trên `muasamcong.mof.gov.vn`), `T1-03` (POC `xray_engine`, `market_benchmark`, `daily_digest` khớp `frontend/src/data.ts`), `T1-04` (`docs/proposal/sec4_ai.md` & `sec6_risk.md`); `T1-02` đang `in_progress` chờ key BTC để chạy `ai_pipeline/test_vnpt_apis.py --live`.
- `2026-12-23` · Tech #4 (Nguyễn Xuân Huy): Hoàn thành `T4-01` — chốt dàn ý 6 phần / 16 tiêu chí con (100đ), bảng tham chiếu chung và từ điển thuật ngữ Việt–Anh tại `docs/proposal/OUTLINE.md` (đồng bộ với `sec4_ai.md`, `sec6_risk.md` và khảo sát https://tally.so/r/Eq0Wrq).
- `2026-12-23` · Tech #4 (Nguyễn Xuân Huy): Hoàn thiện và push bản nộp Mục 1–3 (50/100đ): `docs/proposal/sec1_problem.md`, `sec2_value.md` (TAM/SAM/SOM bottom-up + ví dụ TCO minh họa), `sec3_innovation.md` (ma trận 10 năng lực chứng minh 60% khác biệt, Unit Economics từ COGS `sec4_ai.md`, GTM 4 giai đoạn). Chờ `sec5_arch.md` (Tech #2), ảnh UI (Tech #3) & kết quả khảo sát cuối để ghép `FINAL_VI.md`.

- Tech #3 · T3-02 đã nối 3 JSON T1-03 vào prototype: Spec X-Ray (45 tiêu chí, 3 mục rà lại, mở đúng trang PDF), benchmark e-GP (16 gói, giá tham chiếu 969,6 triệu trên gói 1 tỷ), và 4 tin thị trường. Bộ 6 ảnh để ráp proposal ở slides/screenshots/demo/. Các hình Audit/Fix, TCO/Pareto, Monte Carlo và email vẫn minh họa phần đang chờ T2-02. Mốc 940 triệu trong ví dụ TCO của proposal là giả định minh họa.
