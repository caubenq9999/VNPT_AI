# Mục 4 — Tính phù hợp của Phương pháp AI & Đánh giá Chất lượng (25 điểm)

> *Bản thảo Tiếng Việt — **Tech #1 (Nguyễn Gia Huy)** · Đề 06: **BidTrap Hunter** (VNPT AI Hackathon 2026 — Track 1: The Dreamer).*
> *Bám sát Rubric Vòng 1: `4.1 Cơ sở ứng dụng AI (5đ)` · `4.2 Phương pháp & công nghệ AI (15đ)` · `4.3 Phương pháp đánh giá chất lượng & hiệu quả (5đ)`.*

---

## 4.1. Cơ sở ứng dụng AI (5 điểm)

Quy trình lập và thẩm định hồ sơ dự thầu (E-HSDT) trên Hệ thống mạng đấu thầu quốc gia (`muasamcong.mof.gov.vn`) là bài toán **đa phương thức, đa tài liệu và bất đối xứng thông tin** mà phần mềm quy tắc thuần túy hoặc chatbot tổng quát không giải quyết được:

| Phương thức tiếp cận | Hạn chế cố hữu | Vì sao **Hybrid Sovereign AI (BidTrap Hunter)** vượt trội |
|---|---|---|
| **Thủ công (Word/Excel + Zalo)** | Đọc 100–300 trang E-HSMT mất 2–4 ngày; sót tên chủ đầu tư cũ, sai hiệu lực bảo lãnh dự thầu hoặc bỏ sót 1 dòng thông số PoE/RAM là trượt oan. | Rút thời gian bóc tách và tiền kiểm từ **vài ngày xuống vài phút**, chuẩn hóa bảng tuân thủ kèm **trích dẫn số trang gốc (`page_number`)**. |
| **Pure LLM / ChatGPT công khai** | (1) Rò rỉ giá vốn, chiết khấu hãng và CCCD nhân sự ra server nước ngoài (vi phạm yêu cầu chủ quyền dữ liệu); (2) **Hallucination số học** khi quy đổi đơn vị (`W`, `Gbps`, `TB`) và so sánh ngày tháng bảo lãnh; (3) Vỡ cấu trúc bảng dài nhiều trang. | **VNPT Cloud / On-Premise** giữ 100% bí mật kinh doanh nội địa + **Python Rule Engine tất định 100%** cho phép so sánh số học/ngày tháng/tiền tệ + **Human-in-the-loop (HITL)** chặn AI tự bịa thông số. |
| **Chỉ dùng công cụ săn tin (DauThau.info, BidWinner)** | Mạnh ở bước tìm TBMT và hỏi đáp luật chung, nhưng chưa đối chiếu sâu từng dòng Chương V với **Kho Datasheet đa hãng**, chưa tối ưu giá vốn TCO và chưa mô phỏng `Win%` theo giá vốn nội bộ. | Tập trung thẳng vào **GĐ 2 → GĐ 4** (chiếm **~63% giờ công** và **>80% rủi ro trượt thầu oan**), đầu ra tạo ROI đo được trực tiếp bằng tiền. |

---

## 4.2. Phương pháp và Công nghệ AI — Kiến trúc Hybrid Sovereign (15 điểm)

BidTrap Hunter **KHÔNG** là một "API wrapper" gọi LLM đơn thuần. Hệ thống kết hợp **5 nền tảng trong hệ sinh thái VNPT AI** đúng năng lực thiết kế cùng **lớp IP lõi tự phát triển** để xử lý triệt để giới hạn thực tế của từng API:

### A. Phân vai 5 Nền tảng VNPT AI (và giới hạn thực tế được thiết kế bao quanh)

| Nền tảng VNPT AI | Vai trò trong BidTrap Hunter | Giới hạn thực tế & Cách khắc phục bằng IP lõi |
|---|---|---|
| **1. `VNPT SmartReader`** | OCR các trang PDF scan/dấu mộc đỏ (bảo lãnh ngân hàng, biên bản nghiệm thu, phụ lục kỹ thuật scan) giữ nguyên `page_number`; tóm tắt chương ngắn. | Table OCR yêu cầu **bảng gọn 1 trang, đủ đường kẻ (≥150 dpi, nghiêng ≤10°)**; `DocSum` giới hạn **≤ ~20 trang / 8.000 từ**; độ trễ `10–30s/trang`. → *Khắc phục bằng* **`Smart Page Router`** (`PyMuPDF` đọc trực tiếp trang text-native <0,5s, chỉ gọi `SmartReader` cho trang scan) + **tiền xử lý kênh đỏ RGB/Lab** + **Cross-Page Table Stitcher**. |
| **2. `VNPT SmartBot nâng cao`** | RAG Q&A có trích dẫn nguồn trên kho pháp luật (**Luật 22/2023 sửa đổi bởi Luật 90/2025, NĐ 214/2025, TT 79/2025**), E-HSMT và Catalog nội bộ; giải thích tiêu chí định tính & soạn khung công văn làm rõ. | Không dùng làm bộ giải toán hay so sánh ngày tháng bảo lãnh → *Giao 100% phép tính cứng cho* **Python Rule Engine**. |
| **3. `vnSocial`** | Quét tin tức, xu hướng và **Sentiment Analysis** về uy tín chủ đầu tư / đối tác liên danh (phản ánh hủy thầu, chậm thanh toán, kiến nghị) đưa vào **Daily Tender Digest**. | Tín hiệu mạng xã hội chỉ mang tính tham khảo sớm, hiển thị kèm độ tin cậy & nguồn để lãnh đạo tự quyết Go/No-Go. |
| **4. `vnFace`** | Xác thực danh tính người phê duyệt nội bộ (tránh nộp nhầm bản nháp) và đẩy **cảnh báo khẩn OTT** khi có sửa đổi E-HSMT (*Addendum*) hoặc sát giờ đóng thầu. | Phân tách rõ khỏi luồng OCR chứng từ; tích hợp tùy chọn ở MVP Vòng 2. |
| **5. `SmartUX`** | Thích ứng giao diện theo 2 vai trò: *Kỹ sư thầu* (bảng Audit/BoQ/X-Ray chi tiết) vs. *Giám đốc* (tóm tắt Go/No-Go 1 trang + biểu đồ `Win%` / `Expected Profit`). | Tích hợp qua SDK web của BTC (không tốn REST API call). |

