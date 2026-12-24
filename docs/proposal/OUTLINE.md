# OUTLINE Proposal Vòng 1 — BidTrap Hunter (6 Phần / 100 điểm)

> **Tài liệu chốt khung cho `T4-01`** · Phụ trách: **Tech #4 (Nguyễn Xuân Huy)**  
> **Cập nhật:** `2026-12-23` · **Single Source of Structure** cho toàn bộ 4 thành viên khi ghép `FINAL_VI.md` (`GATE-2`) và dịch `FINAL_EN.md` (`T4-03`).

---

## 1. Quy cách Nộp bài & Các Mốc Chốt

| Hạng mục | Yêu cầu / Kế hoạch |
| :--- | :--- |
| **Cuộc thi / Bảng / Đề** | VNPT AI Hackathon 2026 (*Sovereign Intelligence, NOW!*) · **Track 1 – The Dreamer** · **Đề 06 (AI Đấu thầu)** |
| **Tên giải pháp** | **BidTrap Hunter** — *Hệ thống AI Phản biện Chấm thầu Thử, Tối ưu Giá vốn TCO & Giả lập Cạnh tranh Đấu thầu* |
| **Định dạng nộp Vòng 1** | Proposal (`.docx` / PDF xuất từ `FINAL_VI.md` & `FINAL_EN.md`) + Slide tóm tắt (`12–15` slide `.pptx`/`.pdf`) + Video demo `2–3` phút *(tùy chọn, điểm cộng)* |
| **Ngôn ngữ bắt buộc** | **Song ngữ Tiếng Việt & Tiếng Anh** (đủ cả 2 bản, khớp số liệu 100%) |
| **Ngưỡng qua vòng** | Tổng điểm **≥ 70/100** và thuộc **Top 20** *(mục tiêu nội bộ team: **≥ 85/100**)* |
| **Mốc `GATE-2` (Freeze VI)** | **24/12/2026 · 23:00** — Chốt cứng `FINAL_VI.md` (đủ 6 mục + ảnh UI + 3 sơ đồ kiến trúc) |
| **Mốc `T4-03` (Bản EN)** | **25/12/2026 · 20:00** — Hoàn tất `FINAL_EN.md` chuẩn thuật ngữ & khớp số liệu |
| **Mốc `GATE-3` (Nộp bài)** | **26/12/2026 · trước 16:00** — Nộp trọn bộ lên Portal BTC, chụp ảnh biên nhận |

---

## 2. Cấu trúc Chi tiết 6 Phần Bám Sát Thang 100 Điểm (16 Tiêu chí con)

### Trang bìa & Executive Summary *(0,5 – 1 trang, không tính riêng nhưng quyết định ấn tượng đầu tiên)*
- **Tên đội, tên dự án, bảng thi, đề bài, danh sách 4 thành viên** (ghi rõ vai trò).
- **Bài toán 1 câu:** Rút ngắn thời gian đọc–đối chiếu E-HSMT/Catalog và giảm rủi ro trượt thầu oan trên `muasamcong.mof.gov.vn` mà không tăng nhân lực, tuân thủ chủ quyền dữ liệu tại Việt Nam.
- **4 trụ cột cốt lõi:** *(1) Audit/Fix & Spec Fingerprint X-Ray* · *(2) TCO Cost Optimization + Pareto 3 gói* · *(3) Market Benchmarking + Calibrated Monte Carlo* · *(4) Daily Tender Digest & Addendum Watch*.
- **Ví dụ minh họa giả định** *(ghi chú rõ là phép tính minh họa trước thuế/chi phí ngoài giá vốn)*: Mốc tham chiếu demo **940tr** *(trung vị 8 gói đa nhà thầu e-GP: **944,9tr** trên ngân sách quy chiếu 1 tỷ)*, giá vốn ban đầu **925tr** → tối ưu **880tr** → chào Cân bằng **930tr**: mô phỏng 10.000 lượt (`seed 174`) cho **`Win 77,85%`**, lãi kỳ vọng **`38,925tr`** (so với **`3,8925tr`** ở vốn cũ).
- **Tóm tắt bằng chứng POC đã có:** 3 E-HSMT thật (160 trang), 32 Datasheet/10 hãng (494 trang index), 44 bản ghi KQLCNT thật (16 gói cạnh tranh), Prototype 4 màn hình React+Vite.

