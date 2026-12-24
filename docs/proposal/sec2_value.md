# Mục 2 — Giá trị Đề xuất & Tiềm năng Ứng dụng (15 điểm)

> *Bản hoàn thiện Tiếng Việt — **Tech #4 (Nguyễn Xuân Huy)** · Đề 06: **BidTrap Hunter** (VNPT AI Hackathon 2026 — Track 1: The Dreamer).*  
> *Bám sát Rubric Vòng 1: `2.1 Giá trị đề xuất (5đ)` · `2.2 Tiềm năng ứng dụng — TAM/SAM/SOM (5đ)` · `2.3 Tác động dự kiến (5đ)`.*

---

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
