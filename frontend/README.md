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

Gói BT-2026-018, kết quả audit, TCO và các mức chào dùng số liệu minh họa trong `src/data.ts`. X-Ray, tham chiếu e-GP và bản tin đọc ba JSON bàn giao trong `../data/samples/`. Mô phỏng dùng trung bình và độ lệch chuẩn từ benchmark e-GP để chạy thuật toán demo phía trình duyệt. Kết quả Monte Carlo, Pareto, TCO và email từ backend thuộc T2-02.

- `src/Audit.tsx` hiển thị tiêu chí, trích dẫn và X-Ray. Khi nhận kết quả từ Tech 1 và Tech 2, ánh xạ `page_number` cùng vị trí chứng cứ về từng tiêu chí.
- `src/Strategy.tsx` dùng dữ liệu giá, chi phí, phương án, tin và kết quả mô phỏng. `src/PriceChart.tsx` tải khi mở biểu đồ. Khi nối JSON thật, quy đổi các trường `*_vnd` sang triệu đồng ở lớp nhận dữ liệu.
- `src/tech1Data.ts` nối JSON bàn giao với màn Tổng quan, Spec X-Ray, Tối ưu giá và Bản tin. Mở **Spec X-Ray** để xem ba dòng cần rà lại hoặc bỏ lọc để xem đủ 45 tiêu chí.
- `src/main.tsx` quản lý lựa chọn liên màn hình, báo cáo và điều hướng. Các file đầu vào dự kiến được liệt kê trong [bảng bàn giao](../HANDOFF.md).

Mô phỏng phía trình duyệt lấy một mức giá cạnh tranh thấp nhất cho mỗi lượt từ phân phối giả định với seed cố định. Giả định xét giá thấp nhất và các hồ sơ đã qua kỹ thuật. Lãi kỳ vọng = tỷ lệ lượt thắng × (giá chào − giá vốn). Chi phí lập hồ sơ giả định bằng 0. Đầu ra mô phỏng hiệu chỉnh bằng e-GP và tích hợp VNPT AI thuộc bước bàn giao dữ liệu tiếp theo.


## Demo Copilot và nhập JSON

Bấm **Nhập JSON → Tải JSON mẫu** để lấy một gói hợp lệ. Sửa giá ở `pricing_tiers`, lưu file rồi kéo vào vùng nhập. Các giá trong `costs`, `pricing_tiers` và `project.budget` tính bằng triệu đồng. Riêng `market.competitive_price_vnd` tính bằng đồng. `project.deadline` dùng ngày giờ ISO có múi giờ. Schema nằm ở `src/tenderSchema.ts`. Khi nối backend, kiểm tra dữ liệu bằng `parseTender` rồi gọi `replace` trong `TenderProvider`. Mỗi lần nhập thành công sẽ đặt lại lựa chọn và quyết định của phiên.

Mở **Hỏi BidTrap AI** bằng nút nổi hoặc Ctrl/Cmd + K. Thử “Tối ưu giá để đạt 70% thắng” để chuyển sang mô phỏng và chọn phương án có lãi kỳ vọng cao nhất trong các mức đạt mục tiêu. Thử “Giải thích bẫy kỹ thuật này” để xem điều khoản, hoặc “Soạn mail báo cáo sếp” để mở bản nháp. Copilot chạy bằng quy tắc cục bộ và dùng số liệu của phiên hiện tại.
