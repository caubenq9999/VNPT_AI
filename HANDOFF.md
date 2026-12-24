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

## 2. Tech #2 (Khúc Thế Hồng Phong) → Tech #3 & Tech #4

- [x] T2-01 gồm ba ảnh 2880×1640 trong `docs/architecture/`. Kiến trúc Cloud là mục tiêu.
- [x] T2-02 gồm năm mô-đun và FastAPI cục bộ. `backend/samples/` có 6 tệp, gồm `audit_result.sample.json`, `tco_optimization.sample.json`, `pareto_tiers.sample.json`, `montecarlo_result.sample.json`, `daily_email_preview.html` và ảnh chụp `daily_email_preview.png`. Hai lượt Python tái lập 5 tệp, Chrome sinh PNG. 17/17 bài kiểm thử đạt.
- [x] T2-03 đã cập nhật `docs/proposal/sec5_arch.md`. 12 tiêu chí minh họa có 8 đạt, 2 lỗi, 2 cần rà. Trong 279 dòng E-HSMT, 43 dòng có điều kiện số được hỗ trợ và thiếu bản nháp, 236 cần rà tay.
- [ ] T2-04 chờ T3-02. Khung T3-01 dùng dữ liệu riêng. Chưa xác nhận kết nối React với API 1.1.

| Đường dẫn GET dưới `/api/v1` | Ánh xạ tối thiểu cho Tech #3 |
|---|---|
| `/health` và `/audit` | `data_mode=local-fixtures`. `budget_vnd / 1e6 → budget`, `closing_date → deadline` GMT+7, `findings[].page_number` cho yêu cầu, `draftPage` cho bản chào. Giữ `go_blocked` và `blocking_ids`. |
| `/tco` | `cost_breakdown[].baseline_vnd` và `optimized_vnd` chia 1e6 ra `baseline` và `optimized`. Không nhân số lượng lần hai. `alt_sku` tách `vendor` và `supplier`. |
| `/pareto` | `tier_id → id`, `bid_price_vnd / 1e6 → price`, `extra_cost_vnd / 1e6 → extra`. Ghép `config_id` với 2 cấu hình biên. Ba giá 910/930/965 triệu là mẫu. |
| `/montecarlo` | `n_trials=1000,5000,10000` (chọn một), `shift` từ -4 đến 4, `mode=egp` hoặc `demo`, `cost_vnd` tùy chọn. `price_curve[].win_prob_pct → win`, `expected_profit_vnd / 1e6 → profit`. Vốn 880 hoặc 892 triệu. |
| `/digest/preview` | HTML ba thư. Lấy `updates[]` và X-Ray riêng từ Tech #1 theo [bảng ánh xạ](backend/README.md). Không ghép cảnh báo PoE giả định với mã IB thật. |

**Các điểm cần đồng bộ trước khi ghép bài**

- Tech #1 rà `market_digest.sample.json`, ngày bản tin, nhãn vnSocial, mốc trang Cisco 9/15 và 20/36, cùng hệ số chi phí trong `sec4_ai.md`. Phối hợp Tech #4 cập nhật `sec6_risk.md` và README gốc theo Luật 91/2025, NĐ 356/2025, Luật AI 134/2025, NĐ 142/2026 và các mẫu bảo lãnh áp dụng.
- Tech #3 nối T3-02, giữ tách 42 gói minh họa và 16 gói thực có 8 gói đa nhà thầu. Thử hủy duyệt khi đổi giá hoặc bản hồ sơ. Cập nhật ảnh X-Ray, giá và biểu đồ.
- Tech #4 rà `sec3_innovation.md` và `OUTLINE.md`. OCR riêng 3,33 lần, tổng 3 API 2,45 lần. 13 giây là POC CPU cục bộ. Giá tham chiếu 940 triệu thuộc demo, e-GP 944,9 triệu. Mức 930 triệu cho 77,85% và lãi kỳ vọng 38,925 triệu trong mô phỏng. Kiểm tra đủ sáu mục và ảnh trước khi chốt GATE-2.

---

## 3. Tech #3 (Nguyễn Xuân Hoàng) → Tech #4 & Cả team

- [x] **Khung Web Prototype 4 màn hình** (`T3-01`)
  - Bàn giao lúc 21:11 ngày 21/12/2026 (GMT+7) trong [frontend/](frontend/). Xem [hướng dẫn chạy và kịch bản thử](frontend/README.md).
  - Bốn màn hình dùng dữ liệu mẫu cục bộ trong `frontend/src/data.ts`. Đã build và thử luồng duyệt, đổi báo giá, mô phỏng và xuất CSV trên Chrome. T3-02 sẽ nối dữ liệu từ T1-03 và T2-02.
