# BidTrap Hunter · Frontend

Dùng Node.js 22.12+ hoặc 24 LTS. Mở terminal tại thư mục repo `VNPT_AI` rồi chạy hai lệnh riêng.

```sh
npm --prefix frontend ci
npm --prefix frontend run dev
```

Giữ terminal dev mở và vào địa chỉ Vite in ra, thường là http://localhost:5173/. Nếu đang đứng trong `frontend/`, chạy `npm ci` rồi `npm run dev`.

Trên Windows, nếu `npm ci` báo `EPERM` ở `lightningcss` hoặc tệp `.node`, nhấn Ctrl+C trong các terminal đang chạy Vite dev hoặc preview của dự án rồi chạy lại `npm ci`.

Dùng `npm --prefix frontend run build` để tạo bản production, rồi `npm --prefix frontend run preview` để mở bản build.

## Chuyển động khi trình chiếu

Nút cạnh chuông thông báo bật hoặc tạm dừng chuyển động. Dải chất lỏng ở đầu trang dùng WebGL 2 và dừng vẽ khi bị cuộn khuất hoặc chuyển sang tab khác. Nếu hệ điều hành bật giảm chuyển động, trang khởi động ở trạng thái tĩnh. Trình duyệt thiếu WebGL 2 dùng ảnh dự phòng `src/liquid-still.webp` kết xuất từ `src/liquid.frag`.

## Thử trang tổng quan và bốn màn hình nghiệp vụ

| Đường dẫn | Thao tác | Kết quả cần thấy |
| --- | --- | --- |
| `/` hoặc `/#overview` | Đổi chỉ số biểu đồ, bấm một tiêu chí còn mở hoặc mở Spec X-Ray. | Trang tổng quan dùng chung dữ liệu với bốn màn hình bên dưới. Sau khi đổi giá hoặc xử lý lỗi, quay lại Tổng quan để xem số liệu cập nhật. |
| `/#audit` | Chọn KT-01, mở trang catalogue rồi xác nhận xử lý. Mở tab Spec X-Ray. | Switch 195 W thiếu 55 W. Người duyệt có thể xác nhận mẫu 375 W và hoàn tác. Spec X-Ray mở danh sách tiêu chí, hồ sơ e-GP và trang catalogue đối chiếu. |
| `/#cost` | Đổi báo giá A/B và chọn Cân bằng. | Giá vốn 925 hoặc 880 triệu. Chào 930 triệu thì lãi nếu thắng lần lượt là 5 hoặc 50 triệu. Benchmark e-GP cho 16 gói, giá quy đổi 969,6 triệu trên gói 1 tỷ. |
| `/#simulation` | Chọn 1.000, 5.000 hoặc 10.000 lượt. Kéo mức giảm giá giả định. | Đồ thị cập nhật tỷ lệ thắng và lãi kỳ vọng trên cùng tập kịch bản. Cột biểu diễn lãi, đường biểu diễn tỷ lệ thắng. |
| `/#digest` | Đọc tin sửa đổi, xem trước email, thử No-Go hoặc quay lại xử lý bốn tiêu chí rồi chọn Go. | Quyết định cập nhật trong báo cáo CSV. Đổi giá, giả định mô phỏng hoặc trạng thái hồ sơ sẽ mở lại bước duyệt. |

Nút **Xuất báo cáo** tạo CSV ở trình duyệt. Hộp thoại duyệt chỉ cập nhật phiên thử. Tải lại trang để quay về mẫu ban đầu. Tin và email đều là bản xem trước cục bộ.

## Dữ liệu và bàn giao T3-02

Frontend đã tích hợp đầy đủ đầu ra **T1-03** (`../data/samples/`) và **T2-02 schema 1.1** (`../backend/samples/`):

