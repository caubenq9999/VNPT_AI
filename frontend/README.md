# BidTrap Hunter · T3-01

Khung React, TypeScript và Vite cho đội dự thầu thiết bị CNTT. Chạy từ thư mục gốc của repo bằng Node.js 22.12+ hoặc 24 LTS và npm.

```sh
cd frontend
npm ci
npm run dev
```

Mở địa chỉ Vite in ra, mặc định là http://localhost:5173. Chạy `npm run build` để kiểm tra TypeScript và tạo bản production trong `dist/`. Chạy `npm run preview` để xem bản đã build.

## Thử bốn màn hình

| Đường dẫn | Thao tác | Kết quả cần thấy |
| --- | --- | --- |
| `/#audit` | Chọn KT-01, mở trang catalogue rồi xác nhận xử lý. Mở tab Spec X-Ray. | Switch 195 W thiếu 55 W. Người duyệt có thể xác nhận mẫu 375 W và hoàn tác. X-Ray cho thấy số mẫu còn lại sau từng điều kiện và cho tải câu hỏi làm rõ. |
| `/#cost` | Đổi báo giá A/B và chọn Cân bằng. | Giá vốn 925 hoặc 880 triệu. Chào 930 triệu thì lãi nếu thắng lần lượt là 5 hoặc 50 triệu. Mốc tham chiếu phân khúc là 940 triệu. |
| `/#simulation` | Chọn 1.000, 5.000 hoặc 10.000 lượt. Kéo mức giảm giá giả định. | Đồ thị cập nhật tỷ lệ thắng và lãi kỳ vọng trên cùng tập kịch bản. Cột biểu diễn lãi, đường biểu diễn tỷ lệ thắng. |
| `/#digest` | Đọc tin sửa đổi, xem trước email, thử No-Go hoặc quay lại xử lý bốn tiêu chí rồi chọn Go. | Quyết định cập nhật trong báo cáo CSV. Đổi giá, giả định mô phỏng hoặc trạng thái hồ sơ sẽ mở lại bước duyệt. |

Nút **Xuất báo cáo** tạo CSV ở trình duyệt. Hộp thoại duyệt chỉ cập nhật phiên thử. Tải lại trang để quay về mẫu ban đầu. Tin và email đều là bản xem trước cục bộ.

## Dữ liệu và bàn giao T3-02

T3-01 dùng dữ liệu minh họa trong `src/data.ts`, bao gồm trang trích dẫn mẫu. Thông số của hai switch lấy ở [trang 20 tài liệu Cisco](https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-1300-series-switches/nb-06-cat1300-ser-data-sheet-cte-en.pdf#page=20). Số gói, giá, số lượt và kết quả mô phỏng đều dùng để thử giao diện. Bản này chạy độc lập với backend, tài khoản và khóa API.

- `src/Audit.tsx` hiển thị tiêu chí, trích dẫn và X-Ray. Khi nhận kết quả từ Tech 1 và Tech 2, ánh xạ `page_number` cùng vị trí chứng cứ về từng tiêu chí.
- `src/Strategy.tsx` dùng dữ liệu giá, chi phí, phương án, tin và kết quả mô phỏng. `src/PriceChart.tsx` tải khi mở biểu đồ. Khi nối JSON thật, quy đổi các trường `*_vnd` sang triệu đồng ở lớp nhận dữ liệu.
- `src/main.tsx` quản lý lựa chọn liên màn hình, báo cáo và điều hướng. Các file đầu vào dự kiến được liệt kê trong [bảng bàn giao](../HANDOFF.md).

Mô phỏng phía trình duyệt lấy một mức giá cạnh tranh thấp nhất cho mỗi lượt từ phân phối giả định với seed cố định. Giả định xét giá thấp nhất và các hồ sơ đã qua kỹ thuật. Lãi kỳ vọng = tỷ lệ lượt thắng × (giá chào − giá vốn). Chi phí lập hồ sơ giả định bằng 0. Đầu ra mô phỏng hiệu chỉnh bằng e-GP và tích hợp VNPT AI thuộc bước bàn giao dữ liệu tiếp theo.
