# 🧪 VNPT AI API Smoke-Test & Integration Runbook (`T1-02`)

> **Trạng thái hiện tại:** `in_progress` — Đã dựng sẵn harness `ai_pipeline/test_vnpt_apis.py` + `ai_pipeline/.env.example`, đã chạy kiểm thử **offline `--dry-run` PASS**. **Chưa gọi API thật** vì đang chờ API Key / tài liệu chính thức từ BTC (hoặc Free Trial từ `vnptai.io`).

---

## 1. Hợp đồng API, Giới hạn Kỹ thuật & Đơn giá Tham khảo (`vnptai.io`)

| Nền tảng VNPT AI | Vai trò trong BidTrap Hunter | Endpoint / Giao thức | Giới hạn kỹ thuật thực tế cần thiết kế quanh nó | Free Trial & Đơn giá thương mại (chưa VAT) |
|---|---|---|---|---|
| **VNPT SmartReader** | OCR trang scan/dấu đỏ (giữ `page_number`), bóc tách giấy tờ mẫu & tóm tắt chương | `POST /file-service/v1/addFile` *(token-id, token-key, Bearer)* | Table OCR yêu cầu **bảng nằm gọn 1 trang & đủ đường kẻ** (≥150 dpi, nghiêng ≤10°); DocSum **≤ ~20 trang / 8.000 từ**; độ trễ tham khảo `10–30s/trang` | Free Trial: **150–300 trang** · `Reader 10`: **685 VNĐ/trang** *(giảm còn 643đ ở gói lớn)* |
| **VNPT SmartBot nâng cao** | RAG Q&A trên Luật 90/2025, NĐ 214/2025, TT 79/2025, E-HSMT & Catalog | `POST /v1/conversation` *(bot_id, Bearer, token-id/key)* | Phù hợp hỏi đáp trích dẫn nguồn & tóm tắt giải thích; **không** dùng thay Python Rule Engine hay bộ giải toán | Free Trial: **3.000–10.000 req** · Gói 12T: **575 VNĐ/req** |
| **VNPT vnSocial** | Quét tin tức, trending & Sentiment uy tín chủ đầu tư/liên danh cho Daily Digest | `POST /sentiment` *(API key)* | Chỉ trả tín hiệu dư luận công khai; luôn hiển thị dạng *cảnh báo tham khảo* cho lãnh đạo Go/No-Go | Theo gói tài khoản BTC cấp |
| **VNPT eKYC** *(bổ trợ)* | OCR CCCD/CMND/Passport & `Compare general` khớp ảnh nhân sự chủ chốt | `POST` *(Bearer, token-id/key)* | **Chỉ OCR giấy tờ tùy thân**, không OCR bằng cấp/hợp đồng | **800 VNĐ/req** (`eKYC 1–15`) |
| **VNPT vnFace / SmartUX** *(V2)* | Xác thực phê duyệt nội bộ / cảnh báo OTT & UI thích ứng theo vai trò | SDK / API | SmartUX là SDK web/app (không có REST API) | Theo gói BTC cấp |

---

## 2. Kết quả Kiểm thử `--dry-run` (Đã xác minh)

```text
python ai_pipeline/test_vnpt_apis.py --dry-run
-> Xác nhận cấu trúc header, endpoint, JSON payload của cả 3 API (SmartReader, SmartBot, vnSocial)
-> Exit code: 0 (sẵn sàng chạy live ngay khi điền .env)
```

*(Sẽ dán log live HTTP status + latency ms thật tại đây ngay sau khi điền `ai_pipeline/.env`.)*

---

## 3. Runbook 1 Lệnh Khi Nhận API Key từ BTC (hoặc Đăng ký Free Trial `vnptai.io`)

1. Copy file mẫu (KHÔNG commit `.env` lên Git!):
   ```bash
   cp ai_pipeline/.env.example ai_pipeline/.env
   ```
2. Điền thông tin `Token-id`, `Token-key`, `Access Token`, `Bot ID` từ Portal BTC (hoặc Free Trial `https://vnptai.io`).
3. Chạy kiểm thử gọi thật:
   ```bash
   python ai_pipeline/test_vnpt_apis.py --live --out ai_pipeline/live_smoke_result.json
   ```
4. Đối chiếu độ trễ P50/P95 và dán bảng kết quả vào mục `4.3` của [sec4_ai.md](../docs/proposal/sec4_ai.md), sau đó đánh dấu `T1-02` hoàn thành:
   ```bash
   python scripts/sync_tasks.py set T1-02 done --note "Đã gọi thật thành công SmartReader, SmartBot & vnSocial"
   ```
