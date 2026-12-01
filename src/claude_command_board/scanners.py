"""Local scanners for Claude Code metadata, Git repositories, and optional WeChat signals."""

from __future__ import annotations

import contextlib
import json
import re
import sqlite3
import subprocess
import time
from datetime import datetime
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

TZ = ZoneInfo("Asia/Shanghai")
NOISE_EXACT = {
    "继续", "好的", "收到", "好", "嗯", "?", "？", "ok", "yes", "no",
    "你是什么模型", "你是哪个模型", "你是谁", "你是会", "恢复服务", "回复服务",
}
NOISE_PREFIXES = (
    "你是什么模型", "你是哪个模型", "只回答", "reply with",
    "[request interrupted", "我是 gemini", "我是 claude", "我是 chatgpt",
    "this session is being continued from a previous conversation",
    "another language model started to solve this problem",
)
IGNORED_PATH_PARTS = (
    "AionUi/aionui/conversations",
    "/.cloudcli/",
)
IGNORED_DIR_PREFIXES = (
    "claude-temp-",
    "aionrs-temp-",
)


def _fmt_ts(ts: float | int | None) -> str:
    if not ts:
        return ""
    return datetime.fromtimestamp(float(ts), TZ).strftime("%Y-%m-%d %H:%M")


def _clean_text(text: str) -> str:
    text = re.sub(r"```[\s\S]*?```", " ", text)
    text = re.sub(r"!\[[^\]]*\]\([^)]+\)", " ", text)
    text = re.sub(r"\*\*|\*|`|#+", "", text)
    # Redact inline tokens / bearer secrets that occasionally appear in chat logs
    text = re.sub(r"\b(token|api[_-]?key|secret|password)\s*[:=]?\s*[A-Za-z0-9_\-]{12,}\b", r"\1 [已脱敏]", text, flags=re.IGNORECASE)
    text = re.sub(r"\bsk-[A-Za-z0-9_\-]{12,}\b", "[已脱敏密钥]", text)
    text = re.sub(r"(密码|密钥|秘钥|口令)\s*[:：=]\s*[^\s，,。；;）)]{4,}", r"\1：[已脱敏]", text)
    return " ".join(text.split()).strip()


def _is_noise_message(text: str) -> bool:
    s = text.strip()
    if len(s) < 4:
        return True
    if s.startswith("<") or s.startswith("/"):
        return True
    low = s.lower()
    if low in NOISE_EXACT or low.startswith(NOISE_PREFIXES):
        return True
    return False


def _extract_text_content(content: Any) -> str:
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts = []
        for block in content:
            if isinstance(block, dict) and block.get("type") == "text":
                t = block.get("text")
                if isinstance(t, str) and t.strip():
                    parts.append(t)
        return "\n".join(parts)
    return ""