*(Bổ trợ tùy chọn ở Vòng 2: **`VNPT eKYC`** dùng đúng phạm vi OCR giấy tờ tùy thân CCCD/CMND và `Compare general` khớp ảnh nhân sự chủ chốt — không dùng để OCR bằng cấp/hợp đồng.)*

### B. 4 Lớp IP Lõi Tự phát triển (Chứng minh Hàm lượng Công nghệ Cao)

1. **`Smart Page Router` & `Red-Channel Cleaning`:** Phân loại từng trang E-HSMT thành `text_native` vs `scanned_image` bằng `PyMuPDF` trước khi gọi OCR.
   * **Phát hiện thực nghiệm từ dữ liệu thật `T1-01` (3 bộ Chương V 2026 trên `muasamcong.mof.gov.vn`):** Tổng **160/160 trang** đều là PDF `text_native` (**0% scan**). Với đơn giá công khai **`VNPT SmartReader` = 685 VNĐ/trang** *(chưa VAT, gói `Reader 10`)*, cách làm ngây thơ (OCR toàn bộ 160 trang) tốn **109.600 VNĐ** và ~53 phút tuần tự, trong khi `Smart Page Router` chỉ mất **< 1 giây** và **0 VNĐ OCR** trên trang text — dành trọn ngân sách OCR cho hồ sơ scan/dấu đỏ thực sự (ước tính cho 1 gói hỗn hợp 100 trang với 30% scan + 15 call `SmartBot` 575đ + 5 call `eKYC` 800đ: **COGS chỉ ~33.175 VNĐ/gói chưa VAT ≈ 36.500 VNĐ gồm VAT**, tiết kiệm **3,3×** so với OCR thô).
2. **`Rule Engine Python` Tất định (Exact-Match 100%) & `Spec Fingerprint X-Ray`:**
   * Rule Engine kiểm tra cứng: hiệu lực bảo lãnh dự thầu (`ngày đóng thầu + N ngày`, khớp số tiền bằng số ↔ bằng chữ), độ đầy đủ chứng từ Webform ↔ PDF, phát hiện sót tên chủ đầu tư cũ.
   * **`Spec Fingerprint X-Ray`** lập chỉ mục PDF datasheet đa hãng (giữ `page_number`), trích xuất "dấu vân tay" kỹ thuật (PoE, power budget `W`, cổng `24/48`, `SFP+`, `IP67`, `IK10`, `WDR`, `Wi-Fi 6`, `H.265`, `RAID`, `Gbps`) để tính **% trùng khớp từng hãng** → gắn cờ nghi vấn hạn chế cạnh tranh theo **Khoản 3 Điều 44 Luật Đấu thầu**.
3. **`Market Benchmarking` → `TCO Cost Optimizer` → `Pareto 3-Tier`:**
   * **Market Benchmarking** khai thác dữ liệu lịch sử KQLCNT trên `muasamcong.mof.gov.vn` theo phân khúc (`switch_network`, `camera_cctv`, `server_storage`, `multi_bidder_it`), tính phân phối `% giảm giá` ($\mu, \sigma$, trung vị) và số nhà thầu bình quân. Chỉ *fallback* về mức bình quân toàn thị trường **`7,29%`** (2025) khi cỡ mẫu phân khúc `n < 5`.
   * **TCO Cost Optimizer** tối ưu giá vốn nội bộ toàn diện (*thiết bị sau chiết khấu + bản quyền + bảo hành + phụ kiện*) từ Catalog thật vẫn đạt 100% kỹ thuật, rồi xuất **3 cấu hình Pareto**: *Tấn công (Giá rẻ) · Cân bằng (Giá vừa) · Dự phòng (Giá cao)*.
