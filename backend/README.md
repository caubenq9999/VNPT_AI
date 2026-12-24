# BidTrap Hunter · Bản thử cục bộ của Tech #2

Bộ mẫu 1.1 cho BT-2026-018 chạy trên bản sao repo có dữ liệu Tech #1. Gói cập nhật chỉ chứa phần Tech #2. Giải nén theo đường dẫn từ gốc repo, giữ nguyên `data/`, `frontend/` và `scripts/` có sẵn. Giao diện T3-01 dùng dữ liệu riêng. Bảng dưới dành cho T3-02.

## Chạy từ thư mục gốc

```powershell
$env:BIDTRAP_AS_OF = "2026-12-24T12:00:00+07:00"
python backend/run_all.py
python -m pip install -r backend/requirements.txt
python backend/test_backend.py
python -m uvicorn backend.api_server:app --host 127.0.0.1 --port 8000
```

Đã kiểm bằng CPython 3.13.11. Pipeline chỉ cần thư viện chuẩn. API và bộ test dùng thêm FastAPI, Uvicorn và thư viện HTTP cho TestClient. Chạy lại pipeline sau khi đổi dữ liệu hoặc mốc thời gian, trước khi chạy test và khởi động API. `BIDTRAP_AS_OF` mặc định như trên, ngày hiển thị tính theo GMT+7. Kiểm tra tệp mẫu dùng cùng mốc và cùng phiên bản Python.

- Đầu vào từ `data/samples/` gồm `ehsmt_parsed.sample.json`, `xray_result.sample.json`, `market_benchmark.sample.json` và `market_digest.sample.json`. Lịch sử lấy từ `data/historical_bids_it.json`. Giá và cấu hình giả định ở `backend/data/vault_quotes.json` và `backend/data/pareto_config.json`.
- `run_all.py` tính trong bộ nhớ, kiểm hợp đồng, ghi vào thư mục tạm rồi thay từng tệp. Khi thay lỗi do I/O, chương trình thử khôi phục các tệp đã thay. Không chạy song song hai tiến trình ghi.
- `backend/samples/` có **6 tệp**. Python sinh bốn JSON và `daily_email_preview.html`. Mở HTML với Chrome Headless ở 1320 × 820 CSS px, hệ số điểm ảnh 2 và chụp toàn trang thành `daily_email_preview.png`. Thay đổi HTML cần chụp lại ảnh.
- `GET /api/v1/health` đọc `DEPLOYMENT_MODE`, mặc định `local-demo`. `data_mode=local-fixtures` kể cả khi đổi tên môi trường. API thử chỉ đọc, chưa có xác thực người dùng hay cơ chế phân tách khách hàng. Chỉ dùng cục bộ. CORS cho localhost và 127.0.0.1 cổng 5173.

## Ánh xạ cho Tech #3 tại T3-02

Tất cả đường dẫn bên dưới có tiền tố `/api/v1`. Tệp JSON ở `backend/samples/`. Kiểm tra `schema_version="1.1"` trước khi đọc. Giữ tiền VND nguyên trong phép tính. Ký hiệu `/ 1e6` chỉ đổi sang triệu đồng khi hiển thị.