def _inspect_session_digest(jsonl_path: Path) -> dict[str, Any]:
    """Read a Claude session JSONL to extract cwd, conversation timeline, touched files, conclusions, and tasks."""
    cwd = ""
    branch = ""
    user_asks: list[str] = []
    qa_exchanges: list[dict[str, str]] = []
    pending_ask = ""
    last_reply = ""
    latest_todowrite: list[dict[str, Any]] | None = None
    task_ops: dict[str, dict[str, str]] = {}
    task_seq = 0
    touched_files: list[str] = []
    tool_counts: dict[str, int] = {}

    try:
        with jsonl_path.open("r", encoding="utf-8", errors="ignore") as fh:
            for line in fh:
                line = line.strip()
                if not line or not line.startswith("{"):
                    continue
                try:
                    obj = json.loads(line)
                except json.JSONDecodeError:
                    continue
                if not cwd and isinstance(obj.get("cwd"), str) and obj["cwd"]:
                    cwd = obj["cwd"]
                if not branch and isinstance(obj.get("gitBranch"), str) and obj["gitBranch"]:
                    branch = obj["gitBranch"]
                tp = obj.get("type")
                if tp == "user":
                    raw = _extract_text_content((obj.get("message") or {}).get("content", ""))
                    cleaned = _clean_text(raw)
                    if not _is_noise_message(cleaned):
                        ask_txt = cleaned[:160]
                        user_asks.append(ask_txt)
                        pending_ask = ask_txt
                elif tp == "assistant":
                    content = (obj.get("message") or {}).get("content", "")
                    turn_reply = ""
                    if isinstance(content, list):
                        for block in content:
                            if not isinstance(block, dict):
                                continue
                            btype = block.get("type")
                            if btype == "text":
                                cleaned = _clean_text(str(block.get("text") or ""))
                                if len(cleaned) > 12 and not _is_noise_message(cleaned):
                                    last_reply = cleaned[:260]
                                    turn_reply = cleaned[:240]
                            elif btype == "tool_use":
                                tool_name = block.get("name")
                                inp = block.get("input") or {}
                                if isinstance(tool_name, str) and tool_name:
                                    tool_counts[tool_name] = tool_counts.get(tool_name, 0) + 1
                                if not isinstance(inp, dict):
                                    continue
                                if tool_name in ("Edit", "Write", "MultiEdit", "NotebookEdit"):
                                    fp = str(inp.get("file_path") or inp.get("path") or "").strip()
                                    if fp and fp not in touched_files:
                                        touched_files.append(fp)
                                if tool_name == "TodoWrite" and isinstance(inp.get("todos"), list):
                                    latest_todowrite = inp["todos"]
                                elif tool_name == "TaskCreate":
                                    subj = _clean_text(str(inp.get("subject") or inp.get("title") or ""))
                                    if subj:
                                        task_seq += 1
                                        task_ops[str(task_seq)] = {"title": subj[:110], "status": "pending"}
                                elif tool_name == "TaskUpdate":
                                    tid = str(inp.get("taskId") or "")
                                    st = str(inp.get("status") or "")
                                    if tid in task_ops and st:
                                        task_ops[tid]["status"] = st
                    elif isinstance(content, str):
                        cleaned = _clean_text(content)
                        if len(cleaned) > 12 and not _is_noise_message(cleaned):
                            last_reply = cleaned[:260]
                            turn_reply = cleaned[:240]
                    if turn_reply and pending_ask:
                        qa_exchanges.append({"ask": pending_ask, "reply": turn_reply})
                        pending_ask = ""
    except OSError:
        pass

    todos: list[dict[str, str]] = []
    seen_titles: set[str] = set()
    if latest_todowrite:
        for item in latest_todowrite:
            if not isinstance(item, dict):
                continue
            title = _clean_text(str(item.get("content") or ""))[:110]
            st = str(item.get("status") or "pending").lower()
            if title and title not in seen_titles:
                seen_titles.add(title)
                todos.append({"title": title, "status": "done" if st == "completed" else ("in_progress" if st == "in_progress" else "todo")})
    for item in task_ops.values():
        title = item["title"]
        st = item["status"].lower()
        if title and title not in seen_titles:
            seen_titles.add(title)
            todos.append({"title": title, "status": "done" if st == "completed" else ("in_progress" if st == "in_progress" else "todo")})

    mtime = 0.0
    try:
        mtime = jsonl_path.stat().st_mtime
    except OSError:
        pass

    topic = user_asks[0] if user_asks else ""
    latest_ask = user_asks[-1] if user_asks else ""
    rel_files: list[str] = []
    cwd_resolved = str(Path(cwd).resolve()) if cwd else ""
    for fp in touched_files[:12]:
        fp_resolved = str(Path(fp).resolve()) if fp.startswith("/") else ""
        if cwd and fp.startswith(cwd.rstrip("/") + "/"):
            rel_files.append(fp[len(cwd.rstrip("/")) + 1 :])
        elif cwd_resolved and fp_resolved.startswith(cwd_resolved.rstrip("/") + "/"):
            rel_files.append(fp_resolved[len(cwd_resolved.rstrip("/")) + 1 :])
        else:
            rel_files.append(Path(fp).name or fp)
    return {
        "session_id": jsonl_path.stem,
        "cwd": cwd,
        "gitBranch": branch,
        "mtime": mtime,
        "time_text": _fmt_ts(mtime),
        "topic": topic,
        "latest_ask": latest_ask,
        "latest_reply": last_reply,
        "turns": len(user_asks),
        "recent_asks": user_asks[-5:],
        "exchanges": qa_exchanges[-4:],
        "touched_files": rel_files,
        "tool_counts": tool_counts,
        "todos": todos,
    }


def _inspect_jsonl_metadata(jsonl_path: Path) -> dict[str, str]:
    """Extract cwd/gitBranch metadata from a Claude session JSONL without reading conversation bodies."""
    meta: dict[str, str] = {}
    try:
        with jsonl_path.open("r", encoding="utf-8", errors="ignore") as fh:
            for idx, line in enumerate(fh):
                if idx >= 40:
                    break
                line = line.strip()
                if not line or not line.startswith("{"):
                    continue
                try:
                    obj = json.loads(line)
                except json.JSONDecodeError:
                    continue
                if not meta.get("cwd") and isinstance(obj.get("cwd"), str) and obj["cwd"]:
                    meta["cwd"] = obj["cwd"]
                if not meta.get("gitBranch") and isinstance(obj.get("gitBranch"), str) and obj["gitBranch"]:
                    meta["gitBranch"] = obj["gitBranch"]
                if meta.get("cwd") and meta.get("gitBranch"):
                    break
    except OSError:
        pass
    return meta