4. **`Calibrated Monte Carlo Engine` (*First-Price Sealed-Bid Auction*):**
   * Chạy **1.000–10.000 kịch bản** mô phỏng giá chào thấp nhất của đối thủ hiệu chỉnh từ `Market Benchmarking` ($\mu, \sigma$ theo phân khúc & số đối thủ kỳ vọng) để xuất đường cong **`Win%`** và **`Expected Profit = (Giá chào − Giá vốn TCO) × Win%`** cho Giám đốc ra quyết định Go/No-Go bằng định lượng.

---

## 4.3. Phương pháp Đánh giá Chất lượng & Kết quả POC Thực nghiệm (5 điểm)

### A. 4 Chỉ số Đánh giá Cốt lõi (Evaluation Metrics)

| # | Chỉ số (Metric) | Cách đo & Mục tiêu nghiệm thu Vòng 2 | Kết quả thực nghiệm hiện tại (POC Vòng 1 — Dữ liệu thật) |
| :-: | :--- | :--- | :--- |
| **1** | **Page-Citation Grounding Accuracy** | % kết quả bóc tách/cảnh báo trích đúng file & số trang gốc (`page_number ≥ 1`). **Mục tiêu: ≥ 95%**. | **100,0%** trên **45/45** yêu cầu kỹ thuật phân tích & **3/3** minh chứng SKU `BT-2026-018` *(Cisco Catalyst 1300 `C1300-24P-4G = 195W` vs `C1300-24FP-4G = 375W` xác minh tại **trang 9** `cisco_cat1300_hi.pdf`; lưu ý bảng đặt hàng trang 15 ghi `370W` → minh họa sắc nét giá trị HITL!)*. |
| **2** | **Rule Engine Exact-Match** | Độ chính xác kiểm tra toán học đơn vị, ngày hiệu lực bảo lãnh, đối chiếu chéo Webform–PDF. **Mục tiêu: 100%**. | Kiểm chứng **100% khớp** ca `KT-01` (PoE `195W < 250W` FAIL → `375W ≥ 250W` PASS; phương án đa hãng `Ubiquiti 400W`, `TP-Link 250W`). Bộ Blind Holdout 15 lỗi sẽ chạy đầy đủ ở Vòng 2. |
| **3** | **Trap Recall / Precision** | Độ nhạy & độ chính xác bắt tiêu chí cài cắm / lỗi loại oan trên bộ E-HSMT gán nhãn độc lập. **Mục tiêu: Recall ≥ 90%, Precision ≥ 80%**. | POC `xray_engine.py` đã lập chỉ mục **494 trang PDF của 32 datasheet thuộc 10 hãng**, chạy trên **45 yêu cầu thật** → **0** cờ đỏ tuyệt đối (tránh báo động giả!) và **3** cờ vàng `medium_review` (cần kỹ sư rà soát). |
| **4** | **Latency, OCR Savings & Benchmark Calibration** | End-to-end `< 60s/gói`, giảm giá vốn TCO, cải thiện `Expected Profit`, và backtest phân phối Monte Carlo. | **Pipeline POC chạy trọn trong 13 giây** (local CPU). `Smart Page Router` tiết kiệm **100%** chi phí OCR trên 160 trang text-native thật. **`Market Benchmarking`** phát hiện độ chênh cực lớn giữa nhóm gói **≥ 2 nhà thầu (`n=8`, giảm TB `7,81%`, TB `2,50` nhà thầu)** vs. nhóm **camera 1 nhà thầu (`n=6`, giảm TB `1,62%`)**, và tự bật `fallback_used=True` (`7,29%`) ở `server_storage` (`n=1 < 5`). |

### B. Kết quả Kiểm thử Live API VNPT AI (`T1-02`)

```text
[TRẠNG THÁI T1-02: in_progress — Chờ API Key chính thức từ BTC hoặc Free Trial vnptai.io]
- Đã hoàn tất harness: ai_pipeline/test_vnpt_apis.py (--dry-run PASS, exit code 0)
- Endpoint sẵn sàng kiểm thử live: SmartReader (POST /file-service/v1/addFile),
  SmartBot nâng cao (POST /v1/conversation), vnSocial (POST /sentiment).
- [TBD — T1-02 live log]: Cập nhật HTTP status, Latency P50/P95 & CER dấu đỏ ngay khi điền ai_pipeline/.env.
```

### C. Lộ trình Kiểm thử Nâng cao ở Vòng 2 (`29/12–02/01`)
1. Chạy **A/B Test tiền xử lý dấu đỏ** (Raw vs HSV vs **RGB Red-Channel/CIE Lab `a*` Suppression**) trên `VNPT SmartReader` thật để đo **CER < 2%**.
2. Kiểm thử **Blind Holdout** 15 lỗi cấy mô phỏng từ các bản `Báo cáo đánh giá E-HSDT` công khai trên `muasamcong.mof.gov.vn` (đảm bảo tách biệt người cấy lỗi và người code rule).
3. Chạy **Backtest Monte Carlo** trên tập mở rộng 100+ gói CNTT để kiểm chứng độ khớp giữa `Win%` dự đoán và tỷ lệ thắng thực tế.
