# BidTrap Hunter — Đề xuất Giải pháp Vòng 1 (Bản Tiếng Việt)

**Cuộc thi:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!*  
**Bảng thi:** Track 1 – *The Dreamer* | **Đề bài:** Đề 06 (*AI Đấu thầu*)  
**Khẩu hiệu:** *Hệ thống AI Phản biện Chấm thầu Thử, Tối ưu Giá vốn TCO & Giả lập Cạnh tranh Đấu thầu Có Chủ Quyền*  
**Ngày chốt nội dung (`GATE-2`):** `24/12/2026`

## Thông tin Đội thi (4 Thành viên)

| Mã vai | Thành viên | Chuyên trách chính |
| :--- | :--- | :--- |
| **Tech #1** | **Nguyễn Gia Huy** | AI / Data (`Smart Page Router`, `Spec Fingerprint X-Ray`, `Market Benchmarking`, VNPT AI APIs, Mục 4 & 6) |
| **Tech #2** | **Khúc Thế Hồng Phong** | Backend / Thuật toán (`Rule Engine`, `TCO Optimizer`, `Pareto 3-Tier`, `Calibrated Monte Carlo`, Email Digest, Mục 5 & 3 sơ đồ) |
| **Tech #3** | **Nguyễn Xuân Hoàng** | Frontend / Prototype (React + Vite 4 màn hình, tích hợp dữ liệu, 6 ảnh UI, Slide) |
| **Tech #4** | **Nguyễn Xuân Huy** *(Trưởng nhóm)* | Lead / Product & Business (Khảo sát, Tổng hợp số liệu, Mục 1–3, Ghép `FINAL_VI.md` & Dịch `FINAL_EN.md`) |

---

## Tóm tắt Điều hành (Executive Summary)

**Bài toán:** Trên Hệ thống mạng đấu thầu quốc gia (`muasamcong.mof.gov.vn`), năm 2025 ghi nhận **106.113 gói thầu qua mạng (99,99%)** với **27.863 nhà thầu hoạt động**, nhưng **72,2% gói vẫn có dưới 3 nhà thầu tham dự**. Nút thắt không nằm ở việc tìm tin mời thầu, mà ở **giai đoạn GĐ 2 → GĐ 4**: đọc–đối chiếu 100–300 trang E-HSMT/Catalog/bản sửa đổi, kiểm soát lỗi hành chính không được sửa sau đóng thầu (bảo lãnh, lệch Webform ↔ PDF, sai thông số kỹ thuật), và quyết định giá chào thiếu căn cứ dữ liệu.

**Giải pháp — 4 Trụ cột của BidTrap Hunter** *(tuân thủ nghiêm Điều 16 Luật Đấu thầu: không tự bịa/tự nộp E-HSDT, mọi đề xuất đều kèm `page_number` & yêu cầu con người duyệt — Human-in-the-loop)*:
1. **Audit/Fix & `Spec Fingerprint X-Ray`:** Chấm thử 2 chiều bằng **Python Rule Engine tất định 100%**, trích dẫn đúng số trang và phát hiện dấu hiệu tiêu chí kỹ thuật hạn chế cạnh tranh trên kho **494 trang datasheet / 10 hãng**.
2. **`TCO Cost Optimization` + `Pareto 3-Tier`:** Tính đủ 4 nhóm chi phí (*thiết bị sau chiết khấu, bản quyền, bảo hành, phụ kiện/triển khai*) từ Catalog thật nội bộ (*Sovereign Vault*) → sinh 3 phương án **Tấn công · Cân bằng · Dự phòng**.
3. **`Market Benchmarking` → `Calibrated Monte Carlo`:** Hiệu chỉnh phân phối giảm giá/số đối thủ từ KQLCNT lịch sử cùng phân khúc (`muasamcong.mof.gov.vn`), chạy **1.000–10.000 kịch bản** để định lượng **`Win%`** và **`Expected Profit`**.
4. **`Daily Tender Digest` + `Addendum Watch`:** Theo dõi hậu tố sửa đổi E-HSMT (`-01`, `-02`), tin uy tín `vnSocial`, gửi bản tin hằng ngày & cảnh báo khẩn OTT (`vnFace`).

**Giá trị minh họa (kịch bản giả định, `10.000` lượt, `seed 174`, trước thuế):** Với mốc demo `940 triệu` *(trung vị 8 gói đa nhà thầu e-GP: `944,9 triệu` trên ngân sách 1 tỷ)*, tối ưu TCO hạ giá vốn từ **`925tr → 880tr`**. Ở cùng mức chào Cân bằng **`930 triệu`**, tỷ lệ thắng mô phỏng đạt **`77,85%`**, **lãi kỳ vọng tăng từ `3,8925tr` lên `38,925tr`** (lãi nếu thắng tăng từ `15tr → 50tr`, gấp ~3,3×).

**Bằng chứng POC đã hoàn tất ngay trong Vòng 1:**
- **Dữ liệu thật `T1-01`:** `3` E-HSMT Chương V (`160` trang text-native, `279` yêu cầu giữ `page_number`), `32` datasheet PDF chính hãng (`10` hãng, `494` trang index, `61,25 MB`), `44` bản ghi KQLCNT CNTT (`16` gói cạnh tranh).
- **Backend & Thuật toán `T2-02`:** `5` mô-đun Python + FastAPI cục bộ + `6` tệp mẫu tái lập từng byte (`17/17` unit tests **PASS**).
- **Thiết kế & Giao diện `T2-01` / `T3-02`:** `3` sơ đồ kiến trúc `2880×1640`, Prototype React + Vite `4` màn hình (`6` ảnh chụp thật + `1` ảnh hộp thư mẫu).
- **Chi phí API tối ưu:** `Smart Page Router` tiết kiệm **100%** OCR trên 160 trang text-native thật; với gói giả định 100 trang (30% scan), riêng OCR giảm **`3,33×`** (`68.500đ → 20.550đ`), tổng 3 nhóm API giảm **`2,45×`** (`81.125đ → 33.175đ` chưa VAT).

---

## Mục lục