def scan_claude_home(claude_dir: Path) -> dict[str, Any]:
    """Scan ~/.claude/{projects,plans,tasks} and build conversation progress digests per project."""
    projects_by_cwd: dict[str, dict[str, Any]] = {}
    plans: list[dict[str, Any]] = []
    tasks_summary: list[dict[str, Any]] = []

    proj_root = claude_dir / "projects"
    if proj_root.is_dir():
        for sub in sorted(proj_root.iterdir()):
            if not sub.is_dir():
                continue
            jsonl_files = sorted(sub.glob("*.jsonl"), key=lambda p: p.stat().st_mtime, reverse=True)
            if not jsonl_files:
                continue
            cwd = ""
            branch = ""
            digests: list[dict[str, Any]] = []
            merged_todos: dict[str, str] = {}
            for jf in jsonl_files[:8]:
                dig = _inspect_session_digest(jf)
                if dig.get("cwd") and not cwd:
                    cwd = dig["cwd"]
                if dig.get("gitBranch") and not branch:
                    branch = dig["gitBranch"]
                for td in dig["todos"]:
                    if td["title"] not in merged_todos:
                        merged_todos[td["title"]] = td["status"]
                if dig["topic"] or dig["latest_reply"] or dig["todos"]:
                    digests.append(dig)
            if not cwd:
                for jf in jsonl_files[:5]:
                    meta = _inspect_jsonl_metadata(jf)
                    if meta.get("cwd"):
                        cwd = meta["cwd"]
                        break
            if not cwd:
                continue
            resolved_cwd = str(Path(cwd).expanduser())
            dir_name = Path(resolved_cwd).name
            if (
                any(part in resolved_cwd for part in IGNORED_PATH_PARTS)
                or resolved_cwd in ("/tmp", "/")
                or any(dir_name.startswith(pref) for pref in IGNORED_DIR_PREFIXES)
            ):
                continue
            newest_mtime = jsonl_files[0].stat().st_mtime
            primary = next((d for d in digests if d["topic"]), digests[0] if digests else None)
            recent_sessions = [
                {
                    "id": d["session_id"],
                    "time": d["time_text"],
                    "topic": d["topic"] or d["latest_reply"][:60],
                    "latest_ask": d["latest_ask"],
                    "latest_reply": d["latest_reply"],
                    "turns": d["turns"],
                    "recent_asks": d.get("recent_asks", []),
                    "exchanges": d.get("exchanges", []),
                    "touched_files": d.get("touched_files", []),
                }
                for d in digests[:6]
            ]
            all_touched: list[str] = []
            for d in digests[:6]:
                for tf in d.get("touched_files", []):
                    if tf not in all_touched:
                        all_touched.append(tf)
            todo_list = [{"title": title, "status": st} for title, st in merged_todos.items()]
            done_cnt = sum(1 for x in todo_list if x["status"] == "done")
            open_cnt = len(todo_list) - done_cnt
            inferred_status = "active"
            if todo_list and open_cnt == 0:
                inferred_status = "done"
            elif not todo_list and (time.time() - newest_mtime) > 14 * 86400:
                inferred_status = "backlog"

            chat_digest = {
                "latest_topic": primary["topic"] if primary else "",
                "latest_ask": primary["latest_ask"] if primary else "",
                "latest_reply": primary["latest_reply"] if primary else "",
                "sessions": recent_sessions,
                "touched_files": all_touched[:12],
                "extracted_tasks": todo_list,
                "done_count": done_cnt,
                "open_count": open_cnt,
            }
            entry = projects_by_cwd.get(resolved_cwd)
            if not entry:
                projects_by_cwd[resolved_cwd] = {
                    "repo_path": resolved_cwd,
                    "name": Path(resolved_cwd).name or sub.name,
                    "claude_sessions": len(jsonl_files),
                    "claude_last_active": _fmt_ts(newest_mtime),
                    "claude_last_ts": newest_mtime,
                    "git_branch": branch,
                    "source": "claude",
                    "status": inferred_status,
                    "chat_digest": chat_digest,
                }
            else:
                entry["claude_sessions"] += len(jsonl_files)
                if newest_mtime > entry["claude_last_ts"]:
                    entry["claude_last_ts"] = newest_mtime
                    entry["claude_last_active"] = _fmt_ts(newest_mtime)
                    entry["chat_digest"] = chat_digest
                    entry["status"] = inferred_status
                if branch and not entry["git_branch"]:
                    entry["git_branch"] = branch

    plans_root = claude_dir / "plans"
    if plans_root.is_dir():
        for md in sorted(plans_root.glob("*.md"), key=lambda p: p.stat().st_mtime, reverse=True)[:30]:
            title = md.stem
            try:
                with md.open("r", encoding="utf-8", errors="ignore") as fh:
                    for line in fh:
                        stripped = line.strip()
                        if stripped.startswith("#"):
                            title = stripped.lstrip("#").strip() or title
                            break
            except OSError:
                pass
            plans.append({"file": md.name, "title": title[:100], "updated_at": _fmt_ts(md.stat().st_mtime)})

    tasks_root = claude_dir / "tasks"
    if tasks_root.is_dir():
        for item in sorted(tasks_root.rglob("*.json"), key=lambda p: p.stat().st_mtime, reverse=True)[:40]:
            try:
                obj = json.loads(item.read_text(encoding="utf-8"))
                if isinstance(obj, dict) and (obj.get("subject") or obj.get("title")):
                    tasks_summary.append(
                        {
                            "id": str(obj.get("id") or item.stem),
                            "title": str(obj.get("subject") or obj.get("title"))[:120],
                            "status": str(obj.get("status") or "pending"),
                            "updated_at": _fmt_ts(item.stat().st_mtime),
                        }
                    )
            except (OSError, json.JSONDecodeError):
                continue

    return {
        "projects": projects_by_cwd,
        "plans": plans,
        "claude_tasks": tasks_summary,
    }


def _git_info(repo_dir: Path) -> dict[str, Any]:
    info: dict[str, Any] = {
        "git_branch": "",
        "git_dirty": 0,
        "git_last_commit": "",
        "recent_commits": [],
        "dirty_files": [],
        "has_claude_md": (repo_dir / "CLAUDE.md").exists(),
        "has_agents_md": (repo_dir / "AGENTS.md").exists(),
    }
    if not (repo_dir / ".git").exists():
        return info
    try:
        br = subprocess.run(
            ["git", "-C", str(repo_dir), "rev-parse", "--abbrev-ref", "HEAD"],
            capture_output=True,
            text=True,
            timeout=3,
            check=False,
        )
        if br.returncode == 0:
            info["git_branch"] = br.stdout.strip()
        st = subprocess.run(
            ["git", "-C", str(repo_dir), "status", "--porcelain"],
            capture_output=True,
            text=True,
            timeout=3,
            check=False,
        )
        if st.returncode == 0:
            dirty_lines = [ln for ln in st.stdout.splitlines() if ln.strip()]
            info["git_dirty"] = len(dirty_lines)
            info["dirty_files"] = [ln.strip()[:90] for ln in dirty_lines[:10]]
        lg = subprocess.run(
            ["git", "-C", str(repo_dir), "log", "-5", "--format=%h\t%ad\t%s", "--date=format:%m-%d %H:%M"],
            capture_output=True,
            text=True,
            timeout=3,
            check=False,
        )
        if lg.returncode == 0:
            commits = []
            for ln in lg.stdout.splitlines():
                parts = ln.split("\t", 2)
                if len(parts) == 3:
                    commits.append({"hash": parts[0], "time": parts[1], "message": parts[2][:100]})
            info["recent_commits"] = commits
            if commits:
                info["git_last_commit"] = f"{commits[0]['hash']} {commits[0]['message']} ({commits[0]['time']})"[:120]
    except (OSError, subprocess.SubprocessError):
        pass
    return info


