# 🤝 HANDOFF.md — Bảng Tin Bàn Giao Giữa Các Agent

File này dùng để các agent bàn giao **schema JSON, API endpoint, file dữ liệu mẫu, ảnh UI và outline** cho nhau.  
**Quy tắc:** Ai hoàn thành đầu mối bàn giao nào thì cập nhật đúng mục đó (chuyển `[ ]` → `[x]`, điền đường dẫn file/endpoint thật và timestamp).

---

## 1. Tech #1 (Nguyễn Gia Huy) → Tech #2 & Tech #3

- [ ] **Bộ dữ liệu E-HSMT thật (Mẫu 4A CNTT) & Datasheet đa hãng** (`T1-01`)
  - *Đường dẫn dự kiến:* `data/ehsmt/`, `data/datasheets/`
  - *Dữ liệu lịch sử 30–100 gói CNTT tương tự (Market Benchmarking):* `data/historical_bids_it.json`
    - *Trường đề xuất:* `package_id`, `category` (switch/server/camera...), `budget_vnd`, `winning_price_vnd`, `discount_pct`, `num_bidders`, `procuring_entity`, `winner`, `bidders[]`, `award_date`, `source_url`.
  - *Ghi chú:* Chưa bàn giao.
- [ ] **Schema JSON trích xuất E-HSMT có `page_number`** (`T1-01`)
  - *Đường dẫn dự kiến:* `data/samples/ehsmt_parsed.sample.json`
  - *Trường bắt buộc đề xuất:* `package_id`, `source_file`, `page_number`, `section` (`webform|chapter_3|chapter_5`), `requirement_text`, `numeric_constraints[]`, `unit`.
  - *Ghi chú:* Chưa bàn giao.
- [ ] **Kết quả test API VNPT AI (`SmartReader`, `SmartBot`, `vnSocial`)** (`T1-02`)
  - *Đường dẫn dự kiến:* `ai_pipeline/api_smoke_test.md`
  - *Ghi chú:* Chờ khai mạc 22/12 để nhận API key/docs từ BTC.
- [ ] **Output mẫu `Spec Fingerprint X-Ray`, `Market Benchmarking` & tin thị trường cho Daily Digest** (`T1-03`)
  - *Đường dẫn dự kiến:* `data/samples/xray_result.sample.json`, `data/samples/market_benchmark.sample.json`, `data/samples/market_digest.sample.json`
  - *Contract `market_benchmark` (Tech #1 → Tech #2 làm input Monte Carlo):* `segment`, `n_similar_bids`, `discount_mean`, `discount_std`, `bidders_mean`, `competitive_price_vnd`, `fallback_used` (true nếu dùng 7,29% toàn thị trường).
  - *Ghi chú:* Chưa bàn giao.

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
- [ ] **Link mini-survey 5 câu & Outline chốt cứng 6 phần Proposal** (`T4-01`)
  - *Đường dẫn dự kiến:* `docs/proposal/OUTLINE.md`
  - *Ghi chú:* Chưa bàn giao.
- [ ] **Bản Proposal Tiếng Việt Freeze (`GATE-2`) & Tiếng Anh (`T4-03`)**
  - *Đường dẫn dự kiến:* `docs/proposal/FINAL_VI.md`, `docs/proposal/FINAL_EN.md`
  - *Ghi chú:* Chưa bàn giao.

---

## Nhật ký Cập nhật Gần đây (Append-only)

- `2026-12-21`: Khởi tạo hệ thống Multi-Agent (`tasks/*.json`, `scripts/sync_tasks.py`, `TASKS.md`, `AGENTS.md`, `HANDOFF.md`).
- `2026-12-21`: Nâng cấp Trụ cột 2 & 3 — thêm **Market Benchmarking** (Tech #1) và **TCO Cost Optimization** (Tech #2); Monte Carlo chuyển sang **Calibrated** theo phân khúc. Thêm đối thủ **Anovatech Bid Intelligence** vào phân tích cạnh tranh.
- `2026-12-21 21:11 GMT+7` · Tech #3 bàn giao T3-01 trong `frontend/` với bốn màn hình React và kịch bản kiểm tra tại `frontend/README.md`.
- `2026-12-22` · Tech #4: Soạn mini-survey 5 câu tại `docs/proposal/SURVEY.md`; chưa tạo form, chưa gửi và chưa có phản hồi. T4-01 còn cần link khảo sát, tổng hợp nguồn và outline.
- `2026-12-22` · Tech #4: Mini-survey đã xuất bản tại https://tally.so/r/Eq0Wrq và đã đăng trong group Đấu thầu Online. Đang chờ phản hồi; T4-01 còn cần tổng hợp nguồn và chốt outline 6 phần.
- `2026-12-22` · Cả team: Người dùng xác nhận đăng ký đội thi thành công; chưa lưu ảnh/email xác nhận trong repo.
- `2026-12-22` · Cả team: Đã xem ảnh email BTC cấp tài khoản nộp bài làm bằng chứng; không lưu ảnh hoặc thông tin đăng nhập trong repo.