---

### Mục 1 — Tính phù hợp & Xác thực Vấn đề (20 điểm)
- **File nguồn:** `docs/proposal/sec1_problem.md` (**Tech #4 — đang hoàn thiện**)
- **Bám sát Rubric:**
  - **`1.1` Mức độ phù hợp đề bài (5đ):** Nối trực tiếp yêu cầu Đề 06 (*tăng số gói tiếp cận + tăng khả năng thắng mà không tăng tương ứng nguồn lực*). Tách bạch giai đoạn **GĐ 2 → GĐ 4** (đọc E-HSMT, đối chiếu Catalog, lập E-HSDT nháp, kiểm tra chéo bảo lãnh/Webform/PDF).
  - **`1.2` Xác định đối tượng mục tiêu (5đ):** 4 personas trong doanh nghiệp CNTT/viễn thông đi đấu thầu: *Sales/Bid Hunter*, *Kỹ sư giải pháp/Presales*, *Chuyên viên đấu thầu/Pháp chế–Tài chính*, *Ban Giám đốc (Approver)*.
  - **`1.3` Phân tích & xác thực vấn đề có số liệu/nguồn tin cậy (10đ):**
    - Thống kê vĩ mô e-GP 2025 (kiểm chứng lại URL nguồn trước khi freeze): quy mô gói qua mạng, số nhà thầu, tỷ lệ gói `< 3` nhà thầu, tỷ lệ tiết kiệm TB `7,29%`.
    - **4 dẫn chứng thật từ *Báo Đấu thầu* (2026)** đã có trong `sec1_problem.md`: *(1)* sai thời hạn bảo đảm dự thầu (`3 gói: 10,813 tỷ; 9,474 tỷ; 3,548 tỷ`), *(2)* mâu thuẫn số/chữ trên thư bảo lãnh (gói Hải An, Quảng Trị — chào `103,309 tỷ` bị loại), *(3)* chào thấp nhất nhưng trượt kỹ thuật (gói thiết bị trường học Hóc Môn — chào `8,4 tỷ` trượt, liên danh trúng `9,978 tỷ`), *(4)* HSMT sửa đổi nhiều lần (Quảng Ninh — sửa `2–3 lần`). Ghi rõ phạm vi đại diện (không suy rộng quá mức).
    - **Mini-survey 5 câu** tại [`https://tally.so/r/Eq0Wrq`](https://tally.so/r/Eq0Wrq) (thiết kế tại `docs/proposal/SURVEY.md`, đã đăng group *Đấu thầu Online*): ghi trung thực `n` phản hồi, thời gian thu thập, nguồn tuyển, tách nhóm có kinh nghiệm ở câu 1–2; nếu đến `24/12` chưa có đủ phản hồi thì ghi rõ *"mẫu thuận tiện hạn chế / đang tiếp tục thu thập"* — **tuyệt đối không tự tạo số liệu**.

---

### Mục 2 — Giá trị Đề xuất & Tiềm năng Ứng dụng (15 điểm)
- **File nguồn:** `docs/proposal/sec2_value.md` (**Tech #4 — đang hoàn thiện**)
- **Bám sát Rubric:**
  - **`2.1` Giá trị đề xuất (5đ):** Gom rời rạc → 1 luồng xuyên suốt có trích dẫn số trang gốc (`page_number`), đánh dấu trạng thái *"thiếu dữ liệu"* khi không đủ căn cứ, *Human-in-the-loop* (kỹ sư duyệt kỹ thuật, lãnh đạo duyệt giá). Trình bày ví dụ minh họa giả định `940tr / 925tr → 880tr / chào 930tr → chênh lệch 50tr`.
  - **`2.2` Tiềm năng ứng dụng — TAM–SAM–SOM bottom-up (5đ):** Công thức `Số doanh nghiệp mục tiêu × mức chi trả/năm` (**KHÔNG** lấy tổng giá trị gói thầu làm doanh thu phần mềm). Tách rõ số doanh nghiệp có nguồn xác thực vs. giả định mức giá `30–120 triệu/năm` cần kiểm tra qua phỏng vấn khách hàng; ghi rõ đơn vị, thời điểm và tránh đếm trùng.
  - **`2.3` Tác động dự kiến (5đ):** Giảm thời gian đọc–đối chiếu, giảm lỗi hành chính có thể kiểm tra được (bảo lãnh, Webform–PDF), nâng chất lượng quyết định Go/No-Go và năng lực mở rộng số gói theo dõi không tăng tương ứng biên chế. *(Ghi rõ là tác động kỳ vọng cần đo trong pilot, chưa khẳng định số % tiết kiệm thực tế khi chưa có thí nghiệm khách hàng.)*

---

### Mục 3 — Tính Đổi mới Sáng tạo (15 điểm)
- **File nguồn:** `docs/proposal/sec3_innovation.md` (**Tech #4 — đang hoàn thiện**)
- **Bám sát Rubric:**
  - **`3.1` Phân tích bối cảnh cạnh tranh (5đ):** Bảng đối chiếu công bằng, dẫn đúng nguồn công bố của từng đối thủ:
    - **`DauThau.info`** ([bảng giá](https://dauthau.asia/page/bang-gia.html)): mạnh ở săn/lọc tin, kế hoạch & KQLCNT.
    - **`Anovatech Bid Intelligence`** ([Microsoft Marketplace](https://marketplace.microsoft.com/vi-vn/product/WA200013139?tab=Overview), [chính sách dịch vụ](https://dauthau.anovatech.vn/chinh-sach-dich-vu)): tìm gói, đọc tài liệu, tham khảo giá trúng và có công bố AI kiểm tra hồ sơ ở gói Chuyên nghiệp (tích hợp Microsoft 365 Copilot — lưu ý chỉ nêu các năng lực đã xác minh trên nguồn chính thức).
    - **LLM / ChatGPT công khai:** linh hoạt nhưng rủi ro lộ giá vốn/PII ra ngoài, sai số học/ngày tháng và thiếu trích dẫn kiểm chứng.
  - **`3.2` Tính khác biệt & lợi thế cạnh tranh (5đ):** Nhấn mạnh **tổ hợp 4 điểm tích hợp**: *(1)* Hybrid Neuro-Symbolic (LLM + Python Rule Engine tất định 100%) có trích dẫn `page_number`; *(2)* `Spec Fingerprint X-Ray` đối chiếu Catalog đa hãng phát hiện dấu hiệu cài cắm (trình bày thận trọng theo dạng yêu cầu làm rõ); *(3)* Tối ưu **giá vốn TCO nội bộ** trước khi sinh 3 gói Pareto & chạy **Calibrated Monte Carlo**; *(4)* Triển khai **Sovereign trên VNPT Cloud / On-Premise**. Ghi rõ cách đo/kiểm chứng tiêu chí *khác biệt ≥ 30%* (ma trận tính năng theo tiêu chí BTC) để không tuyên bố cảm tính.
  - **`3.3` Mô hình tạo giá trị & định hướng GTM (5đ):** Lộ trình 4 bước *Khám phá → Thử nghiệm (pilot doanh nghiệp CNTT) → Đánh giá → Thương mại hóa* (B2B SaaS thuê bao / triển khai On-Premise theo nhu cầu). Giữ chân khách hàng bằng **Daily Tender Digest + Addendum Watch**.

---

### Mục 4 — Tính phù hợp của Phương pháp AI (25 điểm) — *Trọng số cao nhất*
- **File nguồn:** `docs/proposal/sec4_ai.md` (**Tech #1 — đã có bản thảo v1**, chỉ còn chờ log live `T1-02` nếu có API Key BTC)
- **Bám sát Rubric:**
  - **`4.1` Cơ sở ứng dụng AI (5đ):** Bảng so sánh *Thủ công vs. Pure LLM/ChatGPT vs. Chỉ dùng công cụ săn tin vs. Hybrid Sovereign AI (BidTrap Hunter)*.
  - **`4.2` Phương pháp và công nghệ AI (15đ):**
    - Phân vai **5 nền tảng VNPT AI** (kèm giới hạn thực tế & lớp bao quanh): `VNPT SmartReader`, `VNPT SmartBot nâng cao`, `vnSocial`, `vnFace`, `SmartUX` *(+ tùy chọn `VNPT eKYC` ở V2)*.
    - **4 lớp IP lõi tự phát triển:** *(1)* `Smart Page Router` & `Red-Channel Cleaning` (tiết kiệm **100%** chi phí OCR trên 160/160 trang text-native thật; gói giả định 100p có 30% scan: **OCR riêng tiết kiệm `3,33×`** [`68.500đ → 20.550đ`], **tổng 3 nhóm API tiết kiệm `2,45×`** [`81.125đ → 33.175đ` chưa VAT]); *(2)* `Rule Engine Python` tất định & `Spec Fingerprint X-Ray`; *(3)* `Market Benchmarking → TCO Cost Optimizer → Pareto 3-Tier`; *(4)* `Calibrated Monte Carlo Engine` (*First-Price Sealed-Bid Auction*).
  - **`4.3` Phương pháp đánh giá chất lượng & hiệu quả (5đ):** 4 metrics kèm số đo POC thật:
    1. *Page-Citation Grounding Accuracy* (target ≥ 95%; POC đạt **100% trên 45/45 yêu cầu & 3/3 minh chứng SKU `BT-2026-018`**).
    2. *Rule Engine Exact-Match* (target **100%**; ca `KT-01`: `195W < 250W` FAIL → `375W ≥ 250W` PASS; bảng Blind Holdout 15 lỗi ở V2).
    3. *Trap Recall / Precision* (target Recall ≥ 90%, Precision ≥ 80%; POC index 494 trang/32 datasheet/10 hãng, 45 yêu cầu → 0 cờ đỏ giả, 3 cờ vàng `medium_review`).
    4. *Latency, OCR Savings & Benchmark Calibration* (POC CPU cục bộ **13s**, phát hiện chênh lệch giảm giá giữa gói ≥ 2 nhà thầu **`7,81%` (n=8, trung vị `5,51%`)** vs. camera 1 nhà thầu **`1,62%` (n=6)**, tự bật fallback `7,29%` cho `server_storage` `n=1 < 5`).
    - *Bổ sung `[TBD — T1-02 live log]`* nếu chạy live được trước `GATE-2`.

---

### Mục 5 — Thiết kế, Kiến trúc Giải pháp & Phạm vi MVP Vòng 2 (15 điểm)
- **File nguồn:** `docs/proposal/sec5_arch.md` (**Tech #2 — CHƯA GIAO, hạn 19:00 ngày 24/12**)
- **Tài nguyên kèm theo:**
  - 3 sơ đồ PNG (`T2-01`): `docs/architecture/sovereign_cloud.png`, `hybrid_montecarlo_flow.png`, `user_flow.png`.
  - 4–6 ảnh chụp UI thật (`T3-02`): `docs/proposal/assets/` (từ Prototype `frontend/` của Tech #3).
- **Bám sát Rubric:**
  - **`5.1` Thiết kế chức năng & luồng nghiệp vụ (5đ):** Mô tả chi tiết 4 màn hình chính *(Audit/Fix & X-Ray · Market Benchmark + TCO + 3 gói giá · Biểu đồ Monte Carlo `Win%` / `Expected Profit` · Daily Digest & Go/No-Go)* kèm ảnh UI thực tế.
  - **`5.2` Kiến trúc giải pháp (5đ):** Kiến trúc triển khai trên **VNPT Cloud / On-Premise** (Sovereign Vault tách *tenant*, Vector DB, Historical Bids DB, Rule Engine, TCO/Pareto, Monte Carlo, Scheduler Email/OTT) + 3 sơ đồ PNG rõ nét.
  - **`5.3` Xác định phạm vi MVP cho Round 2 (`29/12–02/01`) (5đ):** Rõ danh sách **IN-SCOPE** (chạy end-to-end trên 2–3 gói Mẫu 4A CNTT, nối live API VNPT AI, Rule Engine + TCO + Pareto + Monte Carlo + preview Email Digest) vs. **OUT-OF-SCOPE** (không tự nộp lên `muasamcong`, không làm gói xây lắp/y tế ở V2, không scrape trái phép dữ liệu mật).

---

### Mục 6 — Tính khả thi Dữ liệu, Quản trị Rủi ro & Tuân thủ (10 điểm)
- **File nguồn:** `docs/proposal/sec6_risk.md` (**Tech #1 — đã có bản thảo v1**)
- **Bám sát Rubric:**
  - **`6.1` Tính khả thi về dữ liệu (5đ):** Bảng 4 nhóm dữ liệu (*3 E-HSMT thật 160p / 279 yêu cầu · 32 Datasheet / 10 hãng / 494p · 44 KQLCNT thật / 16 gói cạnh tranh · Sovereign Vault nội bộ*).
  - **`6.2` Quản trị rủi ro & tuân thủ (5đ):** Ma trận 7 rủi ro trọng yếu gắn căn cứ pháp lý mới nhất: **NĐ `13/2023/NĐ-CP`**, **Luật BVDLCN `91/2025/QH15`** *(01/01/2026)*, **Điều 16 & Khoản 3 Điều 44 Luật Đấu thầu `22/2023` (sửa bởi `90/2025`)**, **Luật AI `134/2025/QH15`** *(01/03/2026)*, **Khoản 3 Điều 15 NĐ `214/2025/NĐ-CP`** *(phí kiến nghị 5–60 triệu VNĐ)*, **TT `79/2025/TT-BTC`**, cơ chế `Addendum Watch` (`-01`, `-02`), tiền xử lý dấu đỏ và bản quyền/open-source license.

---

## 3. Bảng Tham chiếu Chung (Single Source of Truth — Tránh Lệch Số)

| Hạng mục | Giá trị dùng thống nhất | Nguồn / Ghi chú kiểm chứng |
| :--- | :--- | :--- |
| **Cổng đấu thầu quốc gia** | `muasamcong.mof.gov.vn` *(ưu tiên URL hiện hành khớp `sec4`/`sec6`)* | Đồng nhất toàn bộ 6 mục khi ghép `FINAL_VI.md` |
| **Dữ liệu POC `T1-01`** | `3` E-HSMT (`160` trang text-native, `279` yêu cầu) · `32` Datasheet (`10` hãng, `494` trang index, `61,25 MB`) · `44` KQLCNT (`16` gói cạnh tranh) | `data/samples/ehsmt_parsed.sample.json`, `data/datasheets/manifest.json`, `data/historical_bids_it.json` |
| **Ví dụ minh họa TCO & Monte Carlo** | Mốc demo `940tr` (vs trung vị e-GP `944,9tr` trên ngân sách `1 tỷ`) · vốn `925tr → 880tr` · chào `930tr`: `Win 77,85%`, lãi kỳ vọng `38,925tr` (vs `3,8925tr` vốn cũ) | **Phải ghi rõ:** phép tính minh họa trước thuế; `10.000` lượt, `seed 174` (`sec5_arch.md`) |
| **Minh chứng SKU thật** | `BT-2026-018` / `KT-01`: Cisco `C1300-24P-4G = 195W` (< 250W FAIL) vs `C1300-24FP-4G = 375W` (p.9; bảng p.15 ghi `370W`) | `data/datasheets/cisco_cat1300_hi.pdf` & `data/samples/xray_result.sample.json` |
| **Benchmark thực nghiệm** | Gói ≥ 2 nhà thầu: `n=8`, giảm TB `7,81%`, TB `2,50` nhà thầu · Camera 1 nhà thầu: `n=6`, giảm TB `1,62%` · `server_storage` `n=1 < 5` → fallback `7,29%` | `data/samples/market_benchmark.sample.json` |
| **Đơn giá tham chiếu SmartReader** | `685 VNĐ/trang` (chưa VAT, gói `Reader 10`) · OCR riêng `3,33×` (`68.500→20.550đ`) · Tổng 3 API `2,45×` (`81.125→33.175đ` chưa VAT) | Đồng bộ `sec3_innovation.md`, `sec4_ai.md` & `sec5_arch.md` |
| **Khảo sát `T4-01`** | `https://tally.so/r/Eq0Wrq` (5 câu, thiết kế tại `docs/proposal/SURVEY.md`) | Cập nhật `n` thực tế trước `24/12 · 23:00` |
| **Chế độ đối thủ Mục 3** | `DauThau.info` (`dauthau.asia/page/bang-gia.html`) · `Anovatech Bid Intelligence` (Microsoft Marketplace & `dauthau.anovatech.vn/chinh-sach-dich-vu`) | Không nêu con số chưa xác minh nguồn gốc hoặc tuyên bố đối thủ "không có" tính năng họ đã công bố |

---

## 4. Từ điển Thuật ngữ Song ngữ Việt–Anh (Phục vụ `T4-03`)

| Tiếng Việt | Tiếng Anh chuẩn |
| :--- | :--- |
| Hồ sơ mời thầu điện tử (E-HSMT) | Electronic Bidding Documents (E-BD) |
| Hồ sơ dự thầu điện tử (E-HSDT) | Electronic Bid Submission |
| Ma trận Tuân thủ | Compliance Matrix |
| Bảo đảm dự thầu / Thư bảo lãnh | Bid Security / Bid Bond |
| Văn bản sửa đổi E-HSMT | Bidding Document Addendum / Amendment |
| Cài cắm thông số / Khóa hãng | Vendor Lock-in / Restrictive Technical Specifications |
| Truy vết dấu vân tay thông số | Spec Fingerprint X-Ray |
| Tối ưu Tổng chi phí sở hữu (TCO) | Total Cost of Ownership (TCO) Cost Optimization |
| So sánh mặt bằng giá thị trường | Market Benchmarking |
| Mô phỏng Monte Carlo có hiệu chỉnh | Calibrated Monte Carlo Auction Simulation |
| Đấu thầu kín giá đầu tiên | First-Price Sealed-Bid Auction |
| Lợi nhuận kỳ vọng | Expected Profit |
| Có con người kiểm duyệt | Human-in-the-loop (HITL) |
| Trí tuệ nhân tạo có chủ quyền | Sovereign AI / Sovereign Cloud |

---

## 5. Checklist Trước Khi Chốt `FINAL_VI.md` (`GATE-2` — `24/12 · 23:00`)

- [ ] Đủ cả 6 mục (`sec1_problem` → `sec6_risk`) và **16/16 tiêu chí con** thang 100 điểm.
- [ ] Không còn mâu thuẫn số liệu giữa `sec1–sec3` (Tech #4), `sec4/sec6` (Tech #1) và `sec5` (Tech #2) — đặc biệt kiểm tra URL `muasamcong.mof.gov.vn` vs `muasamcong.mpi.gov.vn`, số liệu e-GP 2025 và giá dịch vụ.
- [ ] Chèn đủ **3 sơ đồ kiến trúc PNG** (`docs/architecture/`) + **4–6 ảnh Prototype UI** (`docs/proposal/assets/`).
- [ ] Cập nhật kết quả khảo sát `https://tally.so/r/Eq0Wrq` đúng số `n` thật (không phóng đại).
- [ ] Rà lại mọi tuyên bố cạnh tranh (đặc biệt phần *khác biệt ≥ 30%* và năng lực của `Anovatech Bid Intelligence`) đảm bảo trung thực, có nguồn trích dẫn.
- [ ] Kiểm tra log live API `T1-02` nếu BTC đã cấp key; nếu chưa thì giữ rõ ghi chú trạng thái trung thực.
- [ ] Sau `24/12 · 23:00`: **Freeze content**, chuyển sang `T4-03` (dịch `FINAL_EN.md`) ngày `25/12`.
