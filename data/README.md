# `data/` — Bộ dữ liệu Thật của BidTrap Hunter (Tech #1: Nguyễn Gia Huy)

Toàn bộ dữ liệu trong thư mục này được thu thập hợp pháp từ các nguồn công khai (**`muasamcong.mof.gov.vn`** và trang tài liệu chính hãng của các nhà sản xuất phần cứng CNTT). **Không có dữ liệu bịa đặt hoặc thông tin cá nhân (CCCD/token).**

## Cấu trúc & Nguồn dữ liệu

| Đường dẫn | Nội dung | Quy mô đã kiểm chứng | Lưu trên Git? |
|---|---|---|---|
| `data/ehsmt/` | 3 file PDF **Chương V (Yêu cầu kỹ thuật)** thật năm 2026 từ `muasamcong.mof.gov.vn` (`IB2600552382`, `IB2600615415`, `IB2600630190`) | **3 PDF · 160 trang** (`100% text_native`) · ~2,0 MB | Có (đủ nhẹ) |
| `data/datasheets/manifest.json` | Danh mục kiểm chứng **32 datasheet PDF chính hãng từ 10 hãng** (SHA-256, số trang, URL gốc) | **32 PDF · 10 hãng · 61,25 MB** | Có (`manifest.json` + mẫu nhỏ `cisco_cat1300_hi.pdf`) |
| `data/datasheets/*.pdf` | Toàn bộ 32 file PDF gốc (494 trang được lập chỉ mục bởi `xray_engine.py`) | 61,25 MB | **Upload đầy đủ lên Google Drive nhóm** (xem `HANDOFF.md`) |
| `data/historical_bids_it.json` | 44 bản ghi KQLCNT CNTT thật trên `muasamcong.mof.gov.vn` (`16` gói cạnh tranh DTRR/CHCT có đủ `budget_vnd`, `winning_price_vnd`, `discount_pct`, `num_bidders`) | **44 bản ghi** (`switch_network: 16`, `camera_cctv: 14`, `server_storage: 10`, `it_bundle: 4`) | Có |
| `data/samples/ehsmt_parsed.sample.json` | Kết quả bóc tách Chương V có giữ `page_number` 1-indexed & `Smart Page Router` metrics | **279 yêu cầu có cấu trúc** | Có |
| `data/samples/xray_result.sample.json` | Output `Spec Fingerprint X-Ray` (45 yêu cầu + 3 minh chứng thật `BT-2026-018`) | 494 trang index · 10 hãng | Có |
| `data/samples/market_benchmark.sample.json` | Phân phối `% giảm giá` & số nhà thầu thật làm input **Calibrated Monte Carlo** cho Tech #2 | Đúng contract `HANDOFF.md` & `frontend/src/data.ts` | Có |
| `data/samples/market_digest.sample.json` | Mẫu tin **Daily Tender Digest** + schema `vnSocial` + cảnh báo sửa đổi `-01` | 4 updates khớp `frontend/src/data.ts` | Có |

## Cách tái lập toàn bộ Pipeline (1 lệnh)

```bash
python ai_pipeline/build_historical_bids.py
python ai_pipeline/ehsmt_parser.py
python ai_pipeline/market_benchmark.py
python ai_pipeline/xray_engine.py
python ai_pipeline/daily_digest.py
python ai_pipeline/test_vnpt_apis.py --dry-run
```