- **Tự động phát hiện FastAPI cục bộ:** Khi khởi động, `src/TenderData.tsx` thăm dò `http://127.0.0.1:8000/api/v1/health` (timeout 1,2s; có thể đổi qua `VITE_API_BASE`). Nếu backend chạy, ứng dụng nạp live từ `/audit`, `/tco`, `/pareto`, `/digest/preview` và `/montecarlo`. Nếu backend tắt, ứng dụng dùng thẳng bộ fixtures `schema_version="1.1"` đã kiểm chứng.
- **Adapter & mô phỏng khớp Python:** `src/tech2Data.ts` kiểm tra `schema_version === "1.1"`, giữ số tiền VND nguyên trong tính toán, chỉ chia `1e6` khi hiển thị, và cài đặt đúng bộ sinh số Park-Miller (`seed 174`) + `EXPECTED_MAX` của `backend/montecarlo_engine.py`. Ở chế độ `e-GP` (10.000 lượt, shift `0`, vốn `880`/`892` triệu), giao diện dùng trực tiếp `price_curve_by_cost` trong `montecarlo_result.sample.json`.
- **Tách bạch dữ liệu thật và minh họa:**
  - 12 tiêu chí `BT-2026-018` tách riêng khỏi `279` dòng mẫu E-HSMT thật (`ehsmt_corpus_audit`).
  - Benchmark thực `16` gói CNTT (`969,6 tr`) và `8` gói đa nhà thầu (`944,9 tr`, trung vị `5,51%`) tách riêng khỏi mốc minh họa `940 tr · 42 gói`.
  - Cảnh báo PoE giả định `BT-2026-018-01` tách riêng khỏi hậu tố `-01` của gói công khai `IB2600615415-01`; không hiển thị dữ liệu mẫu `vnSocial` như tin thật.
  - Mục `camera_cctv` (không có đối thủ quan sát được) hiển thị rõ `"Thiếu dữ liệu đối thủ (không mô phỏng)"`.
- **Hộp thư 3 mẫu (`Daily Email Preview`):** Nút **Xem trước email** mở hộp thư tương tác `backend/samples/daily_email_preview.html` trong iframe `sandbox="allow-scripts"`.
- **Human-in-the-loop (Điều 16):** Gợi ý không tự chuyển tiêu chí sang `Đạt`; mọi thay đổi xác nhận, báo giá, phương án, chế độ mô phỏng, số lượt hoặc mức dịch chuyển đều hủy quyết định `Go/No-Go` cũ.

Các file chính:
- `src/tech1Data.ts` — nối 3 JSON T1-03 (X-Ray 45 tiêu chí, benchmark e-GP, bản tin).
- `src/tech2Data.ts` — adapter v1.1, mô phỏng khớp Tech #2 và HTTP client cho `/api/v1/*`.
- `src/Audit.tsx` — ma trận 12 tiêu chí, chứng cứ đa trang Cisco (`tr.9/15` cục bộ, `tr.20/36` web, mức bảo thủ `370 W`), phương án thay thế Ubiquiti/TP-Link, bảng `ehsmt_corpus_audit` 279 dòng và `Spec X-Ray`.
- `src/Strategy.tsx` — chi tiết TCO từng dòng BoQ, ứng viên bị loại, biên Pareto, mô phỏng chuyển đổi `e-GP`/`Mẫu`, phân khúc `segment_calibration_impact` và hộp thư 3 mẫu.
- `src/main.tsx` — quản lý trạng thái liên màn hình, hủy duyệt khi đổi tham số và xuất CSV.


## Demo Copilot và nhập JSON

Bấm **Nhập JSON → Tải JSON mẫu** để lấy một gói hợp lệ. Sửa giá ở `pricing_tiers`, lưu file rồi kéo vào vùng nhập. Các giá trong `costs`, `pricing_tiers` và `project.budget` tính bằng triệu đồng. Riêng `market.competitive_price_vnd` tính bằng đồng. `project.deadline` dùng ngày giờ ISO có múi giờ. Schema nằm ở `src/tenderSchema.ts`. Khi nối backend, kiểm tra dữ liệu bằng `parseTender` rồi gọi `replace` trong `TenderProvider`. Mỗi lần nhập thành công sẽ đặt lại lựa chọn và quyết định của phiên.

Mở **Hỏi BidTrap AI** bằng nút nổi hoặc Ctrl/Cmd + K. Thử “Tối ưu giá để đạt 70% thắng” để chuyển sang mô phỏng và chọn phương án có lãi kỳ vọng cao nhất trong các mức đạt mục tiêu. Thử “Giải thích bẫy kỹ thuật này” để xem điều khoản, hoặc “Soạn mail báo cáo sếp” để mở bản nháp. Copilot chạy bằng quy tắc cục bộ và dùng số liệu của phiên hiện tại.
