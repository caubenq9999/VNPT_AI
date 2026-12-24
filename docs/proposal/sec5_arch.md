# Mục 5. Thiết kế giải pháp và phạm vi thử nghiệm Vòng 2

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