1. [Mục 1 — Tính phù hợp & Xác thực Vấn đề (20 điểm)](#mục-1--tính-phù-hợp--xác-thực-vấn-đề-20-điểm)
2. [Mục 2 — Giá trị Đề xuất & Tiềm năng Ứng dụng (15 điểm)](#mục-2--giá-trị-đề-xuất--tiềm-năng-ứng-dụng-15-điểm)
3. [Mục 3 — Tính Đổi mới Sáng tạo, Cạnh tranh & Tiếp cận Thị trường (15 điểm)](#mục-3--tính-đổi-mới-sáng-tạo-cạnh-tranh--tiếp-cận-thị-trường-15-điểm)
4. [Mục 4 — Tính phù hợp của Phương pháp AI & Đánh giá Chất lượng (25 điểm)](#mục-4--tính-phù-hợp-của-phương-pháp-ai--đánh-giá-chất-lượng-25-điểm)
5. [Mục 5 — Thiết kế, Kiến trúc Giải pháp & Phạm vi MVP Vòng 2 (15 điểm)](#mục-5--thiết-kế-kiến-trúc-giải-pháp--phạm-vi-mvp-vòng-2-15-điểm)
6. [Mục 6 — Tính khả thi về Dữ liệu, Quản trị Rủi ro & Tuân thủ Pháp lý (10 điểm)](#mục-6--tính-khả-thi-về-dữ-liệu-quản-trị-rủi-ro--tuân-thủ-pháp-lý-10-điểm)
7. [Phụ lục — Checklist 16 Tiêu chí Rubric & Tài liệu Repository](#phụ-lục--checklist-16-tiêu-chí-rubric--tài-liệu-repository)

---

# Mục 1 — Tính phù hợp & Xác thực Vấn đề (20 điểm)
## 1.1. Mức độ phù hợp đề bài (5 điểm)

Đề 06 đặt ra bài toán trực diện: *"Xây dựng giải pháp AI giúp doanh nghiệp tiếp cận nhiều cơ hội đấu thầu hơn, nâng cao khả năng thắng thầu mà không cần gia tăng tương ứng nguồn lực."*

Trong thực tế đấu thầu qua mạng trên Hệ thống mạng đấu thầu quốc gia (**`muasamcong.mof.gov.vn`**), tìm được thông báo mời thầu (E-TBMT) mới chỉ là bước khởi đầu. Nút thắt làm doanh nghiệp **bỏ lỡ cơ hội** và **trượt thầu oan** nằm tập trung ở **giai đoạn giữa (GĐ 2 → GĐ 4)** — nơi đội ngũ phải xử lý cùng lúc nhiều tài liệu rời rạc dưới áp lực thời hạn 7–15 ngày:

1. **Quá tải đọc và đối chiếu tài liệu:** Phải đọc song song **Webform** (Chương II–IV) và **file PDF/scan đính kèm** (Chương I, V, VI–VIII) dày 100–300 trang, cập nhật liên tục các bản sửa đổi E-HSMT (*Addendum*).
2. **Rủi ro trượt thầu không được sửa sau đóng thầu:** Sai hiệu lực thư bảo lãnh dự thầu, mâu thuẫn số tiền bằng số và bằng chữ, lệch số liệu giữa Webform và PDF, hoặc chọn thiết bị thiếu một thông số kỹ thuật nhỏ.
3. **Bất đối xứng về giá vốn và thông tin thị trường:** Kỹ sư chọn cấu hình dư chuẩn để an toàn dễ làm đội giá chào; chọn sát chuẩn mà thiếu đối chiếu catalog chính hãng dễ rớt kỹ thuật.

**BidTrap Hunter** giải quyết đúng trọn vẹn đề bài mà **tuyệt đối không làm "AI tự viết/tự nộp E-HSDT"** (tuân thủ **Điều 16 Luật Đấu thầu 22/2023/QH15**, sửa đổi bởi Luật 90/2025/QH15). Hệ thống kết hợp *Kiểm toán tuân thủ có trích dẫn số trang (`page_number`)* → *Tối ưu giá vốn TCO & 3 gói Pareto* → *Mô phỏng xác suất thắng dựa trên dữ liệu lịch sử* → *Theo dõi sửa đổi E-HSMT hằng ngày*, giúp một đội thầu hiện hữu rà soát được nhiều gói hơn với rủi ro thấp hơn mà vẫn giữ quyền kiểm duyệt của con người (*Human-in-the-loop*).

---

## 1.2. Xác định Đối tượng Mục tiêu (5 điểm)

**Phân khúc doanh nghiệp ban đầu (Beachhead Market):** Doanh nghiệp cung cấp thiết bị và giải pháp **CNTT, viễn thông, tích hợp hệ thống (SI)** tại Việt Nam thường xuyên tham gia các gói thầu mua sắm hàng hóa theo **Mẫu 4A Thông tư 79/2025/TT-BTC** (server, switch, thiết bị mạng, Wi-Fi, camera, an toàn thông tin). Nhóm này có đặc thù BoQ phức tạp, catalog đa hãng dài hàng trăm trang và giá vốn phụ thuộc chặt chẽ vào chiết khấu, bản quyền (license) và bảo hành.

Bên trong mỗi doanh nghiệp mục tiêu, **BidTrap Hunter** phục vụ đồng thời **4 nhóm người dùng (Personas)**:

| Nhóm người dùng | Vai trò trong gói thầu | Nỗi đau lớn nhất | Đầu ra nhận từ BidTrap Hunter |
| :--- | :--- | :--- | :--- |
| **1. Sales / Bid Hunter** | Săn E-TBMT, đánh giá sơ bộ cơ hội, theo dõi chủ đầu tư | Quá tải tin mời thầu, không kịp phát hiện bản sửa đổi E-HSMT hay rủi ro uy tín chủ đầu tư | **Daily Tender Digest**, cảnh báo sửa đổi (*Addendum Watch*) & tín hiệu `vnSocial` |
| **2. Kỹ sư Giải pháp / Presales** | Đọc Chương V, chọn SKU từ Catalog đa hãng, lập Ma trận Tuân thủ | Mất nhiều giờ dò từng dòng thông số PDF; khó phát hiện tiêu chí kỹ thuật khóa hãng ẩn | **`Spec Fingerprint X-Ray`**, Ma trận Tuân thủ có **`page_number`**, gợi ý đổi SKU từ Catalog thật |
| **3. Chuyên viên Đấu thầu / Pháp chế – Tài chính** | Soát điều kiện năng lực, thư bảo lãnh, nhập Webform & kiểm tra chéo trước khi ký số | Áp lực sai sót hành chính không được sửa sau đóng thầu (thời hạn bảo lãnh, số/chữ, Webform ↔ PDF) | **Báo cáo Audit/Fix** từ Rule Engine Python tất định (100% Exact-Match) & khung công văn làm rõ |
| **4. Ban Giám đốc (Approver)** | Ra quyết định **Go / No-Go** và chốt giá chào thầu cuối cùng | Không đủ thời gian đọc hồ sơ 200 trang; thiếu căn cứ định lượng khi cân bằng giữa tỷ lệ thắng và biên lợi nhuận | Dashboard 1 trang (`SmartUX`), 3 gói **Giá rẻ – Vừa – Cao** & biểu đồ **`Win%` / `Expected Profit`** |

---

## 1.3. Phân tích & Xác thực Vấn đề (10 điểm)

### A. Bối cảnh vĩ mô Đấu thầu qua mạng Việt Nam (2025)

Theo các báo cáo tổng kết hoạt động đấu thầu qua mạng năm 2025 (*Thanh Niên, Công Lý, DauThau.asia*):

- **106.113 gói thầu** tổ chức qua mạng (**99,99%** tổng số gói thuộc diện đấu thầu mạng), tổng giá trị xấp xỉ **1,2 triệu tỷ đồng** *(toàn thị trường đăng tải theo Luật Đấu thầu đạt ~124.304 gói, ~1,435 triệu tỷ đồng)*.
- **27.863 nhà thầu** hoạt động thường xuyên và **14.664 bên mời thầu / chủ đầu tư**.
- Mức độ cạnh tranh bình quân đạt **2,78 nhà thầu/gói thầu**, tuy nhiên **72,2% số gói thầu vẫn có dưới 3 nhà thầu tham dự** — phản ánh rào cản nguồn lực chuẩn bị hồ sơ và tâm lý e ngại rủi ro của doanh nghiệp vừa và nhỏ.
- Tỷ lệ tiết kiệm trung bình qua đấu thầu mạng năm 2025 đạt **7,29%** *(được hệ thống dùng làm tham chiếu dự phòng khi một phân khúc chưa đủ dữ liệu lịch sử)*.

*(Ghi chú kiểm chứng: toàn bộ số liệu vĩ mô trên dẫn từ thống kê báo chí cuối năm 2025 và cần giữ kèm chú thích nguồn khi xuất bản nộp chính thức.)*

### B. 4 Dẫn chứng thực tế từ *Báo Đấu thầu* (2026)

Các tình huống dưới đây minh họa trực tiếp 4 nhóm lỗi và biến động mà **BidTrap Hunter** giải quyết:

1. **Sai thời hạn bảo đảm dự thầu dẫn đến bị loại nhiều gói:** Theo [*Báo Đấu thầu* ngày 16/6/2026](https://baodauthau.vn/dau-hoi-khi-nha-thau-lap-lai-loi-bao-dam-du-thau-post200732.html), một nhà thầu không vượt qua bước đánh giá tính hợp lệ ở **ba gói xây lắp** do thời hạn bảo đảm dự thầu ngắn hơn yêu cầu trong HSMT. Giá ba gói được nêu lần lượt là **10,813 tỷ**, **9,474 tỷ** và **3,548 tỷ đồng** *(lưu ý: đây là giá gói thầu, không phải khoản thiệt hại tài chính chắc chắn)*.
2. **Thông tin không nhất quán ngay trong thư bảo lãnh:** Tại gói thi công và lắp đặt thiết bị thuộc dự án khu tái định cư Hải An (Quảng Trị), thư bảo lãnh của một liên danh ghi số tiền bằng số là **2,5 tỷ đồng** nhưng phần bằng chữ thể hiện giá trị khác. Liên danh chào **103,309 tỷ đồng** bị loại ở bước đánh giá sơ bộ; dù có kiến nghị, kết quả vẫn được giữ nguyên ([*Báo Đấu thầu*, ngày 30/10/2026](https://baodauthau.vn/goi-thau-115-ty-tai-ban-qlda-dtxd-xa-dien-sanh-quang-tri-bao-lanh-sai-mot-ly-truot-ca-goi-thau-post211385.html)).
3. **Chào giá thấp nhất nhưng trượt kỹ thuật:** Tại gói thiết bị trường học ở Hóc Môn (TP.HCM), một nhà thầu chào giá thấp nhất **8,4 tỷ đồng** nhưng bị đánh giá không đạt kỹ thuật vì thông số hàng hóa đề xuất không đáp ứng yêu cầu; gói được trao cho liên danh khác với giá **9,978 tỷ đồng** ([*Báo Đấu thầu*](https://baodauthau.vn/goi-thau-thiet-bi-truong-hoc-tai-hoc-mon-tphcm-dong-khung-tieu-chi-doc-vi-hang-hoa-trung-thau-post192353.html)).
4. **Hồ sơ mời thầu thay đổi nhiều lần sát hạn:** *Báo Đấu thầu* ghi nhận một gói xây dựng tại Quảng Ninh phải **sửa HSMT ba lần** và một gói khác **sửa hai lần** sau phản ánh, kiến nghị; bài báo dẫn ý kiến chuyên gia rằng việc sửa đổi liên tục gây khó khăn đáng kể cho nhà thầu trong quá trình lập HSDT ([*Báo Đấu thầu*](https://baodauthau.vn/mat-xich-yeu-trong-dau-thau-tai-nhieu-dia-phuong-post199961.html)).

> *Giới hạn bằng chứng báo chí:* Đây là các tình huống điển hình được báo chí lựa chọn phản ánh (gồm cả gói xây lắp và mua sắm thiết bị), **không** dùng để suy rộng thành tỷ lệ thống kê toàn thị trường CNTT hay khẳng định công cụ của nhóm sẽ loại bỏ tuyệt đối mọi rủi ro.

### C. Bằng chứng Thực nghiệm từ Bộ Dữ liệu Thật của Nhóm (`T1-01` & `T1-03`)

Không dừng ở lý thuyết, nhóm đã trực tiếp tải và phân tích dữ liệu thật năm 2026 trên `muasamcong.mof.gov.vn` (chi tiết tại Mục 4 và Mục 6):

- **Quy mô tài liệu cần đối chiếu lớn:** Chỉ riêng Chương V của **3 bộ E-HSMT CNTT thật** (`IB2600552382`, `IB2600615415`, `IB2600630190`) đã dài **160 trang** với **279 yêu cầu có cấu trúc** (chưa tính Chương I–IV, VI–VIII và file sửa đổi như hậu tố **`IB2600615415-01`**).
- **Bẫy sai lệch thông số tinh vi ngay trong datasheet chính hãng:** Khi đối chiếu ca thật **`KT-01`** trên `cisco_cat1300_hi.pdf`, model `C1300-24P-4G` chỉ đạt công suất PoE **`195W < 250W`** (trượt kỹ thuật nếu kỹ sư chọn nhầm), trong khi `C1300-24FP-4G` ghi **`375W` ở trang 9** nhưng bảng đặt hàng **trang 15 ghi `370W`** — minh chứng rõ giá trị của việc trích dẫn `page_number` kèm kiểm duyệt con người (*HITL*).
- **Chênh lệch hành vi bỏ giá rất lớn giữa các phân khúc:** Phân tích **44 bản ghi KQLCNT CNTT thật** (16 gói cạnh tranh) cho thấy nhóm gói **≥ 2 nhà thầu** giảm trung bình **`7,81%`** (TB `2,50` nhà thầu), khác xa nhóm **camera 1 nhà thầu** giảm chỉ **`1,62%`** — khẳng định nếu chỉ dùng 1 con số bình quân `7,29%` cho mọi gói thầu sẽ làm sai lệch mô phỏng xác suất thắng.

### D. Khảo sát Thực tế Người làm thầu (Đang tiếp tục thu thập)

Nhóm đã thiết kế và phát hành **mini-survey 5 câu ẩn danh** (~2 phút, không thu thập dữ liệu mật hoặc thông tin cá nhân) tại **[https://tally.so/r/Eq0Wrq](https://tally.so/r/Eq0Wrq)** *(nội dung câu hỏi lưu tại `docs/proposal/SURVEY.md`)* và đăng lời mời trong cộng đồng **Đấu thầu Online**.

- **Trạng thái hiện tại (cập nhật 23/12/2026):** Biểu mẫu vẫn đang mở thu thập trước thời điểm chốt `GATE-2` (`24/12/2026 · 23:00`). Ở lần kiểm tra ngày `22/12/2026`, biểu mẫu ghi nhận **`0 phản hồi hoàn tất`** — nhóm **không tự tạo số liệu giả** và sẽ cập nhật trung thực cỡ mẫu `n`, thời gian thu thập, nguồn tuyển và phân bổ kết quả ngay khi khóa biểu mẫu tối 24/12.

| Chỉ số sẽ báo cáo khi khóa khảo sát (`24/12`) | Nguồn câu hỏi | Trạng thái |
| :--- | :--- | :--- |
| Tỷ lệ nhóm có kinh nghiệm trực tiếp (`≥ 1 gói/12 tháng`) | Câu 1 & Câu 2 | *Chờ chốt dữ liệu Tally* |
| Top 3 công việc tốn thời gian/rủi ro nhất (E-HSMT, catalog, bảo lãnh/Webform, giá) | Câu 3 *(chọn tối đa 3)* | *Chờ chốt dữ liệu Tally* |
| Thời gian công trung bình cho 1 gói điển hình (`<4h` / `4–8h` / `8–24h` / `≥24h`) | Câu 4 | *Chờ chốt dữ liệu Tally* |
| Tính năng hỗ trợ được ưu tiên nhất | Câu 5 | *Chờ chốt dữ liệu Tally* |

*(Mẫu khảo sát thuận tiện chỉ nhằm mô tả người trả lời, không suy rộng thành thống kê đại diện cho toàn thị trường Việt Nam.)*

---

# Mục 2 — Giá trị Đề xuất & Tiềm năng Ứng dụng (15 điểm)
## 2.1. Giá trị Đề xuất (5 điểm)

**BidTrap Hunter** chuyển đổi quy trình chuẩn bị hồ sơ dự thầu từ *đọc–dò thủ công rời rạc* thành **một luồng hỗ trợ ra quyết định xuyên suốt, kiểm chứng được và bảo mật nội địa**:

| Khâu nghiệp vụ | Cách làm hiện tại (Rời rạc) | Với **BidTrap Hunter** (Xuyên suốt 4 trụ cột) |
| :--- | :--- | :--- |
| **1. Rà soát E-HSMT & E-HSDT nháp** | Đọc tay hàng trăm trang PDF; dễ sót thời hạn bảo lãnh, mâu thuẫn số/chữ, lệch Webform ↔ PDF hoặc tiêu chí cài cắm ẩn. | **Audit/Fix + `Spec Fingerprint X-Ray`:** Bắt lỗi cứng bằng Rule Engine Python tất định (100% Exact-Match), trích dẫn đúng **`page_number`**, đánh dấu rõ trạng thái *"thiếu dữ liệu"* và tạo khung công văn làm rõ. |
| **2. Chọn cấu hình & tối ưu giá vốn** | Kỹ sư hỏi giá từng hãng rời rạc, dễ chọn cấu hình dư chuẩn làm đội giá hoặc thiếu 1 thông số nhỏ. | **`TCO Cost Optimizer` + `Pareto 3-Tier`:** Tính đủ 5 cấu phần giá vốn (*thiết bị sau chiết khấu, nhà cung cấp, license, bảo hành, phụ kiện*) từ Catalog thật, sinh **3 gói Giá rẻ – Giá vừa – Giá cao** đều đạt kỹ thuật. |
| **3. Định giá & quyết định Go/No-Go** | Dựa nhiều vào cảm tính hoặc lấy 1 tỷ lệ giảm giá chung cho mọi gói thầu. | **`Market Benchmarking` → `Calibrated Monte Carlo`:** Hiệu chỉnh phân phối giảm giá/số đối thủ từ KQLCNT lịch sử cùng phân khúc → xuất biểu đồ **`Win%`** & **`Expected Profit`** để lãnh đạo cân nhắc rủi ro. |
| **4. Theo dõi biến động sau tải đề** | Dễ bỏ lỡ bản sửa đổi E-HSMT sát ngày đóng thầu hoặc tin xấu về chủ đầu tư. | **`Daily Tender Digest` + `Addendum Watch`:** Quét hậu tố sửa đổi (`-01`, `-02`), tín hiệu uy tín qua `vnSocial`, gửi Email hằng ngày và cảnh báo khẩn OTT (`vnFace`). |

> **Nguyên tắc tin cậy:** Mọi đề xuất cấu hình đều phải được **kỹ sư kỹ thuật xác nhận** trên datasheet gốc, và **người có thẩm quyền của doanh nghiệp quyết định giá chào cuối cùng**.

### Ví dụ minh họa giả định về giá trị TCO *(dùng trên trang bìa & Slide)*

Trong bộ minh họa giao diện, doanh nghiệp dự thầu một gói thiết bị CNTT với **mốc giá tham chiếu demo `940 triệu đồng`**. Đối chiếu thực nghiệm từ `T1-01`/`T2-02`, trong `16` gói e-GP đủ dữ liệu có `8` gói đa nhà thầu (`≥ 2` nhà thầu) đạt trung vị giảm giá `5,51%` → tương ứng **`944,9 triệu đồng`** trên ngân sách quy chiếu `1 tỷ đồng`.

| Phương án | Giá vốn giả định (TCO) | Giá chào dự kiến | Chênh lệch (Giá chào − Giá vốn) | Kết quả Calibrated Monte Carlo *(10.000 lượt, seed 174)* |
| :--- | :---: | :---: | :---: | :--- |
| **Cấu hình ban đầu** | `925 triệu` | `930 triệu` | **`15 triệu`** (`1,6%`) | `Win 77,85%` → Lãi kỳ vọng: **`3,8925 triệu`** *(biên quá mỏng)* |
| **Sau `TCO Cost Optimization`** | **`880 triệu`** | **`930 triệu`** | **`50 triệu`** (`5,4%`) | `Win 77,85%` → Lãi kỳ vọng: **`38,925 triệu`** *(gấp **10×** ở cùng mức chào; lãi nếu thắng gấp **~3,3×**)* |

*(So sánh đủ 3 mức chào minh họa `910tr / 930tr / 965tr` với vốn `880tr / 880tr / 892tr` xem chi tiết tại Mục 5.2.)*

> *Ghi chú minh bạch:* Đây là **phép tính minh họa giả định** (trước thuế và các chi phí gián tiếp ngoài giá vốn), với giả định cấu hình thay thế đã được kỹ sư xác nhận đáp ứng đầy đủ E-HSMT. Con số `940 triệu` thuộc dữ liệu minh họa giao diện, khác với trung vị thực nghiệm e-GP `944,9 triệu`. Đây **không** phải kết quả cam kết của khách hàng thực tế, và giá tham chiếu không bảo đảm chắc chắn trúng thầu.

---

## 2.2. Tiềm năng Ứng dụng — Ước tính TAM / SAM / SOM (5 điểm)

Nhóm tính quy mô thị trường theo phương pháp **từ dưới lên (Bottom-up)** dựa trên **số lượng doanh nghiệp mục tiêu × mức chi trả phần mềm hằng năm** — *tuyệt đối KHÔNG lấy tổng giá trị gói thầu làm doanh thu phần mềm*, và tách bạch rõ giữa số liệu tham chiếu công khai với giả định thương mại cần kiểm chứng qua pilot.

### A. Cơ sở tham chiếu sẵn sàng chi trả (Benchmark công khai tại Việt Nam)

Biểu phí công khai của **`DauThau.info`** ([`dauthau.asia/page/bang-gia.html`](https://dauthau.asia/page/bang-gia.html)) xác nhận doanh nghiệp Việt Nam đã quen chi trả thường niên chỉ riêng cho tầng thông tin và săn tin thầu:

- `PRO1` (săn thông tin thầu cơ bản): **9,5 triệu VNĐ/năm**
- `VIP1` (săn TBMT mua sắm công & tư nhân): **17,5 triệu VNĐ/năm**
- `VIP3` (đọc vị đối thủ & chủ đầu tư): **19,0 triệu VNĐ/năm** (`VIP3 Plus`: **~35,0 triệu/năm**)
- `SIEUVIP` (combo tất cả trong 1): **95,0 triệu VNĐ/năm**

**BidTrap Hunter** giải quyết tầng sâu hơn (kiểm toán tuân thủ 2 chiều, tối ưu giá vốn TCO và mô phỏng cạnh tranh có chủ quyền trên VNPT Cloud), nên giả thuyết mức giá đề xuất **`48 – 180 triệu VNĐ/năm`** (3 gói *Pro / Business / Enterprise On-Premise*) là hợp lý để kiểm chứng với khách hàng trong giai đoạn thử nghiệm.

### B. Ước tính TAM – SAM – SOM (Kịch bản Cơ sở — VNĐ/năm)

| Tầng thị trường | Cách tính (Bottom-up) | Quy mô giả định | Giá trị ước tính (VNĐ/năm) | Ghi chú nguồn & độ nhạy |
| :--- | :--- | :---: | :---: | :--- |
| **TAM** *(Toàn thị trường)* | Tổng số nhà thầu hoạt động thường xuyên trên e-GP (`27.863` DN năm 2025) × ARPU cơ sở `48 triệu/năm` | `27.863 DN` | **`~1.337,4 tỷ`** | Độ nhạy: bảo thủ (`30tr/năm`) ≈ **`835,9 tỷ`**; cao cấp (`90tr/năm`) ≈ **`2.507,7 tỷ`**. |
| **SAM** *(Thị trường phục vụ được)* | Doanh nghiệp **CNTT, viễn thông, thiết bị điện tử & tích hợp hệ thống** đấu thầu thường xuyên *(giả định ~12,6% tổng nhà thầu)* × ARPU `60 triệu/năm` | `~3.500 DN` | **`~210,0 tỷ`** | Phạm vi sát nhất với **Mẫu 4A** và năng lực triển khai của nhóm + hệ sinh thái VNPT. |
| **SOM** *(Mục tiêu 24 tháng đầu)* | ~**`2,9%` SAM** (`100` DN trả phí): `80` Pro (`48tr`) + `15` Business (`96tr`) + `5` Enterprise On-Premise (`180tr`) | `100 DN` | **`~6,18 tỷ ARR`** | Bao gồm các đơn vị đối tác/hệ sinh thái viễn thông & SME CNTT tại Hà Nội, TP.HCM, Đà Nẵng. |

*(Kiểm tra toán học: `80×48tr = 3,84 tỷ` + `15×96tr = 1,44 tỷ` + `5×180tr = 0,90 tỷ` = **`6,18 tỷ VNĐ/năm`**. Mọi tỷ lệ phân khúc 12,6%, 2,9% và ARPU đều là giả định lập kế hoạch, sẽ được hiệu chỉnh lại sau khảo sát và pilot trả phí.)*

---

## 2.3. Tác động Dự kiến (5 điểm)

| Nhóm chịu tác động | Giá trị / Tác động kỳ vọng *(sẽ đo kiểm trong Pilot)* |
| :--- | :--- |
| **1. Doanh nghiệp nhà thầu (SME & Tập đoàn)** | • Rút ngắn thời gian đọc–đối chiếu E-HSMT/Catalog/bảo lãnh (tăng số gói thầu đánh giá được trên cùng biên chế).<br>• Giảm rủi ro bị loại oan do lỗi hành chính hoặc quên cập nhật bản sửa đổi E-HSMT.<br>• Bảo vệ biên lợi nhuận nhờ tối ưu TCO nội bộ trước khi chào giá, tránh rơi vào vòng xoáy phá giá cảm tính. |
| **2. Hệ sinh thái VNPT & Đối tác** | • Ứng dụng trực tiếp cho **khối kinh doanh/dự thầu nội bộ của VNPT** (nơi dữ liệu thật `T1-01` ghi nhận VNPT thường xuyên trúng các gói CNTT quy mô lớn hàng chục tỷ đồng).<br>• Mở rộng nhu cầu tiêu thụ hạ tầng **VNPT Cloud** và **5 nền tảng VNPT AI** (`SmartReader`, `SmartBot`, `vnSocial`, `vnFace`, `SmartUX`) thông qua một sản phẩm B2B thực chiến. |
| **3. Tính minh bạch & hiệu quả mua sắm công** | • Khuyến khích nhà thầu phát hiện và gửi yêu cầu làm rõ các tiêu chí kỹ thuật hạn chế cạnh tranh một cách **xây dựng, có dẫn chứng số trang** theo đúng tinh thần **Luật Đấu thầu 22/2023 (sửa bởi Luật 90/2025)** và **Nghị định 214/2025/NĐ-CP**.<br>• Góp phần tăng mức độ tham gia cạnh tranh lành mạnh ở nhóm `72,2%` gói thầu hiện chỉ có `< 3` nhà thầu. |

*(Lưu ý: các mức cải thiện thời gian, chi phí và tỷ lệ thắng thầu cụ thể sẽ được đo thực nghiệm có đối chứng trong giai đoạn Pilot Vòng 2 & sau cuộc thi, không suy diễn khi chưa có dữ liệu đo lường khách hàng.)*

---

# Mục 3 — Tính Đổi mới Sáng tạo, Cạnh tranh & Tiếp cận Thị trường (15 điểm)
## 3.1. Phân tích Bối cảnh Cạnh tranh (5 điểm)

Thị trường hỗ trợ đấu thầu tại Việt Nam đã có các nền tảng giải quyết rất tốt **từng mảnh ghép đơn lẻ** (đặc biệt là săn tin, hỏi đáp pháp lý hoặc đọc hồ sơ). Thay vì cạnh tranh trực diện bằng việc "đọc tóm tắt E-HSMT", **BidTrap Hunter** định vị ở **tầng kiểm toán kỹ thuật–giá vốn nội bộ và mô phỏng chiến lược có chủ quyền dữ liệu**.

| Đối thủ / Giải pháp thay thế | Năng lực công bố chính | Khoảng trống còn bỏ ngỏ *(cơ hội của BidTrap Hunter)* |
| :--- | :--- | :--- |
| **`DauThau.info`** ([bảng giá](https://dauthau.asia/page/bang-gia.html)) | Rất mạnh về săn/lọc TBMT, KHLCNT, KQLCNT, phân tích đối thủ lịch sử và theo dõi thông tin thầu qua nhiều gói thuê bao (`9,5 – 95 triệu/năm`). | Thiên về **tầng thông tin bên ngoài**; không thay thế được quy trình đối chiếu sâu từng dòng Chương V với **Kho Catalog/giá vốn nội bộ** và mô phỏng chiến lược giá theo TCO riêng của từng doanh nghiệp. |
| **`Anovatech Bid Intelligence`** ([Microsoft Marketplace](https://marketplace.microsoft.com/vi-vn/product/WA200013139?tab=Overview), [chính sách dịch vụ](https://dauthau.anovatech.vn/chinh-sach-dich-vu)) | Công bố tìm gói thầu, đọc tài liệu, tham khảo giá trúng thầu và có nêu **AI kiểm tra hồ sơ dự thầu ở gói Chuyên nghiệp**; vận hành trên hệ sinh thái **Microsoft 365 Copilot / Copilot Studio**. | (1) Phụ thuộc nền tảng **cloud nước ngoài**, có thể gây e ngại với doanh nghiệp Việt muốn giữ **giá vốn/chiết khấu/PII hoàn toàn nội địa** (`VNPT Cloud / On-Premise`); (2) Chưa công bố công khai tổ hợp **Rule Engine tất định tách khỏi LLM + `Spec Fingerprint X-Ray` đa hãng + Tối ưu TCO nội bộ nối `Calibrated Monte Carlo`**. |
| **ChatGPT / LLM công khai** | Linh hoạt khi tóm tắt văn bản tự do, soạn nháp email/công văn. | Nguy cơ **rò rỉ giá vốn và dữ liệu cá nhân** ra server nước ngoài; **dễ sai số học/ngày hiệu lực bảo lãnh** (hallucination); không có chỉ mục `page_number` kiểm chứng; vỡ bảng PDF dài. |
| **Quy trình thủ công (Excel + Zalo)** | Quen thuộc, người làm kiểm soát trực tiếp. | Tốn nhiều ngày công/gói, dễ bỏ sót bản sửa đổi E-HSMT (`-01`, `-02`), khó rà soát đồng thời hàng chục datasheet hãng để tối ưu TCO. |

*(Ghi chú trung thực: Bảng trên chỉ đối chiếu dựa trên **thông tin công bố công khai** tính tới 12/2026 — không tuyên bố đối thủ thiếu những tính năng nội bộ chưa công bố.)*

---

## 3.2. Tính Khác biệt & Lợi thế Cạnh tranh (5 điểm — Chứng minh Khác biệt ≥ 30%)

Để đánh giá khách quan tiêu chí **khác biệt ≥ 30% tính năng cốt lõi** của BTC, nhóm lập **Ma trận 10 năng lực cốt lõi** xuyên suốt quy trình lập và chốt giá dự thầu (`✅ Có công bố` · `⚠️ Một phần / hạn chế` · `❌ Chưa có công bố`):

| # | Năng lực cốt lõi (Core Capability) | `DauThau.info` | `Anovatech Bid Intel.` | `ChatGPT / LLM` | **BidTrap Hunter** |
| :-: | :--- | :---: | :---: | :---: | :---: |
| **1** | Săn/lọc TBMT, KQLCNT & theo dõi hạn nộp | ✅ | ✅ | ❌ | ✅ *(bổ trợ)* |
| **2** | Đọc/tóm tắt yêu cầu E-HSMT & hỏi đáp luật | ⚠️ | ✅ | ✅ | ✅ |
| **3** | Theo dõi bản sửa đổi E-HSMT (*Addendum Watch* `-01`, `-02`) | ✅ | ✅ | ❌ | ✅ |
| **4** | Kiểm tra hồ sơ dự thầu trước khi nộp (Pre-Audit) | ❌ | ✅ *(gói Pro)* | ⚠️ | ✅ |
| **5** | **★ Chủ quyền dữ liệu 100% nội địa (`VNPT Cloud` / On-Premise)** cho giá vốn & PII | ⚠️ | ❌ *(M365 Cloud)* | ❌ | **✅** |
| **6** | **★ `Smart Page Router` + `Red-Channel Cleaning`** (tối ưu COGS OCR & giữ `page_number`) | ❌ | ❌ | ❌ | **✅** |
| **7** | **★ Hybrid Neuro-Symbolic** (LLM tách khỏi **Python Rule Engine tất định 100%**) | ❌ | ❌ | ❌ | **✅** |
| **8** | **★ `Spec Fingerprint X-Ray`** (lập chỉ mục datasheet đa hãng, gắn cờ nghi vấn cài cắm + xuất khung làm rõ) | ❌ | ❌ | ❌ | **✅** |
| **9** | **★ `TCO Cost Optimization` + `Pareto 3-Tier`** (tối ưu giá vốn thiết bị/license/bảo hành nội bộ → 3 gói Giá rẻ–Vừa–Cao) | ❌ | ❌ | ❌ | **✅** |
| **10** | **★ `Calibrated Monte Carlo`** (nối phân phối KQLCNT phân khúc với giá vốn TCO nội bộ ra `Win%` & `Expected Profit`) | ❌ | ❌ | ❌ | **✅** |

### Kết luận định lượng khác biệt
- So với các giải pháp đã công bố trên thị trường Việt Nam, **6/10 năng lực cốt lõi (`★ #5 → #10` = `60%`)** là tổ hợp khác biệt về kiến trúc kỹ thuật và tối ưu nội bộ *(vượt xa ngưỡng tham chiếu **≥ 30%** của BTC)*.
- **Lợi thế phòng thủ (Moat) khó sao chép:** Càng sử dụng lâu, doanh nghiệp càng làm giàu **Sovereign Vault** (catalog chiết khấu riêng, lịch sử cấu hình đã duyệt, bài học thắng/thua theo chủ đầu tư) mà không phải chia sẻ ra cloud chung bên ngoài — tạo **chi phí chuyển đổi cao (High Switching Cost)** và hiệu quả dự báo ngày càng sát hơn.

*(Kiểm chứng thực nghiệm: Ở Vòng 2, nhóm sẽ bổ sung đánh giá thực tế đối chiếu trải nghiệm trực tiếp trên các gói E-HSMT Mẫu 4A và đo điểm thời gian/độ chính xác với người dùng thật.)*

---

## 3.3. Mô hình Tạo Giá trị & Định hướng Tiếp cận Thị trường (5 điểm)

### A. Mô hình Doanh thu B2B (3 Gói Thuê bao & Triển khai)

| Gói dịch vụ | Đối tượng phù hợp | Giá dự kiến *(giả thuyết kiểm chứng)* | Năng lực chính |
| :--- | :--- | :---: | :--- |
| **Pro (SaaS — VNPT Cloud)** | SME CNTT / SI (`≤ 15` gói/tháng, `3` user) | **`48 triệu VNĐ/năm`** (`4,0tr/tháng`) | Audit/Fix Rule Engine, `Spec X-Ray`, `Daily Tender Digest` + `Addendum Watch` |
| **Business (SaaS — VNPT Cloud)** | Nhà thầu quy mô vừa (`≤ 50` gói/tháng, `10` user) | **`96 triệu VNĐ/năm`** (`8,0tr/tháng`) | Toàn bộ gói Pro + **`TCO Cost Optimizer` + `Pareto 3-Tier` + `Calibrated Monte Carlo`** + `vnSocial` + `vnFace` OTT |
| **Enterprise (Dedicated / On-Premise)** | Tập đoàn lớn (VNPT, viễn thông, SI cấp 1) | **`≥ 180 triệu VNĐ/năm`** *(tùy SLA/tích hợp)* | Triển khai riêng biệt trong hạ tầng nội bộ, kết nối ERP/CRM, tùy biến kho luật & phân quyền nâng cao |

### B. Unit Economics sơ bộ (Nối trực tiếp với COGS API từ `sec4_ai.md`)

- **COGS API biến đổi trên 1 gói giả định 100 trang (30 trang scan, 70 trang text-native đọc trực tiếp qua `Smart Page Router`):**
  - **Riêng OCR (`SmartReader` 685đ/tr):** giảm từ `68.500 VNĐ` (100 trang) xuống **`20.550 VNĐ`** (30 trang) → **tiết kiệm `3,33×`**.
  - **Tổng 3 nhóm API** (OCR + `15` lượt `SmartBot` × `575đ` + `5` lượt `eKYC` × `800đ`): giảm từ `81.125 VNĐ` xuống **`33.175 VNĐ/gói` (chưa VAT)** ≈ `36.500 VNĐ/gói` gồm VAT → **tiết kiệm `2,45×`**. *(Các đơn giá tham chiếu theo giả định Mục 4; tập 160 trang text-native ở `T1-01` chưa kiểm chứng chi phí scan.)*
- **Ví dụ gói `Pro` (4,0 triệu/tháng, tối đa 15 gói/tháng):** Chi phí API biến đổi chỉ **`~497.625 VNĐ/tháng`** (chưa VAT) → **biên gộp trên chi phí API đạt `~87,6%`** *(chưa bao gồm chi phí máy chủ, hỗ trợ vận hành và bán hàng; thực tế với gói 100% text-native như 3 bộ Chương V thật ở `T1-01`, COGS OCR bằng `0`)*.
- **Cơ chế giữ chân khách hàng (Retention):** **`Daily Tender Digest`** và **`Addendum Watch`** tạo điểm chạm hằng ngày ngay cả trong tuần không nộp hồ sơ mới, giúp giảm tỷ lệ rời bỏ (*churn*).

### C. Lộ trình Tiếp cận Thị trường (GTM 4 Giai đoạn)

1. **Giai đoạn 1 — Khám phá & Hoàn thiện (Tháng 1):** Chốt dữ liệu khảo sát (`tally.so/r/Eq0Wrq`), phỏng vấn sâu `10–15` kỹ sư Presales/chuyên viên thầu để hiệu chỉnh định giá và ưu tiên danh mục luật kiểm tra.
2. **Giai đoạn 2 — Pilot có kiểm soát (Tháng 2–3):** Triển khai thử nghiệm với **`3–5` doanh nghiệp CNTT/SI** (ưu tiên đơn vị trong hệ sinh thái VNPT và đối tác tự nguyện cấp dữ liệu được phép dùng) trên các gói Mẫu 4A thật.
3. **Giai đoạn 3 — Đo lường & Chứng thực (Tháng 4–6):** Đo **4 chỉ số thực chứng** (*thời gian rà soát, Trap Recall/Precision, Page-Citation Grounding ≥ 95%, tỷ lệ cảnh báo sai & phản hồi NPS*) để làm case study bán hàng.
4. **Giai đoạn 4 — Thương mại hóa & Mở rộng (Từ Tháng 6+):** Bán qua 2 kênh song song: **(i) Bán trực tiếp B2B/Enterprise** (tận dụng mạng lưới khách hàng doanh nghiệp của **VNPT** & gói bundling cùng **VNPT Cloud**); **(ii) Tự phục vụ PLG** qua bản dùng thử miễn phí giới hạn số gói/tháng cho SME. Mở rộng tiếp từ **CNTT/viễn thông** sang **Thiết bị y tế**, **Cơ điện (M&E)** và **Xây lắp**.

> *Cam kết đạo đức & pháp lý:* Không sử dụng dữ liệu mật của đối thủ, không tự động nộp hồ sơ thay người dùng và không cam kết chắc chắn trúng thầu. Mọi dữ liệu công khai khai thác đúng quy định truy cập của `muasamcong.mof.gov.vn`.

---

# Mục 4 — Tính phù hợp của Phương pháp AI & Đánh giá Chất lượng (25 điểm)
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
   * **Phát hiện thực nghiệm từ dữ liệu thật `T1-01` (3 bộ Chương V 2026 trên `muasamcong.mof.gov.vn`):** Tổng **160/160 trang** đều là PDF `text_native` (**0% scan**). Với đơn giá công khai **`VNPT SmartReader` = 685 VNĐ/trang** *(chưa VAT, gói `Reader 10`)*, cách làm ngây thơ (OCR toàn bộ 160 trang) tốn **109.600 VNĐ** và ~53 phút tuần tự, trong khi `Smart Page Router` chỉ mất **< 1 giây** và **0 VNĐ OCR** trên trang text — dành trọn ngân sách OCR cho hồ sơ scan/dấu đỏ thực sự (ước tính cho 1 gói hỗn hợp 100 trang với 30% scan + 15 call `SmartBot` 575đ + 5 call `eKYC` 800đ: **COGS chỉ ~33.175 VNĐ/gói chưa VAT ≈ 36.500 VNĐ gồm VAT** — riêng OCR tiết kiệm **3,33×** [`68.500đ → 20.550đ`], còn tổng 3 nhóm API tiết kiệm **2,45×** [`81.125đ → 33.175đ`]).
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
| **4** | **Latency, OCR Savings & Benchmark Calibration** | End-to-end `< 60s/gói`, giảm giá vốn TCO, cải thiện `Expected Profit`, và backtest phân phối Monte Carlo. | **Pipeline POC chạy trọn trong 13 giây** *(đo trên CPU cục bộ của Tech #1; độ trễ cả luồng E2E < 60s cần đo lại ở Vòng 2)*. `Smart Page Router` tiết kiệm **100%** chi phí OCR trên 160 trang text-native thật. **`Market Benchmarking`** phát hiện độ chênh cực lớn giữa nhóm gói **≥ 2 nhà thầu (`n=8`, giảm TB `7,81%`, TB `2,50` nhà thầu)** vs. nhóm **camera 1 nhà thầu (`n=6`, giảm TB `1,62%`)**, và tự bật `fallback_used=True` (`7,29%`) ở `server_storage` (`n=1 < 5`). |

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

---

# Mục 5 — Thiết kế, Kiến trúc Giải pháp & Phạm vi MVP Vòng 2 (15 điểm)
## 5.1. Từ rà hồ sơ đến quyết định tham dự

Kỹ sư cần biết hồ sơ còn vướng ở đâu và mở đúng trang để kiểm tra. Lãnh đạo cần thấy mỗi phương án giá để lại bao nhiêu lợi nhuận và rủi ro nào còn bỏ ngỏ. BidTrap Hunter đưa hai công việc này vào cùng một quy trình để giảm thời gian tra cứu lặp lại. Vòng 2 sẽ đo số gói đủ chuẩn mỗi người xử lý được trong một ca.

![Bốn màn hình và các bước chuyển giao giữa kỹ sư và lãnh đạo](../architecture/user_flow.png)

Khung bốn màn hình đã chạy thử với dữ liệu riêng ở T3-01. Tech #2 đã chuẩn bị tệp mẫu và API cục bộ. Bước nối giao diện với các kết quả này thuộc T3-02.

| Màn hình | Người dùng làm gì | Điều kiện chuyển bước |
|---|---|---|
| Kiểm tra hồ sơ | Kỹ sư đối chiếu yêu cầu, bản nháp, nguồn hãng và trang PDF. X-Ray gợi ý dấu hiệu hạn chế cạnh tranh để người phụ trách xác minh. | Cả lỗi và mục thiếu bằng chứng đều chặn quyết định Go. |
| Tối ưu giá vốn | Kỹ sư so từng dòng báo giá, kiểm tra mã hàng, bản quyền, bảo hành và phụ kiện. | Xác nhận nhà cung cấp và phạm vi báo giá. |
| Mô phỏng cạnh tranh | Lãnh đạo so giá chào, vốn, lãi nếu thắng và lãi kỳ vọng khi thay đổi giả định về đối thủ. | Người có thẩm quyền chọn mức giá hoặc dừng tham dự. |
| Bản tin và quyết định | Nhóm rà phiên bản mới, thời hạn, kết quả xử lý lỗi và lý do Go/No-Go. | Thiết kế yêu cầu ghi người duyệt và hủy duyệt cũ khi hồ sơ, giá hoặc giả định thay đổi. |

**Ví dụ BT-2026-018** có 8 tiêu chí đạt, 2 chưa đạt và 2 cần xác minh. Switch 195 W thiếu 55 W so với yêu cầu 250 W. Thư bảo lãnh có 110 ngày thay vì 120 ngày theo phép trừ ngày lịch GMT+7. Hai mục còn lại là bản quyền 24 kênh và bảo hành tại chỗ. Chuyên viên đối chiếu cả thời điểm đóng thầu, mẫu thư, bên thụ hưởng, chữ ký và quy định áp dụng trước khi đề nghị sửa.

[Hộp thư tương tác](../../backend/samples/daily_email_preview.html) tách ba thư. Việc tăng ngưỡng từ 180 W lên 250 W thuộc phiên bản giả định **BT-2026-018-01**. Với **IB2600615415-01**, bản tin chỉ nhắc kiểm tra hậu tố phiên bản. Thư thứ ba so các mức giá mẫu. Ngày 24/12/2026 còn bốn ngày lịch đến 28/12. Chưa có thư hay thông báo OTT nào được gửi.

![Hộp thư minh họa với bốn mục cần xử lý](../../backend/samples/daily_email_preview.png)

### 5.1b. Minh họa Giao diện Prototype 4 Màn hình (6 ảnh chụp thực tế — `T3-02`)

Các ảnh dưới đây chụp từ bản Prototype React + Vite trong [`frontend/`](../../frontend/) sau khi Tech #3 đã tích hợp dữ liệu thật **`T1-03`** (`xray_result`, `market_benchmark`, `market_digest`). Các phần Audit/Fix, TCO, Pareto, Monte Carlo và hộp thư trên giao diện đang dùng dữ liệu minh họa song song trước khi nối nốt API **`T2-02`** của Tech #2:

| Màn hình | Ảnh chụp thực tế | Ghi chú trạng thái tích hợp |
| :--- | :--- | :--- |
| **1. Tổng quan gói thầu & Go/No-Go** | ![Tổng quan](../../slides/screenshots/demo/01-tong-quan.png) | Dashboard quyết định cho lãnh đạo |
| **2. Đối chiếu Audit/Fix** | ![Đối chiếu](../../slides/screenshots/demo/02-doi-chieu.png) | Kịch bản kiểm tra lỗi cứng & thiếu bằng chứng *(chờ nối `/api/v1/audit`)* |
| **3. Tối ưu giá vốn TCO & 3 gói Pareto** | ![Giá vốn TCO](../../slides/screenshots/demo/03-gia-von.png) | Minh họa `925tr → 880tr` và 3 mức chào *(chờ nối `/api/v1/tco`, `/pareto`)* |
| **4. Copilot & Mô phỏng cạnh tranh** | ![Copilot mô phỏng](../../slides/screenshots/demo/04-copilot-mo-phong.png) | Đã nối benchmark 16 gói e-GP thật (`T1-03`); chờ nối `/api/v1/montecarlo` |
| **5. Bản tin hằng ngày & Sửa đổi E-HSMT** | ![Bản tin email](../../slides/screenshots/demo/05-email.png) | Đã nối 4 tin thị trường `T1-03` |
| **6. Spec Fingerprint X-Ray** | ![Spec X-Ray](../../slides/screenshots/demo/06-spec-xray.png) | **Đã nối dữ liệu thật `T1-03`:** 45 tiêu chí, 3 mục rà lại, mở đúng trang PDF |

## 5.2. Kiến trúc mục tiêu và bằng chứng thử nghiệm

![Ba tầng xử lý và ranh giới dữ liệu dự kiến](../architecture/sovereign_cloud.png)

Bản thử chạy trên máy cục bộ. Kiến trúc mục tiêu trên VNPT Cloud hoặc tại doanh nghiệp có ba tầng.

1. **Đọc tài liệu.** Giữ số trang và bản gốc. Trang có lớp chữ được đọc trực tiếp, trang scan được chuyển sang OCR khi có dịch vụ phù hợp. Tách dữ liệu công khai từ [Hệ thống mạng đấu thầu quốc gia](https://muasamcong.mof.gov.vn/) khỏi hồ sơ nội bộ trước khi gọi dịch vụ.
2. **Kiểm tra và tính toán.** Python thực hiện quy đổi, đối chiếu số và chữ, tính thời hạn, chi phí và mô phỏng. Kỹ sư rà kết quả thiếu căn cứ. FastAPI hiện trả dữ liệu mẫu qua sáu đường dẫn chỉ đọc.
3. **Lưu trữ và kiểm soát.** Mục tiêu là tách kho từng doanh nghiệp, mã hóa dữ liệu, phân quyền theo vai trò, giảm dữ liệu cá nhân trong nhật ký và kiểm tra thời hạn xóa. Bảng giá vốn và chiết khấu chỉ xử lý trong vùng nội bộ. Vòng 2 cần thử truy cập chéo, kiểm tra dữ liệu gửi ra ngoài và ghi nhận người duyệt trước khi dùng hồ sơ riêng.

| Dịch vụ dự kiến | Công việc | Trạng thái Vòng 1 |
|---|---|---|
| VNPT SmartReader | OCR trang scan, đối chiếu bản gốc có dấu | Đã phân loại trang cục bộ. Chờ khóa và tập scan có nhãn. |
| VNPT SmartBot | Tra cứu có nguồn và gợi ý câu hỏi làm rõ | Có mẫu câu hỏi. Chờ kiểm tra phản hồi API. |
| vnSocial | Bổ sung tín hiệu công khai để chuyên viên xác minh | Dữ liệu mẫu chờ khóa API từ BTC (T1-02). |
| vnFace | Thử xác thực nội bộ, xác minh khả năng kết nối kênh OTT | OTT mô phỏng, phụ thuộc phạm vi SDK. |
| SmartUX | Hiển thị theo vai trò | Đã có khung React. Chưa xác nhận tích hợp dịch vụ. |

### Bốn lớp công nghệ do nhóm phát triển

| Lớp | Đầu ra và cách kiểm chứng |
|---|---|
| Smart Page Router và Red-Channel Cleaning | Phân loại từng trang để chọn cách đọc. Giữ bản gốc để so với bản xử lý kênh đỏ. Còn thiếu tập scan để đánh giá. |
| Rule Engine và Spec Fingerprint X-Ray | Trả trạng thái, lý do và trang tham chiếu. Kỹ sư rà dấu hiệu khóa hãng với nguồn gốc. |
| Tham chiếu thị trường, TCO và Pareto | Trả nhóm gói tương đồng, chi phí từng dòng, cấu hình bị loại và biên giá vốn theo điểm kỹ thuật. |
| Monte Carlo | Trả tỷ lệ thắng theo giả định, đường giá theo vốn và mức nhạy khi dịch phân phối giá đối thủ. |

### Bằng chứng cho từng bước xử lý

Ba bộ Chương V có **160 trang đều có lớp chữ**. Mẫu Tech #1 giữ tối đa 120 dòng mỗi gói, lần lượt 120, 39 và 120 dòng. Cả **279 dòng** đều có số trang. Trong đó 43 dòng có ít nhất một điều kiện số dùng được nhưng còn thiếu giá trị dự thầu. 236 dòng cần đọc thủ công gồm 118 dòng thiếu điều kiện số, 116 dòng có toán tử chưa hỗ trợ và 2 dòng có đơn vị chưa hỗ trợ. Chưa thể kết luận đạt cho bất kỳ hồ sơ thật nào từ số liệu này.

Ví dụ tại trang 9 của `IB2600552382_ChuongV_Switch_Wifi_HUB.pdf`, yêu cầu nêu tối thiểu 8 cổng 2.5G 60W PoE++. Khi chỉ xét số cổng, bản nháp giả định có 8 cổng đạt, 7 cổng chưa đạt, thiếu dữ liệu thì chuyển rà soát. Tốc độ và công suất cần kiểm tra riêng. Bộ 12 tiêu chí ở mục 5.1 là kịch bản độc lập.

Kho tra cứu của Tech #1 có 494 trang từ 10 hãng. Với Cisco C1300-24FP-4G, bảng công suất ghi 375 W và bảng đặt hàng ghi 370 W tại trang 9 và 15 của [bản dự án](../../data/datasheets/cisco_cat1300_hi.pdf). [Bản tiếng Anh](https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-1300-series-switches/nb-06-cat1300-ser-data-sheet-cte-en.pdf) có hai bảng tương ứng ở trang 20 và 36. Mức thấp hơn 370 W vẫn vượt 250 W trong ví dụ. Kỹ sư phải xác minh chênh lệch 5 W với hãng.

![Đối chiếu yêu cầu, lọc cấu hình và mô phỏng các mức giá](../architecture/hybrid_montecarlo_flow.png)

### Bốn bước phân tích giá

1. **Tham chiếu thị trường.** Trong 16 gói e-GP đủ dữ liệu có 8 gói từ hai nhà thầu trở lên. Nhóm này giảm trung bình 7,81%, trung vị 5,51%. Trên ngân sách quy chiếu 1 tỷ đồng, trung vị tương ứng **944,9 triệu đồng**. Con số 42 gói và mốc **940 triệu đồng** chỉ dùng minh họa giao diện. Nhóm camera thiếu đối thủ quan sát được nên bỏ mô phỏng. Máy chủ có một mẫu, dùng mức dự phòng 7,29%.
2. **Tối ưu giá vốn.** Chọn nhà cung cấp có tổng thấp nhất cho từng dòng trong ba dòng báo giá giả định đã gắn cờ đạt kỹ thuật. Bốn khoản tiền là thiết bị sau chiết khấu, bản quyền, bảo hành và phụ kiện kèm triển khai. Tổng giảm từ 925 xuống 880 triệu đồng. Chưa xét chiết khấu theo gói hay phụ thuộc bản quyền giữa các dòng.
3. **Lọc Pareto.** Trong ví dụ chấm điểm, nhóm dùng sàn 70% và điều kiện bắt buộc, đối chiếu Điều 26 NĐ 214/2025 theo phiên bản áp dụng. Một cấu hình bị loại, hai cấu hình bị trội về giá vốn và điểm kỹ thuật. Hai cấu hình còn lại có vốn 880 và 892 triệu đồng. Ba mức chào do nhóm đặt trước. Cờ `recommended` chỉ là gợi ý chờ duyệt.
4. **Mô phỏng cạnh tranh.** Giả sử xét giá thấp nhất sau vòng kỹ thuật, chi phí lập hồ sơ bằng 0 và hòa giá tính là thua. Số nhà thầu trung bình 2,5 trừ bên dự thầu rồi làm tròn lên ở phần lẻ 0,5 cho hai đối thủ. Mô hình dùng trung vị 5,51% làm mốc và giả định độ lệch chuẩn 3,2 điểm phần trăm. Độ lệch mẫu thực tế của nhóm là 10,11 điểm. Với nhiều đối thủ, mô hình dùng 75% độ lệch giả định cho từng người, điều chỉnh tâm theo kỳ vọng cực đại chuẩn và giới hạn mức giảm trong 0–40%. Đây là giả định vì dữ liệu thiếu giá của từng đối thủ.

**Kết quả 10.000 lượt, hạt giống 174.** Đơn vị tiền trong bảng là triệu đồng. Lãi kỳ vọng = tỷ lệ thắng trong kịch bản × (giá chào − giá vốn), trước thuế và các chi phí khác.

| Kịch bản | Giá chào | Vốn | Lãi nếu thắng | Tỷ lệ thắng mô phỏng | Lãi kỳ vọng | Lãi kỳ vọng với vốn cũ |
|---|---:|---:|---:|---:|---:|---:|
| Tấn công | 910 | 880 | 30 | 96,07% | 28,821 | -14,4105 |
| Cân bằng | 930 | 880 | 50 | 77,85% | 38,925 | 3,8925 |
| Dự phòng | 965 | 892 | 73 | 15,21% | 11,1033 | 4,2588 |

Ở giá 930 triệu đồng, cấu hình Cân bằng có lãi kỳ vọng cao nhất trong ba mức minh họa. Chế độ giao diện giả định một đối thủ và trung bình 6% cho 63,09% và 31,545 triệu đồng ở cùng giá chào. Người dùng có thể đổi số lượt từ 1.000 sang 5.000 hoặc 10.000, so 21 mốc giá và 17 mức dịch chuyển từ -4 đến +4 điểm phần trăm. **Độ phủ nội mẫu** là 15/16 gói (93,8%) trong một độ lệch chuẩn quanh trung bình của chính tập 16 gói. Chưa kiểm định khả năng dự báo trên gói mới.

### Chi phí, thời gian và căn cứ áp dụng

Với gói giả định 100 trang, 30 trang scan, OCR giảm từ 100 × 685 = 68.500 đồng xuống 30 × 685 = 20.550 đồng, tỷ số **3,33 lần**. Giữ nguyên 15 lượt SmartBot × 575 đồng và 5 lượt eKYC × 800 đồng, tổng ba nhóm API giảm từ 81.125 xuống **33.175 đồng** chưa VAT, tỷ số **2,45 lần**. Các đơn giá dùng theo giả định Mục 4. Tập 160 trang chữ chưa kiểm chứng chi phí scan. **13 giây** là kết quả thử nghiệm trên CPU cục bộ của Tech #1. Mục tiêu dưới 60 giây mỗi gói cần đo lại cả luồng ở Vòng 2.

Chính sách sản phẩm giới hạn ở đối chiếu, giải thích và đề xuất. Chuyên viên chịu trách nhiệm về nội dung, duyệt và tự nộp. Không tự soạn toàn văn E-HSDT, đăng nhập hay nộp thay. Khi kiểm tra hành vi bị cấm và điều kiện đánh giá, nhóm tra [Điều 16 Luật Đấu thầu 22/2023, đã sửa đổi gồm Luật 90/2025](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/3/74-vbhn-vpqh.pdf), [NĐ 214/2025](https://vanban.chinhphu.vn/?docid=214821&pageid=27160) và [NĐ 349/2026](https://vanban.chinhphu.vn/?classid=0&docid=219431&pageid=27160). Với Mẫu 4A và bảo lãnh, cần đối chiếu ngày phát hành, phạm vi và điều khoản chuyển tiếp của [TT 79/2025](https://vanban.chinhphu.vn/?classid=1&docid=214844&pageid=27160), [TT 134/2026](https://vanban.chinhphu.vn/?docid=219443&orggroupid=4&pageid=27160) và [TT 168/2026, Phụ lục I](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/168-btc.signed.pdf#page=11).

NĐ 13/2023 trong tài liệu đề bài là mốc lịch sử. Từ 01/01/2026, nhóm đối chiếu [Luật Bảo vệ dữ liệu cá nhân 91/2025](https://vanban.chinhphu.vn/default.aspx?docid=214590&pageid=27160) và [NĐ 356/2025, Điều 42](https://vanban.chinhphu.vn/default.aspx?docid=216387&pageid=27160). Việc phân loại rủi ro, thông báo sử dụng AI và giám sát của con người cần rà theo [Luật AI 134/2025](https://vanban.chinhphu.vn/?docid=216334&orggroupid=1&pageid=27160) và [NĐ 142/2026](https://vanban.chinhphu.vn/?classid=1&docid=218029&orggroupid=2&pageid=27160). Cần kiểm chứng các biện pháp này trước triển khai thực tế.

## 5.3. Phạm vi MVP từ 29/12/2026 đến 02/01/2027

### Cam kết cốt lõi bắt buộc

| Ngày | Phụ trách | Đầu ra để nghiệm thu |
|---|---|---|
| 29/12 | Tech #1 và #2 | Đóng gói Docker cục bộ hoặc trên VNPT Cloud nếu được cấp. Chốt một gói CNTT Mẫu 4A, dữ liệu thử đã loại thông tin riêng và bộ ca độc lập do Tech #4 giữ đáp án. |
| 30/12 | Tech #2 và #3 | Chạy React tới FastAPI trên gói chính, từ trích nguồn đến rà lỗi và chọn giá. Kiểm tra chặn Go, hủy duyệt và ghi nhật ký. Tech #1 thử trực tiếp 1–2 API được cấp khóa, ưu tiên SmartReader và SmartBot. |
| 31/12 | Tech #1, #2 và #4 | Chạy ít nhất 15 ca ẩn đáp án, gồm ca có lỗi và ca hợp lệ. Báo số bắt đúng, bỏ sót, cảnh báo nhầm và chuyển rà. Đo từ nhận PDF đến có kết quả qua ít nhất 20 lượt cùng cấu hình, báo P50/P95, mục tiêu P95 dưới 60 giây. |
| 01/01 | Cả nhóm | Đo năng suất theo cặp, đóng băng bản chạy được, quay demo và ghi rõ bước nào dùng dữ liệu mẫu. |
| 02/01 | Tech #4 và cả nhóm | Chạy lại trên môi trường sạch, đối chiếu số liệu, hoàn thiện hướng dẫn và nộp. |

Nếu hết ngày 30/12 vẫn chưa có khóa, nhóm giữ luồng cục bộ, dùng phản hồi mẫu có nhãn, ghi rõ API chưa thử và tách thời gian chờ dịch vụ khỏi số đo cục bộ. Khi có khóa, ưu tiên một kết nối hoạt động và lưu bằng chứng đã ẩn dữ liệu riêng.

**Đo năng suất theo cặp.** Cùng chuyên viên xử lý cùng 2–3 bộ PDF bằng hai cách, thủ công và có trợ lý. Đảo thứ tự giữa các chuyên viên, dùng cùng thời lượng ca và bảng đáp án độc lập. Một gói đủ chuẩn khi đủ bằng chứng và không bỏ sót lỗi chặn. Năng suất = số gói đủ chuẩn / tổng số ca-người. Tính mức thay đổi theo cặp bằng (năng suất có trợ lý / năng suất thủ công − 1) × 100%. Khi mẫu số bằng 0, báo chênh lệch tuyệt đối. Ghi thêm thời gian, lỗi sót và cảnh báo nhầm. Chưa có kết quả đo người thật hay bằng chứng tăng tỷ lệ trúng thầu.

### Hạng mục mở rộng có điều kiện

- Khi có tập scan dấu đỏ đã phiên âm, đo tỷ lệ lỗi ký tự (CER), mục tiêu dưới 2%. Khi có trên 100 gói e-GP tương đồng, tách theo thời gian để kiểm định ngoài mẫu.
- Khi khóa và SDK cho phép, thử vnSocial, vnFace, OTT và SmartUX. Khi đủ báo giá, bổ sung ràng buộc liên dòng và sinh giá theo giới hạn lợi nhuận.
- Trong năm ngày, nhóm chưa tích hợp ERP, ký số hoặc mở rộng sang xây lắp. Chính sách dự án loại trừ tự nộp thầu và thu thập thông tin mật của đối thủ.

---

# Mục 6 — Tính khả thi về Dữ liệu, Quản trị Rủi ro & Tuân thủ Pháp lý (10 điểm)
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

> **Ghi chú đồng bộ pháp lý với Mục 5 (`sec5_arch.md`):** Khi rà soát hiệu lực và điều khoản chuyển tiếp cho Mẫu 4A, thư bảo lãnh, dữ liệu cá nhân và quản trị AI, hệ thống đối chiếu đồng thời `NĐ 349/2026`, `TT 134/2026`, `TT 168/2026 (Phụ lục I)`, `NĐ 356/2025 (Điều 42)` và `NĐ 142/2026` (xem đường dẫn văn bản chính thức tại cuối mục 5.2).

---

## Phụ lục — Checklist 16 Tiêu chí Rubric & Tài liệu Repository

### A. Đối chiếu 16/16 Tiêu chí Con (Thang 100 điểm Vòng 1)

| Mục | Tiêu chí con | Điểm | Vị trí đáp ứng | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| **1** | 1.1 Mức độ phù hợp đề bài | 5 | Mục 1.1 | ✅ |
| **1** | 1.2 Xác định đối tượng mục tiêu | 5 | Mục 1.2 (4 Personas) | ✅ |
| **1** | 1.3 Phân tích & xác thực vấn đề | 10 | Mục 1.3 (e-GP 2025, 4 case Báo Đấu thầu 2026, POC thật, Tally survey) | ✅ *(chờ khóa `n` cuối nếu có)* |
| **2** | 2.1 Giá trị đề xuất | 5 | Mục 2.1 (bảng 4 trụ cột + ví dụ TCO/Monte Carlo) | ✅ |
| **2** | 2.2 Tiềm năng ứng dụng (TAM/SAM/SOM) | 5 | Mục 2.2 (bottom-up + benchmark `DauThau.info`) | ✅ |
| **2** | 2.3 Tác động dự kiến | 5 | Mục 2.3 (3 tầng tác động) | ✅ |
| **3** | 3.1 Phân tích bối cảnh cạnh tranh | 5 | Mục 3.1 (`DauThau.info`, `Anovatech`, `ChatGPT`, thủ công) | ✅ |
| **3** | 3.2 Tính khác biệt ≥ 30% | 5 | Mục 3.2 (ma trận 10 năng lực: `6/10 = 60%`) | ✅ |
| **3** | 3.3 Mô hình tạo giá trị & GTM | 5 | Mục 3.3 (3 gói, Unit Economics, GTM 4 giai đoạn) | ✅ |
| **4** | 4.1 Cơ sở ứng dụng AI | 5 | Mục 4.1 | ✅ |
| **4** | 4.2 Phương pháp & công nghệ AI | 15 | Mục 4.2 (5 nền tảng VNPT AI + 4 lớp IP lõi) | ✅ |
| **4** | 4.3 Phương pháp đánh giá chất lượng | 5 | Mục 4.3 (4 metrics + POC thật + lộ trình V2) | ✅ *(live key `T1-02` cập nhật khi BTC cấp)* |
| **5** | 5.1 Thiết kế chức năng & luồng nghiệp vụ | 5 | Mục 5.1 + 5.1b (`user_flow.png` + 6 ảnh UI + ảnh Email) | ✅ |
| **5** | 5.2 Kiến trúc giải pháp | 5 | Mục 5.2 (`sovereign_cloud.png` + `hybrid_montecarlo_flow.png` + 10.000 lượt MC) | ✅ |
| **5** | 5.3 Phạm vi MVP Vòng 2 | 5 | Mục 5.3 (lộ trình 29/12–02/01 + đo năng suất theo cặp) | ✅ |
| **6** | 6.1 Tính khả thi về dữ liệu | 5 | Mục 6.1 (4 nhóm dữ liệu, nguồn công khai hợp pháp) | ✅ |
| **6** | 6.2 Quản trị rủi ro & tuân thủ | 5 | Mục 6.2 (NĐ 13/2023, Luật 91/2025, Luật AI 134/2025, Điều 16, NĐ 214/2025, TT 79/2025) | ✅ |

### B. Danh mục Tài liệu & Mã nguồn Minh chứng trong Repo

- **Mã nguồn AI / Data (`Tech #1`):** `ai_pipeline/`, `data/ehsmt/`, `data/datasheets/manifest.json`, `data/historical_bids_it.json`, `data/samples/`
- **Mã nguồn Backend / Thuật toán (`Tech #2`):** `backend/` (`17/17` unit tests PASS), `backend/samples/`, `docs/architecture/` (`3` PNG `2880×1640`)
- **Prototype Frontend (`Tech #3`):** `frontend/` (React + Vite), `slides/screenshots/demo/` (`6` ảnh UI thật)
- **Đề xuất & Khảo sát (`Tech #4`):** `docs/proposal/OUTLINE.md`, `SURVEY.md`, `sec1_problem.md` → `sec6_risk.md`, `FINAL_VI.md`