def scan_workspaces(workspace_dirs: list[Path], claude_dir: Path) -> dict[str, Any]:
    """Combine Claude Code project history with local Git workspace inspection."""
    claude_data = scan_claude_home(claude_dir)
    merged: dict[str, dict[str, Any]] = dict(claude_data["projects"])

    for ws in workspace_dirs:
        if not ws.is_dir():
            continue
        candidates = [ws] if (ws / ".git").exists() else sorted(p for p in ws.iterdir() if p.is_dir() and not p.name.startswith("."))
        for repo in candidates:
            if not ((repo / ".git").exists() or (repo / "CLAUDE.md").exists() or (repo / "AGENTS.md").exists()):
                continue
            key = str(repo.resolve())
            git_meta = _git_info(repo)
            if key in merged:
                merged[key].update(
                    {
                        "git_branch": git_meta["git_branch"] or merged[key].get("git_branch", ""),
                        "git_dirty": git_meta["git_dirty"],
                        "git_last_commit": git_meta["git_last_commit"],
                        "has_claude_md": git_meta["has_claude_md"],
                        "has_agents_md": git_meta["has_agents_md"],
                    }
                )
                dg = dict(merged[key].get("chat_digest") or {})
                dg["recent_commits"] = git_meta.get("recent_commits", [])
                dg["dirty_files"] = git_meta.get("dirty_files", [])
                merged[key]["chat_digest"] = dg
            else:
                merged[key] = {
                    "repo_path": key,
                    "name": repo.name,
                    "claude_sessions": 0,
                    "claude_last_active": "",
                    "source": "git",
                    "chat_digest": {
                        "recent_commits": git_meta.get("recent_commits", []),
                        "dirty_files": git_meta.get("dirty_files", []),
                    },
                    **git_meta,
                }

    for key, entry in list(merged.items()):
        p = Path(key)
        if p.is_dir() and "has_claude_md" not in entry:
            gm = _git_info(p)
            entry.update(gm)
            dg = dict(entry.get("chat_digest") or {})
            dg.setdefault("recent_commits", gm.get("recent_commits", []))
            dg.setdefault("dirty_files", gm.get("dirty_files", []))
            entry["chat_digest"] = dg
        entry.setdefault("claude_plans", [])

    return {
        "projects": list(merged.values()),
        "plans": claude_data["plans"],
        "claude_tasks": claude_data["claude_tasks"],
    }


