#!/usr/bin/env python3
"""Safe background git pull/push loop for BidTrap Hunter multi-agent workflow.

What it does every cycle:
  1. git fetch origin <branch>
  2. If behind: git pull --rebase --autostash origin <branch>
     - Auto-resolves conflicts ONLY when the sole conflicted file is TASKS.md
       by re-running scripts/sync_tasks.py render.
     - Otherwise aborts the rebase cleanly and warns the user (never destroys WIP code).
  3. If ahead (committed work ready to share) and --no-push is not set:
     git push origin <branch>

Note: This script intentionally does NOT auto-commit uncommitted changes.

Usage:
  python scripts/auto_sync.py --interval 180
  python scripts/auto_sync.py --once
  python scripts/auto_sync.py --interval 120 --no-push
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
SYNC_SCRIPT = ROOT / "scripts" / "sync_tasks.py"
MAX_REBASE_STEPS = 5


def ts() -> str:
    tz = timezone(timedelta(hours=7))
    return datetime.now(tz).strftime("%H:%M:%S")


def log(msg: str) -> None:
    print(f"[{ts()}] {msg}", flush=True)


def run_git(*args: str, env: dict[str, str] | None = None) -> subprocess.CompletedProcess[str]:
    merged_env = os.environ.copy()
    if env:
        merged_env.update(env)
    return subprocess.run(
        ["git", *args],
        cwd=ROOT,
        text=True,
        encoding="utf-8",
        errors="replace",
        capture_output=True,
        env=merged_env,
    )


def ahead_behind(branch: str) -> tuple[int, int] | None:
    res = run_git("rev-list", "--left-right", "--count", f"HEAD...origin/{branch}")
    if res.returncode != 0:
        log(f"WARN: Không kiểm tra được ahead/behind: {res.stderr.strip()}")
        return None
    parts = res.stdout.strip().split()
    if len(parts) != 2:
        return None
    return int(parts[0]), int(parts[1])


def conflicted_files() -> list[str]:
    res = run_git("diff", "--name-only", "--diff-filter=U")
    if res.returncode != 0:
        return []
    return [line.strip() for line in res.stdout.splitlines() if line.strip()]


def try_auto_resolve_tasks_md() -> bool:
    for step in range(1, MAX_REBASE_STEPS + 1):
        files = conflicted_files()
        if not files:
            return True
        if files != ["TASKS.md"]:
            log(f"WARN: Conflict ngoài TASKS.md ({', '.join(files)}) -> abort rebase để giữ code an toàn.")
            run_git("rebase", "--abort")
            return False

        log(f"Auto-resolve conflict ở TASKS.md (bước {step}/{MAX_REBASE_STEPS})...")
        render = subprocess.run(
            [sys.executable, str(SYNC_SCRIPT), "render"],
            cwd=ROOT,
            text=True,
            encoding="utf-8",
            errors="replace",
            capture_output=True,
        )
        if render.returncode != 0:
            log(f"ERROR: Chạy sync_tasks.py render thất bại: {render.stderr.strip()}")
            run_git("rebase", "--abort")
            return False

        add_res = run_git("add", "TASKS.md")
        if add_res.returncode != 0:
            log(f"ERROR: git add TASKS.md thất bại: {add_res.stderr.strip()}")
            run_git("rebase", "--abort")
            return False

        cont = run_git("rebase", "--continue", env={"GIT_EDITOR": "true"})
        if cont.returncode == 0:
            log("OK: Đã tự gỡ conflict TASKS.md và hoàn tất rebase.")
            return True
        if not conflicted_files():
            log(f"WARN: rebase --continue lỗi: {cont.stderr.strip()} -> abort rebase.")
            run_git("rebase", "--abort")
            return False

    log(f"WARN: Vượt quá {MAX_REBASE_STEPS} bước rebase -> abort rebase để kiểm tra tay.")
    run_git("rebase", "--abort")
    return False


def sync_once(branch: str, no_push: bool) -> int:
    fetch = run_git("fetch", "origin", branch)
    if fetch.returncode != 0:
        log(f"ERROR: git fetch thất bại: {fetch.stderr.strip()}")
        return 1

    counts = ahead_behind(branch)
    if counts is None:
        return 1
    ahead, behind = counts

    pulled = False
    pushed = False

    if behind > 0:
        log(f"Phát hiện {behind} commit mới trên origin/{branch} -> pull --rebase --autostash...")
        pull = run_git("pull", "--rebase", "--autostash", "origin", branch)
        if pull.returncode != 0:
            files = conflicted_files()
            if files == ["TASKS.md"]:
                if not try_auto_resolve_tasks_md():
                    return 1
            else:
                if files:
                    log(f"WARN: Conflict ở {', '.join(files)} -> abort rebase để giữ code an toàn.")
                    run_git("rebase", "--abort")
                else:
                    log(f"ERROR: git pull thất bại: {pull.stderr.strip()}")
                return 1
        pulled = True
        log(f"OK: Pulled {behind} commit(s) từ origin/{branch}.")

    counts_after = ahead_behind(branch)
    if counts_after is not None:
        ahead, _ = counts_after

    if ahead > 0 and not no_push:
        log(f"Có {ahead} commit local chưa đẩy -> push lên origin/{branch}...")
        push = run_git("push", "origin", branch)
        if push.returncode != 0:
            log(f"ERROR: git push thất bại: {push.stderr.strip()}")
            return 1
        pushed = True
        log(f"OK: Pushed {ahead} commit(s) lên origin/{branch}.")

    if not pulled and not pushed:
        if ahead > 0 and no_push:
            log(f"Up-to-date với origin/{branch} (đang có {ahead} commit local, --no-push bật).")
        else:
            log(f"Up-to-date với origin/{branch}.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="BidTrap Hunter background git auto-sync loop")
    parser.add_argument("--interval", type=int, default=180, help="Seconds between sync cycles (default: 180)")
    parser.add_argument("--branch", default="main", help="Branch to sync (default: main)")
    parser.add_argument("--once", action="store_true", help="Run a single sync cycle and exit")
    parser.add_argument("--no-push", action="store_true", help="Only pull; do not push local commits")
    args = parser.parse_args()

    if args.interval < 15 and not args.once:
        print("Lỗi: --interval tối thiểu 15 giây để tránh spam GitHub.", file=sys.stderr)
        return 2

    if args.once:
        return sync_once(args.branch, args.no_push)

    log(f"Bắt đầu auto-sync nhánh '{args.branch}' mỗi {args.interval}s (Ctrl+C để dừng)...")
    try:
        while True:
            sync_once(args.branch, args.no_push)
            time.sleep(args.interval)
    except KeyboardInterrupt:
        log("Đã dừng auto-sync.")
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
