# AGENTS.md — Hướng dẫn Phối hợp Multi-Agent (BidTrap Hunter)

Tài liệu này là **Single Source of Truth** cho mọi AI Coding Agent (**Antigravity, Cursor, Claude Code, Codex...**) khi làm việc trong repo `caubenq9999/VNPT_AI` cho dự án **BidTrap Hunter** (*VNPT AI Hackathon 2026 — Track 1 – The Dreamer — Đề 06: AI Đấu thầu*).

---

## 1. Quy trình Bắt buộc Khi Bắt đầu Phiên làm việc

Trước khi viết bất kỳ dòng code hoặc tài liệu nào, agent **PHẢI** làm đủ 3 bước:

1. Kéo bản mới nhất từ GitHub:
   ```bash
   git pull --rebase origin main
   ```
2. Đọc nhanh **3 file trạng thái**:
   - `TASKS.md` (hoặc chạy `python scripts/sync_tasks.py list --owner <tech1|tech2|tech3|tech4>`)
   - `HANDOFF.md` (kiểm tra contract JSON / API / ảnh / outline đã sẵn sàng chưa)
   - `summary.md` (khi cần đối chiếu bối cảnh pháp lý, số liệu 2025 hoặc kiến trúc tổng thể)
3. Khi bắt đầu làm 1 task, đổi trạng thái sang `in_progress`:
   ```bash
   python scripts/sync_tasks.py set <TASK_ID> in_progress --note "Đang triển khai"
   ```

---

## 2. Phân quyền Thư mục (CHỐNG MERGE CONFLICT 100%)

Mỗi thành viên / agent **chỉ được sửa file trong vùng mình sở hữu** (trừ khi user yêu cầu rõ hoặc cả team đã thống nhất trong `HANDOFF.md`):

| Vai | Thành viên | Thư mục / File sở hữu | File task riêng |
|---|---|---|---|
| **Tech #1** | **Nguyễn Gia Huy** | `data/`, `ai_pipeline/`, `docs/proposal/sec4_ai.md`, `docs/proposal/sec6_risk.md` | `tasks/tech1.json` |
| **Tech #2** | **Khúc Thế Hồng Phong** | `backend/`, `docs/architecture/`, `docs/proposal/sec5_arch.md` | `tasks/tech2.json` |
| **Tech #3** | **Nguyễn Xuân Hoàng** | `frontend/`, `slides/` | `tasks/tech3.json` |
| **Tech #4** | **Nguyễn Xuân Huy** | `docs/proposal/sec1_problem.md`, `docs/proposal/sec2_value.md`, `docs/proposal/sec3_innovation.md`, `docs/proposal/FINAL_VI.md`, `docs/proposal/FINAL_EN.md` | `tasks/tech4.json` |
| **Shared** | Cả team | `HANDOFF.md` *(chỉ append cập nhật mục của mình)*, `TASKS.md` *(tự sinh)* | `tasks/shared.json` |

> **Tuyệt đối KHÔNG sửa tay `TASKS.md`!** Mọi thay đổi tiến độ phải đi qua `scripts/sync_tasks.py` để đồng bộ với `tasks/*.json`.

---

## 3. Quy trình Khi Hoàn thành Task (Tự Tick & Bàn giao)

Chạy tuần tự:

1. **Tự tick task** bằng 1 lệnh (script sẽ cập nhật JSON + tự render lại `TASKS.md`):
   ```bash
   python scripts/sync_tasks.py set <TASK_ID> done --note "Tóm tắt kết quả / đường dẫn file"
   ```
   *(Các trạng thái hợp lệ cho task: `todo`, `in_progress`, `review`, `done`. Cho gate: `pending`, `passed`.)*
2. **Ghi bàn giao vào `HANDOFF.md`** nếu task tạo ra schema, API endpoint, file dữ liệu, ảnh UI, hoặc outline mà thành viên khác cần dùng.
3. **Commit đúng phạm vi & push:**
   ```bash
   git add <thư_mục_của_bạn> tasks/<owner>.json TASKS.md HANDOFF.md
   git commit -m "feat(<owner>): <mô tả ngắn> (<TASK_ID>)"
   git pull --rebase origin main
   git push origin main
   ```
   - Quy ước commit prefix: `feat(tech1|tech2|tech3|tech4): ...`, `docs(tech4): ...`, `tasks(tech1): mark T1-01 done`.
   - **Tự động render `TASKS.md` trên GitHub:** Workflow [`.github/workflows/sync-tasks.yml`](./.github/workflows/sync-tasks.yml) tự chạy `python scripts/sync_tasks.py render` mỗi khi push thay đổi ở `tasks/*.json` (nên nếu conflict ở `TASKS.md` chỉ cần lấy bản bất kỳ, hoặc để workflow tự cập nhật).
   - **Auto-sync nền (tuỳ chọn, khuyên bật trên mỗi máy):** Mở 1 terminal chạy:
     ```bash
     python scripts/auto_sync.py --interval 180
     ```
     Script tự `fetch` + `pull --rebase --autostash` (tự gỡ conflict nếu chỉ riêng `TASKS.md`, còn file code conflict thì abort an toàn) và tự `push` các commit đã chốt (**không** bao giờ auto-commit code đang viết dở). Dùng `--once` để chạy 1 vòng, `--no-push` nếu chỉ muốn tự pull.

---

## 4. Nguyên tắc Bảo mật, Kỹ thuật & Pháp lý Bắt buộc

1. **KHÔNG commit bí mật:** Tuyệt đối không đưa `.env`, API key VNPT AI, token, thông tin CCCD/cá nhân thật lên GitHub.
2. **Tuân thủ Điều 16 Luật Đấu thầu:** KHÔNG thiết kế tính năng "AI tự bịa / tự viết thẳng E-HSDT". Mọi đề xuất sửa lỗi hoặc thay thế mã thiết bị phải đối chiếu từ **Catalog thật** và yêu cầu người dùng duyệt (*Human-in-the-loop*).
3. **Giữ `page_number` xuyên suốt pipeline:** Mọi chunk OCR từ `SmartReader` / RAG từ `SmartBot` phải mang theo số trang gốc để trích dẫn kiểm chứng (*target ≥ 95% Page-Citation Grounding Accuracy*).
4. **Hybrid Neuro-Symbolic:** Dùng LLM để trích xuất JSON có cấu trúc; dùng **Rule Engine Python tất định** để kiểm tra hiệu lực bảo lãnh, toán học thông số (`>=`, `<=`), lệch Webform–PDF (*target 100% Exact-Match*).
5. **Bám chuẩn pháp lý mới nhất:** Luật Đấu thầu `22/2023/QH15` (sửa đổi bởi Luật `90/2025/QH15`), **Nghị định `214/2025/NĐ-CP`**, **Thông tư `79/2025/TT-BTC`** (Mẫu 4A cho demo CNTT), **Nghị định `13/2023/NĐ-CP`**.
6. **Chính xác với Monte Carlo Simulator:** Nêu rõ đầu vào mô phỏng dựa trên phân phối dữ liệu công khai trên e-GP (vd tỷ lệ tiết kiệm TB 2025: `7,29%`, số nhà thầu TB `2,78`), không bịa dữ liệu mật của đối thủ.
