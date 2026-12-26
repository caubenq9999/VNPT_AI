# BidTrap Hunter · Frontend (Online MVP)

Dùng Node.js 22.12+ hoặc 24 LTS. Mở terminal tại thư mục repo `VNPT_AI` rồi chạy:

```sh
npm --prefix frontend ci
npm --prefix frontend run dev
```

Bản production tĩnh (`frontend/dist/`):

```sh
npm --prefix frontend run build
npm --prefix frontend run preview
```

## Triển khai trực tuyến (Online Deploy)

Ứng dụng chạy hoàn toàn độc lập ở phía trình duyệt (không bắt buộc bật FastAPI local) với cấu hình sẵn sàng cho HTTPS (`base: './'`, `vercel.json`, chỉ thăm dò `127.0.0.1:8000` khi chạy local hoặc khi đặt `VITE_API_BASE`).

- **Vercel (khuyên dùng):** Import repo → **Root Directory**: `frontend` → **Build Command**: `npm run build` → **Output Directory**: `dist`. Hoặc chạy CLI `npx vercel --prod` trong thư mục `frontend/`.
- **Cloudflare Pages / Netlify:** **Root Directory**: `frontend`, **Build Command**: `npm run build`, **Output Directory**: `dist`.
- **GitHub Pages:** Đẩy thư mục `frontend/dist/` (đã dùng `base: './'` để hỗ trợ subpath).
- **Nối backend FastAPI (tùy chọn):** Đặt biến môi trường `VITE_API_BASE=https://<ten-mien-backend>/api/v1` khi build để tự động nạp dữ liệu live từ `/api/v1/*`.

## Tính năng nổi bật (Đề 06 AWS | GAPV)

0. **Khởi đầu từ màn hình trống & Tiến trình 4 bước đo thời gian thực (`src/StartWorkspace.tsx`)**:
   - Lần đầu mở web (hoặc sau khi bấm **Phiên mới / Đặt lại → Quay về màn hình trống**), giao diện vào thẳng màn hình nạp hồ sơ trống: kéo thả `.pdf` / `.json`, chọn 1 chạm 3 E-HSMT thật, hoặc chạy bộ mẫu `BT-2026-018`.
   - Mọi lượt nạp/quét đều hiển thị **4 bước pipeline thời gian thực** (đọc PDF.js, tiến độ từng trang `Smart Page Router`, `Rule Engine`, đối chiếu benchmark e-GP) kèm đồng hồ đếm thời gian thực (`00:01.4s`) và nút **Hủy**.
   - Thời gian xử lý thực tế được hiển thị lại trên banner kết quả ở màn **Kiểm tra hồ sơ**.

1. **Quét trực tiếp file PDF E-HSMT trên trình duyệt (`src/pdfScanner.ts`)**:
   - Kéo thả bất kỳ file `.pdf` nào (≤ 15 MB) hoặc bấm 1 chạm quét 3 E-HSMT thật từ `muasamcong.mof.gov.vn` (`IB2600552382`, `IB2600615415`, `IB2600630190`).
   - **Smart Page Router** dùng `pdfjs-dist` (worker đóng gói nội bộ, không phụ thuộc CDN) phân loại `text_native` vs `scan_needs_ocr`, giữ nguyên số trang gốc `page_number` 1-indexed.
   - Mọi tiêu chí tách ra đều gắn trạng thái **Cần kiểm tra** (không tự kết luận Đạt khi thiếu E-HSDT) và mở thẳng trang `#page=N` của chính file PDF đã tải lên trong trình xem 2 cột kiểu Overleaf.
   - Xử lý 100% cục bộ trên trình duyệt — không gửi tài liệu mật lên máy chủ ngoài.
2. **Nhật ký phê duyệt Human-in-the-loop (Điều 16 Luật Đấu thầu)**:
   - Xác nhận Go/No-Go lưu tên người duyệt, ghi chú và dấu thời gian GMT+7.
   - Tự hủy quyết định cũ mỗi khi thay đổi trạng thái hồ sơ, báo giá/TCO, phương án giá hoặc tham số Monte Carlo.
   - Lưu phiên mẫu vào `localStorage` (`bidtrap_session_v1`) và xuất kèm toàn bộ **Audit Trail** trong file CSV.
3. **Minh bạch AI & Giấy phép**:
   - Nút **Minh bạch AI & Giấy phép** ở thanh bên trình bày rõ 4 ràng buộc GAPV, xử lý điểm không chắc chắn (`missing_draft`, `scan_needs_ocr`, `camera_cctv` không mô phỏng, dự phòng `7,29%`, chênh bảng Cisco `5 W` dùng mức bảo thủ `370 W`), phân tách dữ liệu thật vs minh họa và danh sách giấy phép mã nguồn mở.
4. **Hộp thư 3 mẫu & Trình xem trích dẫn 2 cột**:
   - `CiteViewer` hỗ trợ nhảy trực tiếp trang PDF cục bộ của 3 gói e-GP thật, Catalogue Cisco (`tr.9` / `tr.15`) và PDF người dùng tải lên.
   - `Daily Email Preview` hiển thị `backend/samples/daily_email_preview.html` trong iframe `sandbox="allow-scripts"`.

## Giấy phép mã nguồn mở

| Thư viện | Giấy phép | Vai trò |
| --- | --- | --- |
| React 19 | MIT | Giao diện thành phần |
| Vite 8 | MIT | Build & đóng gói worker tĩnh |
| TypeScript | Apache-2.0 | Kiểm kiểu tĩnh |
| Tailwind CSS 4 | MIT | Tiện ích CSS |
| Recharts 3 | MIT | Biểu đồ giá & xác suất |
| Framer Motion | MIT | Chuyển động hỗ trợ `prefers-reduced-motion` |
| Lucide React | ISC | Bộ biểu tượng UI |
| Zod 4 | MIT | Kiểm tra schema JSON & kết quả quét PDF |
| PDF.js (`pdfjs-dist`) | Apache-2.0 | Trích xuất text & Smart Page Router trên trình duyệt |

## Chuyển động & Demo Copilot

- Nút cạnh chuông thông báo bật/tắt chuyển động WebGL 2. Nếu hệ điều hành bật giảm chuyển động, ứng dụng khởi động tĩnh.
- Mở **Hỏi BidTrap AI** (`Ctrl/Cmd + K`) để chạy các lệnh nhanh: *"Tối ưu giá để đạt 70% thắng"*, *"Giải thích bẫy kỹ thuật này"*, *"Soạn mail báo cáo sếp"*.
- Nhấn **Xuất báo cáo** để tải CSV chứa bảng đối chiếu, 3 phương án giá, tham số Monte Carlo, quyết định Go/No-Go và toàn bộ nhật ký phê duyệt.