| Nguồn | Trường đích và cách đọc | Điều cần giữ khi nối |
|---|---|---|
| `/audit`, `audit_result.sample.json` | `project.id/title` giữ nguyên, `budget_vnd / 1e6 → budget`, `closing_date → deadline` theo GMT+7 | `findings[]` gồm `id, title, group, status, page_number, requirement, source, draftPage, value, reason, action?, correction?`. Chấp nhận `pass/fail/review`. |
| `findings[]` và `summary` | `page_number` thuộc yêu cầu, `draftPage` thuộc bản chào hoặc catalogue. Giữ `rule_code, source_file, check_detail, verified_alternatives` và `evidence_refs[].source/pdf_page/value_w` | KT-01 dùng trang 9/15 cục bộ, 20/36 web. KT-03 có trang 9 cục bộ. Đọc `blocking_ids` và `go_blocked`. Không tự chuyển sang đạt khi có gợi ý. |
| `ehsmt_corpus_audit` | `rows[].row_index` trỏ tới `requirements[]`, bắt đầu từ 0. `reason=missing_draft` có điều kiện nhưng thiếu bản nháp | 43 + 236 dòng riêng với 12 tiêu chí minh họa. `worked_example` chỉ thử số cổng. |
| X-Ray từ `data/samples/xray_result.sample.json` | Đọc riêng `summary, findings[].lock_in_risk/vendor_matches/page_number, clarification_letter_template_vi` | API audit chưa trả toàn bộ X-Ray. Phễu tĩnh 12→7→4→1 trên UI là ví dụ. |
| `/tco`, `tco_optimization.sample.json` | `cost_breakdown[].label` giữ nguyên, `baseline_vnd / 1e6 → baseline`, `optimized_vnd / 1e6 → optimized`. Tổng từ `baseline_cost_vnd, optimized_cost_vnd, savings_vnd` | `items[].alt_sku` tách `vendor, supplier`. `line_total_vnd` đã tính cả dòng, không nhân lại số lượng. `catalog_file=null` khi thiếu PDF. Hiện danh sách loại và chặn nếu `status=insufficient_data`. |
| `/pareto`, `pareto_tiers.sample.json` | `tiers[].tier_id → id`, `name, detail` giữ nguyên, `bid_price_vnd / 1e6 → price`, `extra_cost_vnd / 1e6 → extra` | Ghép `config_id` với `pareto_frontier[].id`. Vốn từng mức đã cộng phần thêm. Chọn `cost_optimized_vnd` hoặc `cost_baseline_vnd`. `recommended` chờ duyệt. |
| Thị trường từ `data/samples/market_benchmark.sample.json` | `segments.multi_bidder_it` có cùng trường `segment, n_similar_bids, discount_mean, discount_std, bidders_mean, competitive_price_vnd, fallback_used` với `market` | Mẫu UI có 42 gói, 940 triệu. Nhóm thực có 8/16 gói, trung bình 7,81%, độ lệch 10,11 điểm, 2,5 nhà thầu, mốc 944,9 triệu. Mô phỏng dùng trung vị 5,51% và độ lệch giả định 3,2. |
| `montecarlo_result.sample.json` | `egp_calibrated_10k.price_curve_by_cost["880000000" hoặc "892000000"]`. `frontend_demo_parity_10k` là nhánh UI riêng. `scenarios_by_count` có bảng tóm tắt | `tiers[]` ghép theo `tier_id`. `win_prob_pct → win` đã là %. `expected_profit_optimized_vnd` hoặc `expected_profit_baseline_vnd` chia 1e6 ra `profit`. `simulated=false` thì hiển thị thiếu dữ liệu. |
| `/montecarlo` | API trả một kịch bản. `price_curve[].bid_price_vnd / 1e6 → price`, `win_prob_pct → win`, `expected_profit_vnd / 1e6 → profit` | Gắn nhãn `mode, seed, n_trials, shift_pp, cost_vnd`. Dùng API khi đổi giá vốn, số lượt hoặc mức dịch chuyển. |
| `/digest/preview` và `market_digest.sample.json` | API trả HTML. Tab tin lấy riêng `updates[].type/time/title/body/link`, thêm khóa ổn định theo ngày và phiên bản trước khi đánh dấu đã đọc | Tech #1 ghi `digest_date=2026-12-22`, sinh ngày 23/12. Hộp thư mẫu ngày 24/12 chỉ lấy mã phiên bản công khai. Tách PoE giả định khỏi mã IB. Không hiển thị tín hiệu mẫu như tin thật. |

Ví dụ `GET /api/v1/montecarlo?n_trials=5000&shift=0.25&cost_vnd=892000000&mode=egp`. Chấp nhận 1.000, 5.000 hoặc 10.000 lượt, `shift` hữu hạn trong [-4, 4] điểm phần trăm và `mode=egp|demo`. Mặc định 10.000 lượt, dịch 0, vốn Cân bằng, `egp`. Vốn tùy chọn là số nguyên VND dương trong miền an toàn JavaScript. Vốn này chỉ đổi đường giá và điểm lãi kỳ vọng cao nhất trên lưới. Ba mức cố định vẫn giữ vốn theo từng cấu hình. Tham số sai trả HTTP 422.

Khi đổi phiên bản hồ sơ, tiêu chí, báo giá hoặc tham số, giao diện cần hủy quyết định trước và yêu cầu người có thẩm quyền duyệt lại. Bản thử chưa lưu quyết định trên máy chủ. Xem [biên bản kiểm thử](VERIFICATION_RUBRIC.md) và [Mục 5](../docs/proposal/sec5_arch.md).
