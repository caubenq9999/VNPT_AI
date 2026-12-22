# Mục 6 — Tính khả thi về Dữ liệu, Quản trị Rủi ro & Tuân thủ Pháp lý (10 điểm)

> *Bản thảo Tiếng Việt — **Tech #1 (Nguyễn Gia Huy)** · Đề 06: **BidTrap Hunter** (VNPT AI Hackathon 2026 — Track 1: The Dreamer).*
> *Bám sát Rubric Vòng 1: `6.1 Tính khả thi về dữ liệu (5đ)` · `6.2 Quản trị rủi ro và tuân thủ (5đ)`.*

---

## 6.1. Tính khả thi về Dữ liệu & Quyền sử dụng (5 điểm)

BidTrap Hunter **không phụ thuộc vào dữ liệu bí mật chưa tiếp cận được** — toàn bộ bộ dữ liệu POC cho Vòng 1 đã được thu thập hợp pháp, công khai và kiểm chứng ngay từ ngày `22/12/2026`:

| Nhóm dữ liệu | Quy mô đã thu thập (Kiểm chứng `T1-01`) | Nguồn cung cấp hợp pháp | Quyền sử dụng & Phương án xử lý |
| :--- | :--- | :--- | :--- |
| **1. E-HSMT thật (Chương V — Mẫu 4A CNTT)** | **3 bộ PDF thật (160 trang text-native)**: `IB2600552382` (Switch & Wifi, ĐH Ngân hàng TP.HCM, 17p), `IB2600615415` (Switch, CATP Đà Nẵng, 6p), `IB2600630190` (Camera, Thuế Tuyên Quang, 137p) → trích xuất **279 yêu cầu có cấu trúc** (`data/samples/ehsmt_parsed.sample.json`). | Cổng công khai Hệ thống mạng đấu thầu quốc gia **`muasamcong.mof.gov.vn`** (tải không cần đăng nhập). | Dữ liệu mua sắm công bắt buộc công khai theo Luật Đấu thầu; lưu kèm `source_file` và `page_number` gốc. |
| **2. Datasheet / Catalogue đa hãng** | **32 PDF chính hãng (494 trang được lập chỉ mục, 61,25 MB)** từ **10 hãng**: `APC (Schneider)`, `Axis`, `Cisco`, `Dahua`, `Fortinet`, `Juniper`, `Lenovo`, `Synology`, `TP-Link`, `Ubiquiti` (`data/datasheets/manifest.json` kèm mã băm SHA-256 & URL gốc). | Trang tài liệu sản phẩm công khai của chính nhà sản xuất (gồm `cisco_cat1300_hi.pdf` đối chiếu trực tiếp `KT-01`). | Chỉ trích dẫn thông số kỹ thuật công khai và dẫn nguồn URL/trang gốc; không phân phối lại sai mục đích bản quyền. |
| **3. Dữ liệu lịch sử KQLCNT (Market Benchmarking)** | **44 bản ghi KQLCNT CNTT thật** năm 2026 (`switch_network: 16`, `camera_cctv: 14`, `server_storage: 10`, `it_bundle: 4`), trong đó **16 gói cạnh tranh (DTRR/CHCT)** có đầy đủ **`budget_vnd`, `winning_price_vnd`, `discount_pct`, `num_bidders`** (`data/historical_bids_it.json`). *(Đáng chú ý có cả gói lớn VNPT trúng thầu như `IB2600617339` 76,68 tỷ & `IB2600622765` 15,15 tỷ.)* | Cổng công khai **`muasamcong.mof.gov.vn`** (mục Kết quả lựa chọn nhà thầu). | Dữ liệu mở phục vụ phân tích thống kê `Market Benchmarking` → hiệu chỉnh Monte Carlo. |
| **4. Dữ liệu nhạy cảm nội bộ doanh nghiệp (Khi vận hành thật)** | Báo giá nhà phân phối, chiết khấu hãng, giá vốn, hợp đồng tương tự, CCCD/chứng chỉ nhân sự. | Do chính doanh nghiệp nạp vào không gian tách biệt (**Sovereign Vault**) trên **VNPT Cloud / On-Premise**. | Mã hóa at-rest & in-transit, phân quyền RBAC/ACL theo từng gói thầu; **tuyệt đối KHÔNG** dùng chung dữ liệu của doanh nghiệp này để huấn luyện hay gợi ý giá cho doanh nghiệp khác. |

---

## 6.2. Quản trị Rủi ro & Tuân thủ Pháp lý (5 điểm)

BidTrap Hunter được thiết kế theo nguyên tắc **Compliance-by-Design**, đồng bộ cả yêu cầu trực tiếp trong thể lệ cuộc thi lẫn hành lang pháp lý Việt Nam mới nhất đang có hiệu lực năm 2026:

| Nhóm rủi ro trọng yếu | Căn cứ pháp lý / Quy chuẩn áp dụng | Mức độ | Biện pháp phòng ngừa & Giảm thiểu cụ thể trong kiến trúc |
| :--- | :--- | :---: | :--- |
| **1. Rò rỉ dữ liệu cá nhân (CCCD, CV, chứng chỉ) & bí mật kinh doanh (giá vốn, chiết khấu)** | **Nghị định 13/2023/NĐ-CP** *(yêu cầu trực tiếp từ thể lệ BTC)* & **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15** *(hiệu lực **01/01/2026**)* | **Rất cao** | Lưu trữ 100% tại Việt Nam trên **VNPT Cloud / On-Premise**; ẩn danh PII (che số CCCD/SĐT) trước khi gửi log hoặc RAG; tách kho *tenant* tuyệt đối; hỗ trợ xóa sạch dữ liệu theo yêu cầu khi kết thúc gói thầu. |
| **2. Gian lận đấu thầu / AI tự bịa thông số hồ sơ** | **Điều 16 Luật Đấu thầu 22/2023/QH15** *(sửa đổi bởi **Luật 90/2025/QH15**)* — cấm làm giả/khai sai (phạt cấm thầu 3–5 năm) | **Tử huyệt** | **Cấm tuyệt đối** tính năng "AI tự viết/tự nộp E-HSDT". Mọi đề xuất thay thế mã thiết bị hoặc sửa lỗi bắt buộc đối chiếu từ **Catalog thật** kèm URL/số trang gốc và yêu cầu kỹ sư tick duyệt (*Human-in-the-loop*). |
| **3. Trách nhiệm khi AI phán đoán sai hoặc thiếu giám sát con người** | **Luật Trí tuệ nhân tạo 134/2025/QH15** *(hiệu lực **01/03/2026**)* — phân loại rủi ro & bắt buộc **Human Oversight** | **Cao** | Định vị là **Decision-Support System** (hệ hỗ trợ ra quyết định). Mọi ô OCR confidence `< 0,90` hoặc cảnh báo pháp lý chưa đủ bằng chứng tự động chuyển **Cờ vàng HITL** yêu cầu kỹ sư xác nhận + lưu **Audit Trail** đầy đủ (ai duyệt, lúc nào, dựa trên trang nào). |
| **4. Khiếu nại/kiến nghị sai sự thật gây thiệt hại tài chính** | **Khoản 3 Điều 44 Luật Đấu thầu** & **Khoản 3 Điều 15 Nghị định 214/2025/NĐ-CP** *(mất phí giải quyết kiến nghị **5–60 triệu VNĐ** nếu kiến nghị sai hoặc rút đơn)* | **Cao** | `Spec Fingerprint X-Ray` **không** tự kết luận "CĐT vi phạm pháp luật" mà xuất báo cáo **% tương thích đa hãng + bằng chứng số trang** theo giọng điệu yêu cầu làm rõ xây dựng để bộ phận Pháp chế duyệt trước khi gửi. |
| **5. Sai lệch do văn bản luật/mẫu biểu thay đổi hoặc bản sửa đổi E-HSMT** | **Nghị định 214/2025/NĐ-CP** *(thay thế NĐ 24/2024)* & **Thông tư 79/2025/TT-BTC** *(mẫu E-HSMT mới)* | **Trung bình – Cao** | Đính phiên bản văn bản pháp lý vào metadata kho RAG `SmartBot`; cơ chế **Addendum Watch** tự phát hiện hậu tố sửa đổi (`-01`, `-02` như gói thật `IB2600615415-01`) để bắt buộc rà lại giá & hiệu lực bảo lãnh. |
| **6. Sai số OCR / Lỗi độ trễ khi gặp hồ sơ 100% scan dấu đỏ** | Chất lượng đầu ra AI (V2 mục `1.3` — 5đ) | **Trung bình** | Tiền xử lý **RGB Red-Channel/Lab Suppression** giữ nét đen dưới dấu đỏ; kiểm tra chéo **số tiền bằng số ↔ bằng chữ** trên thư bảo lãnh; dùng **Async Queue + Page-Level Cache + SSE Streaming** tránh treo giao diện. |
| **7. Sở hữu trí tuệ mã nguồn & bản quyền tài liệu** | Quy định `#section-property` của BTC & giấy phép mã nguồn mở | **Thấp – Trung bình** | Khai báo đầy đủ license các thư viện open-source (`PyMuPDF`, `React`, `NumPy`, `FastAPI`); **không** commit `.env`, API key hay dữ liệu cá nhân thật vào GitHub; chỉ lưu PDF dung lượng lớn trên kho Drive phân quyền nội bộ đội thi. |