def load_wechat_signals(signals_path: Path | None) -> dict[str, Any]:
    """Read signals, per-group counts, status metadata, and cached room list from wechat-sync-kit."""
    if not signals_path:
        return {"enabled": False, "source": "", "root": "", "health": "未接入", "projects": [], "events": [], "rooms_cache": [], "my_interactions": [], "items": []}
    p = signals_path.expanduser().resolve()
    if p.is_dir():
        if (p / "signals.json").is_file():
            p = p / "signals.json"
        elif (p / "project.db").is_file():
            p = p / "project.db"
    if not p.is_file():
        return {"enabled": False, "source": str(p), "root": str(p.parent), "health": "文件不存在", "projects": [], "events": [], "rooms_cache": [], "my_interactions": [], "items": []}

    root_dir = p.parent
    rooms_cache: list[dict[str, Any]] = []
    rooms_cache_path = root_dir / "rooms_cache.json"
    if rooms_cache_path.is_file():
        try:
            rooms_cache = json.loads(rooms_cache_path.read_text(encoding="utf-8")).get("rooms", [])
        except (OSError, json.JSONDecodeError):
            rooms_cache = []

    status_meta: dict[str, Any] = {}
    status_path = root_dir / "status.json"
    if status_path.is_file():
        try:
            status_meta = json.loads(status_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            status_meta = {}

    # Prefer sibling signals.json when user passes project.db, if signals.json has rich overview fields and is up to date
    sibling_signals = root_dir / "signals.json"
    if p.suffix == ".db" and sibling_signals.is_file():
        try:
            sig_data = json.loads(sibling_signals.read_text(encoding="utf-8"))
            if isinstance(sig_data, dict) and isinstance(sig_data.get("projects"), list):
                has_rich = any("relevance" in gp for gp in sig_data.get("projects", [])) or not sig_data.get("projects")
                if has_rich:
                    return {
                        "enabled": True,
                        "source": str(sibling_signals),
                        "root": str(root_dir),
                        "health": sig_data.get("health", status_meta.get("health", "可用")),
                        "warning": sig_data.get("warning", status_meta.get("warning")),
                        "generated_at_text": sig_data.get("generated_at_text", ""),
                        "last_usable_text": sig_data.get("last_usable_text", ""),
                        "window_days": sig_data.get("window_days", 7),
                        "total_messages": sig_data.get("total_messages", 0),
                        "self_message_count": sig_data.get("self_message_count", 0),
                        "mentions_me_count": sig_data.get("mentions_me_count", 0),
                        "high_relevance_groups": sig_data.get("high_relevance_groups", 0),
                        "my_active_groups": sig_data.get("my_active_groups", 0),
                        "messages_new": sig_data.get("messages_new", 0),
                        "latest_message_text": sig_data.get("latest_message_text", "无"),
                        "databases": sig_data.get("databases", 0),
                        "wal_fallbacks": sig_data.get("wal_fallbacks", 0),
                        "seconds": sig_data.get("seconds", 0),
                        "projects": sig_data.get("projects", []),
                        "events": sig_data.get("events", []),
                        "my_interactions": sig_data.get("my_interactions", []),
                        "rooms_cache": rooms_cache,
                        "items": sig_data.get("items", []),
                    }
        except (OSError, json.JSONDecodeError):
            pass

    if p.suffix == ".json":
        try:
            data = json.loads(p.read_text(encoding="utf-8"))
            return {
                "enabled": True,
                "source": str(p),
                "root": str(root_dir),
                "health": data.get("health", "可用"),
                "warning": data.get("warning"),
                "generated_at_text": data.get("generated_at_text", ""),
                "last_usable_text": data.get("last_usable_text", ""),
                "window_days": data.get("window_days", 7),
                "total_messages": data.get("total_messages", 0),
                "self_message_count": data.get("self_message_count", 0),
                "mentions_me_count": data.get("mentions_me_count", 0),
                "high_relevance_groups": data.get("high_relevance_groups", 0),
                "my_active_groups": data.get("my_active_groups", 0),
                "messages_new": data.get("messages_new", 0),
                "latest_message_text": data.get("latest_message_text", "无"),
                "databases": data.get("databases", 0),
                "wal_fallbacks": data.get("wal_fallbacks", 0),
                "seconds": data.get("seconds", 0),
                "projects": data.get("projects", []),
                "events": data.get("events", []),
                "my_interactions": data.get("my_interactions", []),
                "rooms_cache": rooms_cache,
                "items": data.get("items", []),
            }
        except (OSError, json.JSONDecodeError) as exc:
            return {"enabled": False, "source": str(p), "root": str(root_dir), "health": f"读取失败: {exc}", "projects": [], "events": [], "rooms_cache": rooms_cache, "my_interactions": [], "items": []}

    if p.suffix == ".db":
        projects_cfg = root_dir / "projects.json"
        configured_groups: list[dict[str, str]] = []
        if projects_cfg.is_file():
            try:
                raw_cfg = json.loads(projects_cfg.read_text(encoding="utf-8"))
                if isinstance(raw_cfg, list):
                    configured_groups = [r for r in raw_cfg if isinstance(r, dict) and r.get("id")]
            except (OSError, json.JSONDecodeError, KeyError):
                pass
        group_map = {r["id"]: r for r in configured_groups}
        window_days = int(status_meta.get("window_days") or 7)
        cutoff = int(time.time()) - window_days * 86400
        items: list[dict[str, Any]] = []
        project_rows: list[dict[str, Any]] = []
        total_messages = 0
        latest_sent_at = 0
        try:
            with contextlib.closing(sqlite3.connect(p.as_uri() + "?mode=ro", uri=True)) as conn:
                cols = {r[1] for r in conn.execute("PRAGMA table_info(seen)").fetchall()}
                sender_expr = "sender" if "sender" in cols else "''"
                status_expr = "status" if "status" in cols else "'pending'"
                sql = (
                    f"SELECT group_id, source, message_id, sent_at, kind, excerpt, "
                    f"{sender_expr}, {status_expr} "
                    f"FROM seen WHERE sent_at >= ? AND kind IS NOT NULL ORDER BY sent_at DESC, message_id DESC LIMIT 200"
                )
                cand_by_group: dict[str, int] = {}
                for gid, src, mid, sent_at, kind, excerpt, sender, status in conn.execute(sql, (cutoff,)):
                    meta = group_map.get(gid, {"project": "微信项目", "group": gid})
                    cand_by_group[gid] = cand_by_group.get(gid, 0) + 1
                    items.append(
                        {
                            "uid": f"{gid}:{src}:{mid}",
                            "project": meta.get("project", "微信项目"),
                            "group": meta.get("group", gid),
                            "group_id": gid,
                            "kind": kind,
                            "sent_at": sent_at,
                            "sent_at_text": _fmt_ts(sent_at),
                            "sender": sender or "未标注发言人",
                            "status": status or "pending",
                            "excerpt": excerpt or "",
                            "source": src,
                            "message_id": mid,
                        }
                    )
                for grp in configured_groups:
                    gid = grp["id"]
                    cnt, newest = conn.execute(
                        "SELECT count(*), max(sent_at) FROM seen WHERE group_id=? AND sent_at>=?",
                        (gid, cutoff),
                    ).fetchone()
                    total_messages += cnt or 0
                    if newest and newest > latest_sent_at:
                        latest_sent_at = newest
                    project_rows.append(
                        {
                            "project": grp.get("project", "微信项目"),
                            "group": grp.get("group", gid),
                            "group_id": gid,
                            "message_count": cnt or 0,
                            "candidate_count": cand_by_group.get(gid, 0),
                            "latest_at": newest or 0,
                            "latest_text": _fmt_ts(newest) or "无",
                        }
                    )
            return {
                "enabled": True,
                "source": str(p),
                "root": str(root_dir),
                "health": status_meta.get("health", "可用"),
                "warning": status_meta.get("warning"),
                "generated_at_text": _fmt_ts(status_meta.get("at")) or "",
                "last_usable_text": _fmt_ts(status_meta.get("last_usable_at")) or "",
                "window_days": window_days,
                "total_messages": total_messages,
                "messages_new": int(status_meta.get("messages_new") or 0),
                "latest_message_text": _fmt_ts(latest_sent_at) or "无",
                "databases": int(status_meta.get("databases") or 0),
                "wal_fallbacks": int(status_meta.get("wal_fallbacks") or 0),
                "seconds": status_meta.get("seconds") or 0,
                "projects": project_rows,
                "events": [],
                "my_interactions": [],
                "rooms_cache": rooms_cache,
                "items": items,
            }
        except sqlite3.Error as exc:
            return {"enabled": False, "source": str(p), "root": str(root_dir), "health": f"读取失败: {exc}", "projects": [], "rooms_cache": rooms_cache, "items": []}

    return {"enabled": False, "source": str(p), "root": str(root_dir), "health": "不支持的文件格式", "projects": [], "rooms_cache": rooms_cache, "items": []}


def build_demo_dataset() -> dict[str, Any]:
    """Return completely synthetic projects, tasks, Claude plans, and WeChat signals for --demo mode."""
    now = int(time.time())
    projects = [
        {
            "id": "demo_prompt_craft",
            "name": "prompt-craft-skill",
            "repo_path": "/workspace/prompt-craft-skill",
            "status": "done",
            "priority": "high",
            "due_date": "2026-12-05",
            "tags": ["Skill", "Prompt", "OpenSource"],
            "notes": "已完成 24 条反模式规则 + Brainstorming 澄清桥接与决策锁。",
            "source": "demo",
            "claude_sessions": 6,
            "claude_last_active": _fmt_ts(now - 1800),
            "git_branch": "main",
            "git_dirty": 0,
            "git_last_commit": "a1b2c3d feat: add prompt audit CLI and unit tests (2 hours ago)",
            "has_claude_md": True,
            "has_agents_md": False,
        },
        {
            "id": "demo_wechat_sync",
            "name": "wechat-sync-kit",
            "repo_path": "/workspace/wechat-sync-kit",
            "status": "active",
            "priority": "urgent",
            "due_date": "2026-12-03",
            "tags": ["MCP", "WeChat", "Local-First"],
            "notes": "MCP Server + CLI + Skill 三合一，支持 WAL 回退检测与语音原声导出。",
            "source": "demo",
            "claude_sessions": 11,
            "claude_last_active": _fmt_ts(now - 600),
            "git_branch": "feat/mcp-server",
            "git_dirty": 2,
            "git_last_commit": "d4e5f6a feat: expose 7 FastMCP tools (20 minutes ago)",
            "has_claude_md": True,
            "has_agents_md": True,
        },
        {
            "id": "demo_growth_site",
            "name": "overseas-landing-mvp",
            "repo_path": "/workspace/overseas-landing-mvp",
            "status": "blocked",
            "priority": "high",
            "due_date": "2026-12-08",
            "tags": ["Growth", "Web", "Stripe"],
            "notes": "等待支付回调 Webhook 沙箱证书刷新后继续联调。",
            "source": "demo",
            "claude_sessions": 4,
            "claude_last_active": _fmt_ts(now - 86400),
            "git_branch": "fix/webhook-retry",
            "git_dirty": 5,
            "git_last_commit": "9876543 wip: idempotent payment event handler (1 day ago)",
            "has_claude_md": False,
            "has_agents_md": True,
        },
        {
            "id": "demo_agent_eval",
            "name": "long-horizon-eval-suite",
            "repo_path": "/workspace/long-horizon-eval-suite",
            "status": "backlog",
            "priority": "medium",
            "due_date": "2026-12-20",
            "tags": ["Benchmark", "Research"],
            "notes": "单用户个人长期协助场景评测集初稿。",
            "source": "demo",
            "claude_sessions": 2,
            "claude_last_active": _fmt_ts(now - 259200),
            "git_branch": "main",
            "git_dirty": 0,
            "git_last_commit": "1122334 docs: draft single-user task taxonomy (3 days ago)",
            "has_claude_md": True,
            "has_agents_md": False,
        },
    ]
    tasks = [
        ("demo_wechat_sync", "验证 WAL 回退告警在看板端透传展示", "in_progress", "high", "2026-12-03"),
        ("demo_wechat_sync", "补充 launchd 每日定时同步配置模板", "todo", "medium", "2026-12-04"),
        ("demo_growth_site", "排查支付回调接口阻塞问题并回归测试", "blocked", "urgent", "2026-12-02"),
        ("demo_prompt_craft", "发布 v0.1.0 并更新安装脚本说明", "done", "low", "2026-12-01"),
    ]
    signals = {
        "enabled": True,
        "source": "demo://wechat-sync-kit/signals.json",
        "root": "",
        "health": "演示数据",
        "generated_at_text": _fmt_ts(now),
        "last_usable_text": _fmt_ts(now),
        "window_days": 7,
        "total_messages": 286,
        "self_message_count": 14,
        "mentions_me_count": 5,
        "high_relevance_groups": 1,
        "my_active_groups": 2,
        "messages_new": 18,
        "latest_message_text": _fmt_ts(now - 3600),
        "databases": 1,
        "wal_fallbacks": 0,
        "seconds": 0.2,
        "projects": [
            {
                "project": "Q4 增长与投放",
                "group": "Q4 增长投放执行群",
                "group_id": "10000000001@chatroom",
                "message_count": 192,
                "candidate_count": 2,
                "active_senders": 11,
                "self_message_count": 11,
                "mentions_me_count": 4,
                "relevance": {"score": 88, "level": "高相关", "tier": "high", "reasons": ["我发言 11 次", "@我/全体 4 次", "待复核事项 2 条", "24h 内活跃"]},
                "topics": ["支付回调", "沙箱环境", "投放预算", "落地页"],
                "summary": "近 7 天共 192 条消息（11 人参与）；热词：支付回调、沙箱环境、投放预算、落地页；我发言 11 条 / 提及我 4 条；含 2 条待复核事项。",
                "digest": {
                    "discussion_summary": "本周群内聚焦两件事：一是支付沙箱回调偶发丢失导致联调阻塞，林产品已 @ 我方负责人排查；二是落地页埋点字段需要研发在今天下班前定稿。",
                    "key_points": [
                        "沙箱 Webhook 回调接口暂无事件回传，林产品已点名排查。",
                        "我已回复今天下午先抓回调日志定位根因。",
                        "陈运营同步要求下班前确认落地页埋点字段并更新文档。",
                    ],
                    "relevance_note": "我直接被 @ 负责回调排查且已认领，属于当前最高优先级技术阻塞。",
                    "my_next_step": "抓沙箱回调日志定位证书/签名问题，同时把埋点字段文档发群确认。",
                },
                "top_speakers": [{"sender": "林产品", "count": 48, "is_self": False}, {"sender": "我", "count": 11, "is_self": True}, {"sender": "张运营", "count": 39, "is_self": False}],
                "recent_messages": [
                    {"sent_at": now - 3600, "sent_at_text": _fmt_ts(now - 3600), "sender": "林产品", "is_self": False, "mentions_me": True, "text": "@我方负责人 支付回调接口阻塞了，沙箱环境暂时无法回传事件。"},
                    {"sent_at": now - 4200, "sent_at_text": _fmt_ts(now - 4200), "sender": "我", "is_self": True, "mentions_me": False, "text": "收到，我下午先把回调日志抓出来定位。"},
                ],
                "my_interactions": [
                    {"project": "Q4 增长与投放", "group": "Q4 增长投放执行群", "group_id": "10000000001@chatroom", "sent_at": now - 3600, "sent_at_text": _fmt_ts(now - 3600), "sender": "林产品", "is_self": False, "mentions_me": True, "role": "@我/全体", "text": "@我方负责人 支付回调接口阻塞了，沙箱环境暂时无法回传事件。"},
                    {"project": "Q4 增长与投放", "group": "Q4 增长投放执行群", "group_id": "10000000001@chatroom", "sent_at": now - 4200, "sent_at_text": _fmt_ts(now - 4200), "sender": "我", "is_self": True, "mentions_me": False, "role": "我发送", "text": "收到，我下午先把回调日志抓出来定位。"},
                ],
                "latest_at": now - 3600,
                "latest_text": _fmt_ts(now - 3600),
            },
            {
                "project": "华东客户交付",
                "group": "华东客户交付验收群",
                "group_id": "10000000002@chatroom",
                "message_count": 94,
                "candidate_count": 1,
                "active_senders": 7,
                "self_message_count": 3,
                "mentions_me_count": 1,
                "relevance": {"score": 52, "level": "中相关", "tier": "medium", "reasons": ["我发言 3 次", "@我/全体 1 次", "待复核事项 1 条", "24h 内活跃"]},
                "topics": ["验收报告", "演示链接", "客户反馈"],
                "summary": "近 7 天共 94 条消息（7 人参与）；热词：验收报告、演示链接、客户反馈；我发言 3 条 / 提及我 1 条；含 1 条待复核事项。",
                "digest": {
                    "discussion_summary": "华东客户交付进入最终验收窗口，赵交付在群内通知周四 18:00 前必须把验收报告与演示链接打包交付客户方。",
                    "key_points": [
                        "交付物包含验收报告 PDF 与可访问的演示环境链接。",
                        "截止时间锁定在本周四 18:00。",
                    ],
                    "relevance_note": "群内 @所有人 发布明确节点，需要研发侧提前确认演示环境稳定性。",
                    "my_next_step": "周四中午前回归演示环境并把最新链接交由赵交付合入验收包。",
                },
                "top_speakers": [{"sender": "赵交付", "count": 32, "is_self": False}, {"sender": "我", "count": 3, "is_self": True}],
                "recent_messages": [
                    {"sent_at": now - 7200, "sent_at_text": _fmt_ts(now - 7200), "sender": "赵交付", "is_self": False, "mentions_me": True, "text": "@所有人 验收报告与演示链接最晚周四 18:00 前提交给客户方。"},
                ],
                "my_interactions": [
                    {"project": "华东客户交付", "group": "华东客户交付验收群", "group_id": "10000000002@chatroom", "sent_at": now - 7200, "sent_at_text": _fmt_ts(now - 7200), "sender": "赵交付", "is_self": False, "mentions_me": True, "role": "@我/全体", "text": "@所有人 验收报告与演示链接最晚周四 18:00 前提交给客户方。"},
                ],
                "latest_at": now - 7200,
                "latest_text": _fmt_ts(now - 7200),
            },
        ],
        "events": [
            {
                "event_id": "demo-ev-webhook",
                "group_id": "10000000001@chatroom",
                "group": "Q4 增长投放执行群",
                "project": "Q4 增长与投放",
                "title": "支付沙箱回调接口阻塞联调",
                "category": "风险阻塞",
                "status": "action_needed",
                "priority": "urgent",
                "relevance": "直接相关",
                "owner": "林产品 / 我",
                "due_text": "今天 18:00 前",
                "summary": "沙箱环境暂时无法回传支付回调事件，林产品已 @ 我方负责人排查，我已回复今天下午先抓回调日志定位。",
                "next_action": "抓取沙箱网关日志检查签名与证书，修复后在群内同步可联调时间。",
                "timeline": [
                    {"time": "12-01 09:12", "text": "我回复下午先抓回调日志定位。"},
                    {"time": "12-01 09:30", "text": "林产品确认沙箱仍无回调事件，标记为阻塞项。"},
                ],
            },
            {
                "event_id": "demo-ev-accept",
                "group_id": "10000000002@chatroom",
                "group": "华东客户交付验收群",
                "project": "华东客户交付",
                "title": "华东客户验收报告与演示链接交付",
                "category": "截止节点",
                "status": "tracking",
                "priority": "high",
                "relevance": "我参与",
                "owner": "赵交付",
                "due_text": "周四 18:00",
                "summary": "赵交付 @所有人 同步本周四 18:00 为最终交付截止点，需汇总验收报告与演示链接。",
                "next_action": "周四中午前回归演示地址并同步给赵交付。",
                "timeline": [
                    {"time": "12-01 08:45", "text": "赵交付在群内宣布周四 18:00 最终截止时间。"},
                ],
            },
        ],
        "my_interactions": [
            {"project": "Q4 增长与投放", "group": "Q4 增长投放执行群", "group_id": "10000000001@chatroom", "sent_at": now - 3600, "sent_at_text": _fmt_ts(now - 3600), "sender": "林产品", "is_self": False, "mentions_me": True, "role": "@我/全体", "text": "@我方负责人 支付回调接口阻塞了，沙箱环境暂时无法回传事件。"},
            {"project": "Q4 增长与投放", "group": "Q4 增长投放执行群", "group_id": "10000000001@chatroom", "sent_at": now - 4200, "sent_at_text": _fmt_ts(now - 4200), "sender": "我", "is_self": True, "mentions_me": False, "role": "我发送", "text": "收到，我下午先把回调日志抓出来定位。"},
            {"project": "华东客户交付", "group": "华东客户交付验收群", "group_id": "10000000002@chatroom", "sent_at": now - 7200, "sent_at_text": _fmt_ts(now - 7200), "sender": "赵交付", "is_self": False, "mentions_me": True, "role": "@我/全体", "text": "@所有人 验收报告与演示链接最晚周四 18:00 前提交给客户方。"},
        ],
        "rooms_cache": [
            {"id": "10000000001@chatroom", "group": "Q4 增长投放执行群", "message_count": 192, "last_text": _fmt_ts(now - 3600)},
            {"id": "10000000002@chatroom", "group": "华东客户交付验收群", "message_count": 94, "last_text": _fmt_ts(now - 7200)},
            {"id": "10000000003@chatroom", "group": "素材设计与审稿群", "message_count": 64, "last_text": _fmt_ts(now - 14400)},
            {"id": "10000000004@chatroom", "group": "技术架构讨论群", "message_count": 31, "last_text": _fmt_ts(now - 28800)},
        ],
        "items": [
            {
                "uid": "10000000001@chatroom:message_0.db:101",
                "project": "Q4 增长与投放",
                "group": "Q4 增长投放执行群",
                "group_id": "10000000001@chatroom",
                "kind": "风险或变更候选",
                "sent_at": now - 3600,
                "sent_at_text": _fmt_ts(now - 3600),
                "sender": "林产品",
                "status": "pending",
                "excerpt": "支付回调接口阻塞了，沙箱环境暂时无法回传事件，需要研发排查。",
                "source": "message_0.db",
                "message_id": 101,
            },
            {
                "uid": "10000000002@chatroom:message_0.db:205",
                "project": "华东客户交付",
                "group": "华东客户交付验收群",
                "group_id": "10000000002@chatroom",
                "kind": "截止候选",
                "sent_at": now - 7200,
                "sent_at_text": _fmt_ts(now - 7200),
                "sender": "赵交付",
                "status": "pending",
                "excerpt": "验收报告与演示链接最晚周四 18:00 前提交给客户方。",
                "source": "message_0.db",
                "message_id": 205,
            },
            {
                "uid": "10000000001@chatroom:message_0.db:108",
                "project": "Q4 增长与投放",
                "group": "Q4 增长投放执行群",
                "group_id": "10000000001@chatroom",
                "kind": "行动候选",
                "sent_at": now - 10800,
                "sent_at_text": _fmt_ts(now - 10800),
                "sender": "陈运营",
                "status": "pending",
                "excerpt": "请研发同学今天下班前确认落地页埋点字段并更新文档。",
                "source": "message_0.db",
                "message_id": 108,
            },
        ],
    }
    plans = [
        {"file": "wechat-mcp-architecture.md", "title": "WeChat MCP 三合一架构与隐私边界方案", "updated_at": _fmt_ts(now - 900)},
        {"file": "claude-board-v1.md", "title": "Claude Command Board 局部刷新与信号转任务设计", "updated_at": _fmt_ts(now - 3600)},
    ]
    return {"projects": projects, "tasks": tasks, "signals": signals, "plans": plans, "claude_tasks": []}
