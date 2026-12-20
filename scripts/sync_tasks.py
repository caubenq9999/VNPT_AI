#!/usr/bin/env python3
"""Multi-agent task board sync script for BidTrap Hunter (VNPT AI Hackathon 2026).

Usage:
  python scripts/sync_tasks.py render
  python scripts/sync_tasks.py set <TASK_OR_GATE_ID> <STATUS> [--note "..."]
  python scripts/sync_tasks.py list [--owner tech1|tech2|tech3|tech4|shared] [--status todo|in_progress|review|done]
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
TASKS_DIR = ROOT / "tasks"
TASKS_MD = ROOT / "TASKS.md"

OWNER_FILES = ["shared", "tech1", "tech2", "tech3", "tech4"]
VALID_TASK_STATUS = ("todo", "in_progress", "review", "done")
VALID_GATE_STATUS = ("pending", "passed")

STATUS_LABEL = {
    "todo": "⬜ Chưa làm",
    "in_progress": "🟡 Đang làm",
    "review": "🔵 Đang review",
    "done": "✅ Hoàn thành",
}
GATE_LABEL = {
    "pending": "🔴 Chưa đạt",
    "passed": "✅ Đạt",
}
MILESTONE_TITLE = {
    1: "Mốc 1 (21/12 – 22/12): Đăng ký, Dữ liệu thật & Dựng khung",
    2: "Mốc 2 (23/12 – 24/12): Chạy Prototype thật & Hoàn tất Proposal Tiếng Việt",
    3: "Mốc 3 (25/12 – 26/12): Song ngữ Anh–Việt, Slide/Video & Nộp sớm",
}


def now_vn_iso() -> str:
    tz = timezone(timedelta(hours=7))
    return datetime.now(tz).isoformat(timespec="seconds")


def progress_bar(done: int, total: int, width: int = 16) -> str:
    if total == 0:
        return "░" * width + " 0%"
    filled = round(width * done / total)
    pct = round(100 * done / total)
    return "█" * filled + "░" * (width - filled) + f" {pct}%"


def load_all() -> dict[str, dict]:
    data: dict[str, dict] = {}
    for owner in OWNER_FILES:
        path = TASKS_DIR / f"{owner}.json"
        if not path.exists():
            continue
        with path.open("r", encoding="utf-8") as f:
            data[owner] = json.load(f)
    return data


def save_owner(owner: str, payload: dict) -> None:
    path = TASKS_DIR / f"{owner}.json"
    with path.open("w", encoding="utf-8", newline="\n") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write("\n")


def esc(text: str) -> str:
    return (text or "").replace("|", "\\|").replace("\n", " ").strip()


def render_tasks_md() -> Path:
    data = load_all()
    all_tasks: list[dict] = []
    gates: list[dict] = []
    for owner in OWNER_FILES:
        payload = data.get(owner)
        if not payload:
            continue
        for t in payload.get("tasks", []):
            all_tasks.append({**t, "_owner": owner})
        for g in payload.get("gates", []):
            gates.append(g)

    total = len(all_tasks)
    done_total = sum(1 for t in all_tasks if t["status"] == "done")
    in_prog_total = sum(1 for t in all_tasks if t["status"] == "in_progress")
    review_total = sum(1 for t in all_tasks if t["status"] == "review")

    lines: list[str] = [
        "# 📋 Bảng Tiến Độ Multi-Agent — BidTrap Hunter (Vòng 1)",
        "",
        "> **AUTO-GENERATED** bởi `python scripts/sync_tasks.py render` từ `tasks/*.json`.  ",
        "> **KHÔNG sửa tay file này.** Để tự tick task, chạy:",
        "> ```bash",
        "> python scripts/sync_tasks.py set T1-01 done --note \"Đã tải 3 E-HSMT + 25 Datasheet\"",
        "> ```",
        "> *(Hạn chót nội bộ nộp bài Vòng 1: **16:00 ngày 26/12/2026** | Cập nhật lần cuối: `"
        + now_vn_iso()
        + "`)*",
        "",
        "---",
        "",
        "## 📊 Tổng quan Tiến độ",
        "",
        f"- **Toàn đội:** `{done_total}/{total}` hoàn thành — `{progress_bar(done_total, total)}` "
        f"*(Đang làm: **{in_prog_total}** · Review: **{review_total}**)*",
    ]

    for m in (1, 2, 3):
        mt = [t for t in all_tasks if t["milestone"] == m]
        md = sum(1 for t in mt if t["status"] == "done")
        lines.append(f"- **Mốc {m}:** `{md}/{len(mt)}` — `{progress_bar(md, len(mt), 12)}`")

    lines += [
        "",
        "### Tiến độ theo Thành viên",
        "",
        "| File | Vai trò | Thành viên | Hoàn thành | Tiến độ |",
        "|---|---|---|:---:|---|",
    ]
    for owner in ("tech1", "tech2", "tech3", "tech4", "shared"):
        payload = data.get(owner)
        if not payload:
            continue
        ot = payload.get("tasks", [])
        od = sum(1 for t in ot if t["status"] == "done")
        lines.append(
            f"| [`tasks/{owner}.json`](./tasks/{owner}.json) | {esc(payload['role'])} | "
            f"**{esc(payload['assignee'])}** | `{od}/{len(ot)}` | `{progress_bar(od, len(ot), 10)}` |"
        )

    for m in (1, 2, 3):
        lines += [
            "",
            f"---",
            "",
            f"## {MILESTONE_TITLE[m]}",
            "",
            "| Done | ID | Người làm | Đầu việc | Output bàn giao | Điểm | Deadline | Trạng thái | Ghi chú |",
            "|:---:|:---:|---|---|---|---|---|---|---|",
        ]
        for t in [x for x in all_tasks if x["milestone"] == m]:
            chk = "x" if t["status"] == "done" else " "
            note = esc(t.get("note", "")) or "—"
            lines.append(
                f"| [{chk}] | **`{t['id']}`** | {esc(t['assignee'])} | {esc(t['title'])} | "
                f"{esc(t['output'])} | {esc(t['rubric'])} | `{esc(t['deadline'])}` | "
                f"{STATUS_LABEL.get(t['status'], t['status'])} | {note} |"
            )

    lines += [
        "",
        "---",
        "",
        "## 🚪 Checklist Chốt Cửa (Gates)",
        "",
        "| Gate | Thời hạn | Tiêu chí đạt | Trạng thái | Ghi chú |",
        "|:---:|---|---|---|---|",
    ]
    for g in gates:
        note = esc(g.get("note", "")) or "—"
        lines.append(
            f"| **`{g['id']}`** | `{esc(g['deadline'])}` | {esc(g['criteria'])} | "
            f"{GATE_LABEL.get(g['status'], g['status'])} | {note} |"
        )

    lines += [
        "",
        "---",
        "",
        "## 🔗 Liên kết Nhanh",
        "",
        "- [AGENTS.md](./AGENTS.md) — Luật phối hợp & sở hữu thư mục cho AI Agent",
        "- [HANDOFF.md](./HANDOFF.md) — Bảng tin bàn giao schema/API/asset giữa 4 thành viên",
        "- [summary.md](./summary.md) — Tổng hợp toàn bộ dự án & pháp lý 2025",
        "- [Google Sheet (Kế hoạch Vòng 1)](https://docs.google.com/spreadsheets/d/1UL6jZfTZ1o2fv_BUlS3iwNTghcNHUGVdPiiyp4bvikE/edit)",
        "",
    ]

    TASKS_MD.write_text("\n".join(lines), encoding="utf-8", newline="\n")
    return TASKS_MD


def cmd_set(target_id: str, new_status: str, note: str | None) -> int:
    data = load_all()
    tid = target_id.strip().upper()

    for owner, payload in data.items():
        for t in payload.get("tasks", []):
            if t["id"].upper() == tid:
                if new_status not in VALID_TASK_STATUS:
                    print(
                        f"Lỗi: status '{new_status}' không hợp lệ cho task {tid}. "
                        f"Chọn một trong: {', '.join(VALID_TASK_STATUS)}",
                        file=sys.stderr,
                    )
                    return 2
                t["status"] = new_status
                if note is not None:
                    t["note"] = note
                t["updated_at"] = now_vn_iso()
                save_owner(owner, payload)
                out = render_tasks_md()
                print(f"OK: {tid} ({owner}.json) -> {new_status} | Updated {out.name}")
                return 0

        for g in payload.get("gates", []):
            if g["id"].upper() == tid:
                if new_status not in VALID_GATE_STATUS:
                    print(
                        f"Lỗi: status '{new_status}' không hợp lệ cho gate {tid}. "
                        f"Chọn một trong: {', '.join(VALID_GATE_STATUS)}",
                        file=sys.stderr,
                    )
                    return 2
                g["status"] = new_status
                if note is not None:
                    g["note"] = note
                save_owner(owner, payload)
                out = render_tasks_md()
                print(f"OK: {tid} ({owner}.json) -> {new_status} | Updated {out.name}")
                return 0

    print(f"Lỗi: Không tìm thấy task hoặc gate có ID '{target_id}'.", file=sys.stderr)
    return 1


def cmd_list(owner_filter: str | None, status_filter: str | None) -> int:
    data = load_all()
    owners = [owner_filter] if owner_filter else OWNER_FILES
    count = 0
    for owner in owners:
        payload = data.get(owner)
        if not payload:
            continue
        for t in payload.get("tasks", []):
            if status_filter and t["status"] != status_filter:
                continue
            print(
                f"[{t['id']}] M{t['milestone']} | {t['status']:11s} | {t['assignee']} | "
                f"{t['deadline']} | {t['title']}"
            )
            count += 1
    if count == 0:
        print("Không có task nào khớp bộ lọc.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="BidTrap Hunter multi-agent task sync tool")
    sub = parser.add_subparsers(dest="command")

    sub.add_parser("render", help="Render TASKS.md from tasks/*.json")

    p_set = sub.add_parser("set", help="Update a task or gate status and re-render TASKS.md")
    p_set.add_argument("id", help="Task ID (e.g. T1-01, S-01) or Gate ID (e.g. GATE-1)")
    p_set.add_argument("status", help="Task: todo|in_progress|review|done | Gate: pending|passed")
    p_set.add_argument("--note", default=None, help="Optional completion note or result link")

    p_list = sub.add_parser("list", help="List tasks in terminal")
    p_list.add_argument("--owner", choices=OWNER_FILES, default=None)
    p_list.add_argument("--status", choices=VALID_TASK_STATUS, default=None)

    args = parser.parse_args()
    if args.command in (None, "render"):
        out = render_tasks_md()
        print(f"OK: Rendered {out}")
        return 0
    if args.command == "set":
        return cmd_set(args.id, args.status, args.note)
    if args.command == "list":
        return cmd_list(args.owner, args.status)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