- [x] **Bộ 4–6 ảnh screenshot UI sắc nét chèn Proposal** (`T3-02`)
  - *Đường dẫn:* `slides/screenshots/demo/` (6 ảnh 2880×1920 chụp từ bản build đã nối T1-03 & T2-02 schema `1.1`: `01-tong-quan.png`, `02-doi-chieu.png`, `03-gia-von.png`, `04-copilot-mo-phong.png`, `05-email.png`, `06-spec-xray.png`).
  - *Ghi chú:* Đã xác minh parity Monte Carlo 100% (`910tr: 96,07% / 28,821tr`, `930tr: 77,85% / 38,925tr`, `965tr: 15,21% / 11,1033tr`, `demo 930tr: 63,09% / 31,545tr`), tự động phát hiện FastAPI `/api/v1/*` và fallback fixtures `1.1` khi backend tắt. Sẵn sàng để Tech #2 quay video `T2-04`.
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
- [x] **Bản Proposal Tiếng Việt Freeze (`GATE-2`)** — *Chờ dịch Tiếng Anh (`T4-03`)*
  - *Đường dẫn:* [`docs/proposal/FINAL_VI.md`](docs/proposal/FINAL_VI.md) (522 dòng, đủ **6/6 mục / 100 điểm** + **10/10 hình minh họa thật** đã kiểm chứng tồn tại trên đĩa: 3 sơ đồ PNG `docs/architecture/`, 1 ảnh Email Preview `backend/samples/`, 6 ảnh UI `slides/screenshots/demo/`).
  - *Đã đồng bộ số liệu chéo:* OCR riêng `3,33×` / tổng 3 API `2,45×`; `13s` POC CPU cục bộ; mốc demo `940tr` vs trung vị e-GP `944,9tr`; `930tr` → `Win 77,85%`, lãi kỳ vọng `38,925tr` (10.000 lượt, `seed 174`); bổ sung tham chiếu pháp lý 2025–2026 từ Mục 5.
  - *Bước tiếp theo (25/12):* `T4-03` dịch sang `docs/proposal/FINAL_EN.md`, `T3-03` đóng gói Slide & `T2-04` quay Video demo sau khi `T3-02` nối xong API `T2-02`.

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
- `2026-12-24 21:05 GMT+7` · Tech #2 (Khúc Thế Hồng Phong): Hoàn tất bàn giao `T2-01` (3 sơ đồ 2880×1640), `T2-02` (schema 1.1: 5 mô-đun Python, FastAPI, 6 tệp trong `backend/samples/`, tái lập từng byte 2 lượt, 17/17 test PASS) và `T2-03` (`docs/proposal/sec5_arch.md`, 85/100 điểm thẩm định độc lập). Sẵn sàng để Tech #3 nối nốt phần backend cho `T3-02` và Tech #4 ghép `FINAL_VI.md` (`GATE-2`).
- `2026-12-24` · Tech #4 (Nguyễn Xuân Huy): Đã rà khớp số liệu (`sec2_value.md`, `sec3_innovation.md`, `OUTLINE.md`), ghép & freeze **`docs/proposal/FINAL_VI.md`** (đủ 6/6 mục 100đ + 10 hình minh họa thật, kiểm chứng 100% link ảnh), đóng `T4-02`, chốt `GATE-1` & `GATE-2` = `passed`. Sẵn sàng sang `T4-03` (dịch `FINAL_EN.md`) ngày 25/12.
- `2026-12-24 21:55 GMT+7` · Tech #3 (Nguyễn Xuân Hoàng): Hoàn thành `T3-02` — nối đầy đủ backend Tech #2 schema `1.1` (`audit_result`, `tco_optimization`, `pareto_tiers`, `montecarlo_result`, `daily_email_preview.html`) + tự động kết nối live FastAPI `/api/v1/*` khi chạy cục bộ (`src/tech2Data.ts`). Tách rõ 12 tiêu chí mẫu vs 279 dòng E-HSMT, 8 gói đa nhà thầu e-GP (`944,9tr`) vs 16 gói (`969,6tr`) vs demo (`940tr`), `BT-2026-018-01` vs `IB2600615415-01`, Human-in-the-loop hủy duyệt khi đổi tham số. Đã build PASS, kiểm chứng parity Monte Carlo 4/4 PASS, cập nhật 6 ảnh sắc nét `slides/screenshots/demo/`. Sẵn sàng sang `T3-03` (Slide) và `T2-04` (Video).
