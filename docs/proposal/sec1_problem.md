# Mục 1 — Tính phù hợp & Xác thực Vấn đề (20 điểm)

> *Bản hoàn thiện Tiếng Việt — **Tech #4 (Nguyễn Xuân Huy)** · Đề 06: **BidTrap Hunter** (VNPT AI Hackathon 2026 — Track 1: The Dreamer).*  
> *Bám sát Rubric Vòng 1: `1.1 Mức độ phù hợp đề bài (5đ)` · `1.2 Xác định đối tượng mục tiêu (5đ)` · `1.3 Phân tích & xác thực vấn đề (10đ)`.*

---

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
