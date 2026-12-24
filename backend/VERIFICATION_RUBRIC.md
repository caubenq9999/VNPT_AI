# Biên bản kiểm thử Tech #2

Chạy cục bộ trên Windows với CPython 3.13.11, FastAPI 0.168.4 và Chrome Headless 159.0.8154.113. Mốc dữ liệu `2026-12-24T12:00:00+07:00`. Hai lượt `python backend/run_all.py` và một lượt `python backend/test_backend.py` trả mã 0. **17/17 bài kiểm thử đạt** trên đầu vào đã nêu. Các trường hợp con được gộp theo phương thức unittest.

| Nhóm | Bài đã chạy | Bằng chứng và giới hạn |
|---|---|---|
| Quy tắc (8) | `test_amounts, test_ambiguous, test_units, test_unknown, test_dates, test_cross_document, test_corpus_mutation, test_go_and_sources` | Đọc số tiền theo nhóm, chặn ngữ pháp mơ hồ, số không hữu hạn, đơn vị lạ và ngày sai. 1 TB = 1.000 GB, 1 TiB = 1.024 GiB. Kiểm tra GMT+7, OEM, tên đơn vị và 4 mục chặn. |
| Giá và mô phỏng (5) | `test_boq, test_frontier, test_samples, test_rivals, test_scenarios` | Cộng lại 925/880/45 triệu, thử BoQ rỗng, thiếu ứng viên, tham chiếu cấu hình bị loại, hòa giá, mẫu rỗng, đổi đối thủ, kiểm hai đường giá và hai chế độ. |
| Bàn giao (4) | `test_email, test_http, test_published_bytes, test_rollback` | Kiểm nội dung ba thư, hạn động, TestClient 9 lượt HTTP 200 và 10 lượt HTTP 422, đối chiếu từng byte, giả lập lỗi ghi tệp thứ ba và kiểm tra khôi phục. |

## Đối chiếu kết quả

- 12 tiêu chí BT-2026-018 có 8 đạt, 2 lỗi, 2 cần rà. 279 dòng E-HSMT có số trang, 43 dòng có điều kiện được hỗ trợ nhưng thiếu bản nháp, 236 dòng cần kiểm tra tay. Khi xóa điều kiện số ở dòng 8 cổng trang 9 của IB2600552382, số dòng sẵn sàng giảm từ 43 xuống 42, 12 tiêu chí minh họa giữ nguyên.
- Hai bản Cisco có cặp 375/370 W tại trang 9/15 và 20/36. Phép thử lấy 370 W so với 250 W. Chờ xác nhận hãng. Các báo giá giả định dùng bốn khoản chi phí cùng chiều chọn nhà cung cấp trên ba dòng gắn cờ đạt kỹ thuật. Ràng buộc liên dòng thuộc Vòng 2.
- Hai cấu hình trên biên Pareto, hai bị trội, một bị loại. Ba giá mẫu 910/930/965 triệu. Vốn 880/880/892 triệu. Với seed 174, 10.000 lượt, tỷ lệ thắng mô phỏng lần lượt 96,07%, 77,85%, 15,21%. Ở giá 930 triệu, đổi 5 thành 6 đối thủ cho 83,40% và 83,92%. Camera không có kết quả mô phỏng. Độ phủ 15/16 chỉ là thống kê nội mẫu.
- Hai lượt độc lập trùng từng byte ở cả bốn JSON và HTML. Ảnh nằm ngoài phép so này. Chrome đã mở lần lượt thư 2, 3, 1. Ảnh thư 2640 × 1726, ba sơ đồ 2880 × 1640. Không phát hiện chữ SVG đè nhau khi so hộp bao và xem ảnh.
- TestClient báo cảnh báo ngừng hỗ trợ dần `httpx` trong Starlette. Bộ test hiện chạy được. Cần kiểm tra lại khi đổi thư viện HTTP.

## Chưa kiểm chứng

Chưa đo độ chính xác trên hồ sơ độc lập, chất lượng scan dấu đỏ, hiệu quả dự báo ngoài mẫu, năng suất người dùng hay thời gian P50/P95 toàn luồng. Chưa chạy React với backend mới, dịch vụ VNPT có khóa, gửi email thật, xác thực, phân tách doanh nghiệp hoặc triển khai Cloud. Không suy rộng kết quả kiểm thử thành cam kết pháp lý hay tỷ lệ trúng thầu.
