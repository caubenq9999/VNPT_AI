# BidTrap Hunter — Tổng hợp Dự án (VNPT AI Hackathon 2026)

> **Hệ thống AI Phản biện Chấm thầu Thử, Tối ưu 3 Kịch bản Giá & Giả lập Cạnh tranh Đấu thầu (Chuẩn Nghị định 214/2025/NĐ-CP)**  
> *Dành cho doanh nghiệp đi đấu thầu trên Hệ thống mạng đấu thầu quốc gia (`muasamcong.mpi.gov.vn`).*

---

## 1. Thông tin Cuộc thi & Các Mốc Quan trọng

| Hạng mục | Chi tiết |
|---|---|
| **Cuộc thi** | VNPT AI Hackathon 2026 — **Sovereign Intelligence, NOW!** |
| **Trang chính thức** | https://vnptai.io/sovereign-intelligence-now |
| **Bảng thi** | **Track 1 – The Dreamer** (Xây dựng giải pháp & MVP ứng dụng hệ sinh thái VNPT AI) |
| **Đề bài chọn** | **Đề 06 (AI Đấu thầu):** Giúp doanh nghiệp tiếp cận nhiều cơ hội đấu thầu hơn, nâng cao khả năng thắng thầu mà không cần gia tăng tương ứng nguồn lực |
| **Sản phẩm bắt buộc Vòng 1** | Proposal mô tả ý tưởng (`.docx` / slide) **song ngữ Tiếng Việt & Tiếng Anh** *(video thuyết minh tùy chọn)* |
| **Sheet quản lý team** | [Thông tin đội thi & Kế hoạch Vòng 1](https://docs.google.com/spreadsheets/d/1UL6jZfTZ1o2fv_BUlS3iwNTghcNHUGVdPiiyp4bvikE/edit) |

### Lịch trình Track 1
- **22/12/2026:** Khai mạc / Mở cổng nộp bài & nhận tài liệu API VNPT AI
- **26/12/2026:** Đóng cổng đăng ký & nộp bài Vòng 1 *(team đặt mục tiêu nộp trước **16:00**)*
- **27/12/2026:** Chấm Vòng 1 → **29/12/2026:** Công bố Top 20 *(≥ 70/100 điểm)*
- **02/01/2027:** Đóng cổng nộp MVP Vòng 2 *(song ngữ Việt–Anh + demo chạy được)*
- **04/01/2027:** Công bố Top 05 → **07/01/2027:** Đêm Chung kết (10' pitch + 5' Q&A)

### Cơ cấu giải thưởng (Track 1)
- **Giải Nhất:** 100 triệu VNĐ tiền mặt + 100 triệu Voucher VNPT AI + 60 triệu Voucher VNPT Cloud
- **Giải Nhì:** 50 triệu VNĐ tiền mặt + 100 triệu Voucher VNPT AI + 40 triệu Voucher VNPT Cloud
- **Giải Ba:** 30 triệu VNĐ tiền mặt + 100 triệu Voucher VNPT AI + 30 triệu Voucher VNPT Cloud
- *(Đội thi giữ toàn quyền sở hữu trí tuệ đối với ý tưởng và mã nguồn).*

---

## 2. Bối cảnh Thị trường, Pháp lý 2025 & Pain Points

### 2.1. Số liệu Thị trường Đấu thầu qua mạng (2025)
- **106.113 gói thầu** tổ chức qua mạng (**99,99%** tổng số gói thuộc diện đấu thầu mạng), tổng giá trị khoảng **1,2 triệu tỷ đồng** *(toàn thị trường đăng tải ~124.304 gói, ~1,435 triệu tỷ đồng)*.
- **27.863 nhà thầu** hoạt động thường xuyên & **14.664 bên mời thầu / chủ đầu tư**.
- Trung bình **2,78 nhà thầu/gói thầu**, trong đó **72,2% số gói thầu có dưới 3 nhà thầu tham dự** → Doanh nghiệp bỏ lỡ nhiều cơ hội do quá tải đọc hồ sơ và ngại rủi ro loại oan.
- Tỷ lệ tiết kiệm trung bình qua đấu thầu mạng năm 2025: **7,29%** *(cơ sở tham chiếu cho mô phỏng cạnh tranh)*.

### 2.2. Hành lang Pháp lý Trọng yếu (Cập nhật 2025)
1. **Luật Đấu thầu số 22/2023/QH15** *(sửa đổi, bổ sung theo Luật số 90/2025/QH15)*:
   - **Điều 16 (Hành vi bị cấm — Gian lận):** Khai sai thông số, tài liệu không trung thực có thể bị cấm đấu thầu 3–5 năm → **Nguyên tắc vàng: KHÔNG làm "AI tự bịa/tự viết E-HSDT"**; mọi đề xuất sửa phải dựa trên Catalog thật & có người duyệt (*Human-in-the-loop*).
   - **Khoản 3 Điều 44:** Cấm cài cắm tiêu chí hạn chế cạnh tranh, tạo lợi thế không bình đẳng cho một nhà thầu cụ thể.
2. **Nghị định 214/2025/NĐ-CP** *(ban hành 04/08/2025, 14 Chương 146 Điều)*: Quy định chi tiết thi hành Luật Đấu thầu về lựa chọn nhà thầu (thay thế NĐ 24/2024, NĐ 115/2024, NĐ 17/2025).
3. **Thông tư 79/2025/TT-BTC** *(Bộ Tài chính)*: Quy định mẫu E-HSMT điện tử mới nhất trên `muasamcong` (trọng tâm demo: **Gói mua sắm hàng hóa CNTT — Mẫu 4A**).
4. **Nghị định 13/2023/NĐ-CP:** Bảo vệ dữ liệu cá nhân (nhân sự chủ chốt, chứng chỉ) kết hợp bảo mật bí mật kinh doanh (giá vốn, chiết khấu hãng) trên **VNPT Cloud**.

### 2.3. Vòng đời 6 Bước & Các Pain Points Chết người
1. **Săn thầu (E-TBMT):** Quá tải >106.000 gói/năm; khó đánh giá uy tín chủ đầu tư/đối tác liên danh.
2. **Giải phẫu E-HSMT:** Phải đọc song song **Webform** (Chương II–IV) và **File PDF/scan đính kèm** (Chương I, V, VI–VIII) dày 100–300 trang, tốn 1–3 ngày công chỉ để chốt Go/No-Go.
3. **Soi bẫy & Làm rõ E-HSMT:** Dễ bỏ sót các tiêu chí cài cắm ẩn (copy thông số độc quyền từ datasheet 1 hãng nhưng xóa tên hãng, ép nhân sự/chứng chỉ vượt mức, khoanh vùng hợp đồng tương tự) và **bẫy sửa đề phút chót** (văn bản sửa đổi E-HSMT).
4. **Lập E-HSDT nháp & Chọn hàng (chiếm 70–80% thời gian):** So tay từng dòng BoQ với Catalog đa hãng; chọn dư cấu hình thì giá cao thua thầu, chọn thiếu 1 thông số thì trượt kỹ thuật.
5. **Kiểm tra chéo & Nộp thầu (cửa tử — lỗi không được sửa sau đóng thầu):**
   - Bảo lãnh dự thầu thiếu 1 ngày hiệu lực, sai tên gói/bên mời thầu, scan mờ/thiếu chữ ký số.
   - **Lệch số liệu giữa Webform và PDF đính kèm** (giá, xuất xứ, báo cáo tài chính, bảo lãnh).
   - Khai 2 hãng/xuất xứ cho 1 thiết bị; chứng chỉ nhân sự hết hạn; file PDF bị khóa/sai mẫu Excel.
6. **Mở thầu & Làm rõ E-HSDT:** Thời hạn trả lời gấp, ít đúc rút dữ liệu cho các gói sau.

> **Lưu ý thuật ngữ chuẩn:** Không gọi là *"biên bản thầu"* (biên bản mở thầu chỉ xuất sau khi đã đóng thầu); phải gọi chuẩn là **Hồ sơ dự thầu nháp (`E-HSDT nháp` + `Catalog` + `Bảo lãnh` + `Webform`) đối chiếu với `E-HSMT`**.

---

## 3. Kiến trúc Giải pháp 4 Trụ cột (Khác biệt ≥ 30%)

### Trụ cột 1 — Pre-Submission Audit, Fix Suggestions & Spec Fingerprint X-Ray
- **Chấm thử 2 chiều (Red-Team Evaluator):** Không chỉ đọc 1 chiều E-HSMT, hệ thống nhận cả `E-HSMT` + `E-HSDT nháp` (Catalog, Bảo lãnh, dữ liệu Webform) để tìm mọi lỗi chí mạng trước khi nộp thật.
- **Hybrid Neuro-Symbolic (LLM + Rule Engine Python):** LLM (`SmartBot`) chỉ trích xuất JSON có gắn **`page_number`**, còn kiểm tra ngày hiệu lực bảo lãnh, so sánh số học thông số (`>=`, `<=`, quy đổi đơn vị), kiểm tra khai 2 hãng và lệch Webform–PDF chạy bằng **Rule Engine Python tất định 100%**.
- **Đề xuất sửa lỗi có kiểm chứng (*Human-in-the-loop*):** Khi phát hiện lỗi hoặc không đạt kỹ thuật, hệ thống chỉ rõ vị trí sai và **gợi ý phương án sửa/đổi mã hàng thật** trong Kho Catalog nội bộ để kỹ sư bấm duyệt.
- **Spec Fingerprint X-Ray (Truy vết Dấu vân tay Hãng ẩn):** So khớp Vector & Entropy các dòng thông số Chương V ngược với Kho Datasheet đa hãng (Cisco, HPE, Aruba, Dell, Ruijie, Hikvision...) để phát hiện hành vi cài cắm thông số độc quyền ẩn → **Tự soạn Công văn Yêu cầu Làm rõ E-HSMT** trích dẫn Khoản 3 Điều 44 & NĐ 214/2025.

### Trụ cột 2 — Internal TCO Cost Optimization + Pareto 3-Tier Optimizer (Giá rẻ – Giá vừa – Giá cao)
- **Bước 2A — TCO Cost Optimization (tối ưu giá vốn nội bộ):** Kho Catalog nội bộ (*Sovereign Vault*) mở rộng thành **TCO Cost Schema** gồm 5 thành phần: `giá thiết bị` + `nhà cung cấp/chiết khấu` + `license` + `chi phí bảo hành (1–3 năm)` + `phụ kiện bắt buộc` (module quang, nguồn dự phòng...). AI tìm **thiết bị tương đương, nhà cung cấp khác, cấu hình license hợp lý** để ra **tổng giá vốn thấp nhất mà vẫn đáp ứng 100% yêu cầu kỹ thuật E-HSMT** (mọi phương án đều lấy từ Catalog thật, kỹ sư duyệt).
- **Bước 2B — Pareto / NSGA-II:** Trên tập cấu hình hợp lệ, chạy **Tối ưu đa mục tiêu (Pareto / NSGA-II hoặc Constraint Optimization)** để sinh **3 phương án đều đạt 100% kỹ thuật**:
  - **Giá rẻ (Tấn công):** Vừa khít chuẩn tối thiểu E-HSMT → tối ưu cho gói xét *giá thấp nhất*.
  - **Giá vừa (Cân bằng):** Tối ưu tỷ số *Điểm kỹ thuật / Giá* → phù hợp gói chấm điểm kết hợp (ngưỡng kỹ thuật ≥ 70% theo NĐ 214/2025).
  - **Giá cao (An toàn tuyệt đối):** Thiết bị dư chuẩn, thương hiệu mạnh → tối thiểu hóa rủi ro bảo hành & hậu kiểm.

### Trụ cột 3 — Market Benchmarking + Calibrated Monte Carlo Simulator
- **Vấn đề của bản cũ:** Dùng 1 con số chung `7,29%` cho mọi gói là quá thô — mỗi ngành, loại thiết bị, chủ đầu tư và đối thủ có chiến lược bỏ giá khác nhau (*Garbage In → Garbage Out*).
- **Bước 3A — Market Benchmarking:** Truy vấn các **gói thầu tương tự trong lịch sử e-GP** (lọc theo nhóm thiết bị/ngành, dải giá gói, chủ đầu tư, đối thủ hay gặp) để phân tích **giá trúng, mức giảm giá và hành vi bỏ giá** → tính phân phối thực nghiệm (μ, σ) của % giảm giá và số nhà thầu. *Chỉ fallback về trung bình toàn thị trường 2025 (`7,29%`, `2,78` nhà thầu/gói) khi phân khúc chưa có dữ liệu.*
- **Bước 3B — Calibrated Monte Carlo:** Dựa trên **First-Price Sealed-Bid Auction**, khởi tạo *Agent đối thủ* từ phân phối đã hiệu chỉnh ở 3A, chạy **1.000 – 10.000 kịch bản** cho 3 gói Pareto (dùng **giá vốn đã tối ưu ở Trụ cột 2**) → biểu đồ **`Win%`** và **`Expected Profit = Win% × (Giá chào − Giá vốn TCO)`**.
- *Tính minh bạch:* Chỉ dùng dữ liệu công khai trên e-GP, không bịa dữ liệu mật của đối thủ. MVP dùng tập ~30–100 gói CNTT tương tự (`data/historical_bids_it.json`); lộ trình mở rộng ra toàn bộ dữ liệu e-GP.

> **Ví dụ minh họa (đưa lên trang đầu Proposal & Slide):** Market Benchmarking cho thấy giá cạnh tranh của phân khúc quanh **940 triệu**. Giá vốn hiện tại của công ty **925 triệu** → chỉ lời **15 triệu**. TCO Cost Optimizer tìm được cấu hình khác vẫn đạt 100% yêu cầu kỹ thuật với giá vốn **880 triệu** → công ty chào **930 triệu**: vừa **rẻ hơn mặt bằng thị trường**, vừa lời **50 triệu** (gấp ~3,3 lần). Calibrated Monte Carlo sau đó định lượng `Win%` và rủi ro cho từng mức chào.

### Trụ cột 4 — Daily Tender Digest & Addendum Watch
- Mỗi sáng tự động gửi **Email tóm tắt hằng ngày** cho đội thầu:
  - Cảnh báo **Văn bản sửa đổi / làm rõ E-HSMT mới** của các gói đang theo *(Addendum Diff — tránh nộp nhầm đề cũ)*.
  - Cập nhật tin thị trường & rủi ro uy tín chủ đầu tư/đối tác liên danh quét qua **`vnSocial`**.
  - Gợi ý gói thầu mới hợp năng lực + đếm ngược hạn làm rõ/đóng thầu *(đẩy cảnh báo khẩn qua **OTT `vnFace`**)*.

### So sánh Khác biệt với Thị trường
> **Đối thủ gần nhất — Anovatech *Bid Intelligence*:** Tra cứu gói thầu, tóm tắt HSMT và so sánh giá trúng thầu lịch sử trên `muasamcong`, chạy tích hợp **Microsoft 365 Copilot / Copilot Studio** *(team research ghi nhận quy mô ~93.000 gói thầu — cần kiểm chứng nguồn chính thức trước khi đưa vào Proposal)*. **Khác biệt của BidTrap Hunter:** (1) **Sovereign 100% trên VNPT Cloud** — bảng giá vốn/chiết khấu không rời Việt Nam, không phụ thuộc cloud nước ngoài; (2) Anovatech chỉ nhìn **thị trường bên ngoài**, còn BidTrap Hunter **tối ưu giá vốn TCO bên trong doanh nghiệp** rồi mới định giá; (3) Chấm thử 2 chiều + Spec X-Ray bắt lỗi loại oan trước khi nộp.

| Tiêu chí | `DauThau.info` | `AI HSMT` / ChatGPT | **BidTrap Hunter** |
|---|---|---|---|
| Săn tin & tóm tắt E-HSMT | Có | Có (tóm tắt 1 chiều) | Có (bổ trợ) |
| Chấm thử 2 chiều (E-HSMT vs E-HSDT nháp/Webform/Bảo lãnh) | Không | Dễ bịa/sai toán | **Có — Hybrid Rule Engine 100%** |
| Truy vết dấu vân tay hãng cài cắm ẩn (Spec X-Ray) | Không | Không | **Có + Tự xuất công văn làm rõ** |
| Phân tích giá trúng lịch sử gói tương tự | Có (dữ liệu thầu) | Không | **Có — Market Benchmarking theo phân khúc** |
| Tối ưu giá vốn TCO nội bộ (thiết bị tương đương, nhà cung cấp, license, bảo hành) | Không | Không | **Có — TCO Cost Optimizer (Sovereign Vault)** |
| Sinh 3 cấu hình Giá rẻ–Vừa–Cao đạt 100% kỹ thuật | Không | Không | **Có — Pareto Optimizer** |
| Giả lập đối thủ dự đoán `Win%` & `Expected Profit` | Thống kê thô | Không | **Có — Calibrated Monte Carlo** |
| Báo cáo Email hằng ngày + Cảnh báo sửa đổi E-HSMT | Báo tin mới | Không | **Có — Addendum Diff + `vnSocial` + `vnFace`** |

---

## 4. Hệ sinh thái VNPT AI, Kiến trúc & Đánh giá (Metrics)

### 4.1. 5 API/SDK VNPT AI sử dụng
1. **`SmartReader`:** OCR E-HSMT scan đóng dấu, thư bảo lãnh, Catalog PDF (giữ `page_number`) + tóm tắt nhanh.
2. **`SmartBot nâng cao`:** Lõi RAG trên 3 kho (*E-HSMT + Catalog nội bộ + Luật Đấu thầu & NĐ 214/2025*) hỗ trợ trích dẫn điều khoản/trang & sinh công văn làm rõ.
3. **`vnSocial`:** Sentiment Analysis theo dõi tin tức thị trường, uy tín chủ đầu tư/đối tác liên danh cho Dashboard & Daily Digest.
4. **`vnFace`:** Xác thực người phê duyệt hồ sơ nội bộ & đẩy cảnh báo khẩn **OTT** (*bẫy E-HSMT, hạn làm rõ, sửa đổi đề*).
5. **`SmartUX`:** Giao diện thích ứng theo vai trò — *Kỹ sư thầu* (chi tiết lỗi/BoQ/X-Ray) vs. *Giám đốc* (1 trang Go/No-Go + biểu đồ Monte Carlo).

### 4.2. Kiến trúc Sovereign Cloud
- Triển khai toàn bộ trên **VNPT Cloud** (hoặc on-prem) để bảo vệ tuyệt đối **giá vốn, chiết khấu hãng và hồ sơ năng lực** (*Sovereign Vault*), kết hợp **Vector DB** (Datasheet đa hãng), **Historical Bids DB** (Market Benchmarking), **Python Rule Engine**, **TCO Cost Optimizer + Pareto**, **NumPy Calibrated Monte Carlo Engine** và **Daily Email Scheduler**.

### 4.3. 4 Chỉ số Đánh giá (Evaluation Metrics)
1. **Trap Recall / Precision:** Độ nhạy & độ chính xác phát hiện tiêu chí cài cắm / lỗi loại oan trên bộ test E-HSMT gán nhãn.
2. **Page-Citation Grounding Accuracy:** Tỷ lệ trích dẫn đúng số trang gốc trong E-HSMT/Catalog (mục tiêu ≥ 95%).
3. **Rule Engine Exact-Match:** Độ chính xác tuyệt đối khi kiểm tra hạn bảo lãnh, toán học thông số, lệch Webform–PDF (mục tiêu **100%**).
4. **Latency, Cost Reduction & Expected-Profit Uplift:** Thời gian chạy end-to-end (<60s/gói), **% giảm giá vốn TCO** so với cấu hình thủ công, mức cải thiện `Expected Profit`; kèm **backtest Monte Carlo** trên các gói lịch sử đã có kết quả (so `Win%` dự đoán với thực tế).

---

## 5. Mô hình Kinh doanh & TAM–SAM–SOM
- **Benchmark thị trường đã kiểm chứng:** `DauThau.info` thu **17,5 – 95 triệu VNĐ/năm** chỉ cho tầng săn tin thầu.
- **Định giá đề xuất (B2B SaaS / Sovereign On-prem):** **30 – 120 triệu VNĐ/năm** cho tầng Audit/Fix + Pareto + Monte Carlo + Daily Digest.
- **Khách hàng mục tiêu:** Các tập đoàn & nhà thầu CNTT/viễn thông hàng đầu (bao gồm **VNPT**, các nhà tài trợ & đối tác hệ sinh thái) cùng cộng đồng **27.863 nhà thầu** đang hoạt động trên e-GP.

---

## 6. Phân vai Team (4 Tech) & Lộ trình 3 Mốc Vòng 1 (21–26/12/2026)

### 6.1. Phân vai Nhân sự
| Mã vai | Thành viên | Nhóm phụ trách | Mục Proposal phụ trách |
|---|---|---|---|
| **Tech #1** | **Nguyễn Gia Huy** | AI / Data (`X-Ray`, `Market Benchmarking` & `Market Digest`) | Mục 4 (Phương pháp AI + Metrics – 25đ) & Mục 6 (Dữ liệu, NĐ 13, Điều 16 – 10đ) |
| **Tech #2** | **Khúc Thế Hồng Phong** | Backend / Thuật toán (`Rule`, `TCO Cost Optimization`, `Pareto`, `Calibrated Monte Carlo`, `Email Digest`) | Mục 5 (Thiết kế, Kiến trúc Sovereign Cloud & Phạm vi MVP – 15đ) |
| **Tech #3** | **Nguyễn Xuân Hoàng** | Frontend / Prototype (4 màn hình + Slide + Demo) | Ảnh UI Prototype + Slide tóm tắt + Video demo |
| **Tech #4** | **Nguyễn Xuân Huy** | Lead / Proposal & Business | Mục 1 (Vấn đề – 20đ), Mục 2 (TAM–SAM–SOM – 15đ), Mục 3 (Cạnh tranh ≥30% & GTM – 15đ) |

### 6.2. Lộ trình 3 Mốc (mỗi mốc 2 ngày) & Gates
- **Mốc 1 (21/12 – 22/12) — Đăng ký, Dữ liệu thật & Dựng khung:**
  - Nộp Form đăng ký đội (21/12), tải 2–3 E-HSMT CNTT thật (Mẫu 4A) + 20–30 Datasheet + bộ dữ liệu lịch sử 30–100 gói CNTT tương tự (`data/historical_bids_it.json`); test API `SmartReader`/`SmartBot`/`vnSocial`; vẽ 3 sơ đồ kiến trúc; dựng khung 4 màn UI Prototype; gửi mini-survey 5 câu & chốt Outline 6 phần.
  - **GATE 1 (22/12 · 22:00):** Đủ đơn đăng ký + data thật + 3 sơ đồ + khung 4 màn UI + Outline.
- **Mốc 2 (23/12 – 24/12) — Chạy Prototype thật & Hoàn tất Proposal Tiếng Việt:**
  - Chạy POC `Spec Fingerprint X-Ray`, `Rule Engine Audit/Fix`, `Market Benchmarking`, `TCO Cost Optimizer`, `Pareto 3 gói Giá rẻ–Vừa–Cao`, `Calibrated Monte Carlo (1.000 kịch bản)` & mẫu `Daily Email Digest`; đổ data thật lên Prototype chụp 4–6 ảnh nét; hoàn thành cả 6 mục Proposal Tiếng Việt.
  - **GATE 2 (24/12 · 23:00):** **FREEZE** bản Proposal Tiếng Việt 100% + đầy đủ ảnh Prototype & kết quả thật.
- **Mốc 3 (25/12 – 26/12) — Song ngữ Anh–Việt, Slide/Video & Nộp sớm:**
  - Dịch chuẩn bản Tiếng Anh (25/12), đóng gói Slide 12–15 trang, quay Video demo 2–3 phút *(bonus)*, tự chấm ngược theo 16 tiêu chí con thang 100đ (mục tiêu **≥ 85/100**).
  - **GATE 3 (26/12 · trước 16:00):** Nộp trọn bộ lên Portal BTC & chụp biên nhận xác nhận.

---

*Tài liệu này được đồng bộ với Google Sheet [`Kế hoạch Vòng 1`](https://docs.google.com/spreadsheets/d/1UL6jZfTZ1o2fv_BUlS3iwNTghcNHUGVdPiiyp4bvikE/edit).*
