"""Local scanners for Claude Code metadata, Git repositories, and optional WeChat signals."""

from __future__ import annotations

import contextlib
import json
import sqlite3
import subprocess
import time
from datetime import datetime
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

TZ = ZoneInfo("Asia/Shanghai")


def _fmt_ts(ts: float | int | None) -> str:
    if not ts:
        return ""
    return datetime.fromtimestamp(float(ts), TZ).strftime("%Y-%m-%d %H:%M")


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
    """Scan ~/.claude/{projects,plans,tasks} metadata only (no private prompt text)."""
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
            for jf in jsonl_files[:5]:
                meta = _inspect_jsonl_metadata(jf)
                if meta.get("cwd"):
                    cwd = meta["cwd"]
                if meta.get("gitBranch") and not branch:
                    branch = meta["gitBranch"]
                if cwd:
                    break
            if not cwd:
                continue
            resolved_cwd = str(Path(cwd).expanduser())
            newest_mtime = jsonl_files[0].stat().st_mtime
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
                }
            else:
                entry["claude_sessions"] += len(jsonl_files)
                if newest_mtime > entry["claude_last_ts"]:
                    entry["claude_last_ts"] = newest_mtime
                    entry["claude_last_active"] = _fmt_ts(newest_mtime)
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
            info["git_dirty"] = len([ln for ln in st.stdout.splitlines() if ln.strip()])
        lg = subprocess.run(
            ["git", "-C", str(repo_dir), "log", "-1", "--format=%h %s (%cr)"],
            capture_output=True,
            text=True,
            timeout=3,
            check=False,
        )
        if lg.returncode == 0:
            info["git_last_commit"] = lg.stdout.strip()[:120]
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
            else:
                merged[key] = {
                    "repo_path": key,
                    "name": repo.name,
                    "claude_sessions": 0,
                    "claude_last_active": "",
                    "source": "git",
                    **git_meta,
                }

    for key, entry in list(merged.items()):
        p = Path(key)
        if p.is_dir() and "has_claude_md" not in entry:
            entry.update(_git_info(p))
        entry.setdefault("claude_plans", [])

    return {
        "projects": list(merged.values()),
        "plans": claude_data["plans"],
        "claude_tasks": claude_data["claude_tasks"],
    }


def load_wechat_signals(signals_path: Path | None) -> dict[str, Any]:
    """Read signals from wechat-sync-kit's signals.json or project.db."""
    if not signals_path:
        return {"enabled": False, "source": "", "health": "未接入", "items": []}
    p = signals_path.expanduser().resolve()
    if p.is_dir():
        if (p / "signals.json").is_file():
            p = p / "signals.json"
        elif (p / "project.db").is_file():
            p = p / "project.db"
    if not p.is_file():
        return {"enabled": False, "source": str(p), "health": "文件不存在", "items": []}

    if p.suffix == ".json":
        try:
            data = json.loads(p.read_text(encoding="utf-8"))
            return {
                "enabled": True,
                "source": str(p),
                "health": data.get("health", "可用"),
                "warning": data.get("warning"),
                "generated_at_text": data.get("generated_at_text", ""),
                "items": data.get("items", []),
            }
        except (OSError, json.JSONDecodeError) as exc:
            return {"enabled": False, "source": str(p), "health": f"读取失败: {exc}", "items": []}

    if p.suffix == ".db":
        projects_cfg = p.parent / "projects.json"
        group_map: dict[str, dict[str, str]] = {}
        if projects_cfg.is_file():
            try:
                for row in json.loads(projects_cfg.read_text(encoding="utf-8")):
                    group_map[row["id"]] = row
            except (OSError, json.JSONDecodeError, KeyError):
                pass
        items: list[dict[str, Any]] = []
        try:
            with contextlib.closing(sqlite3.connect(p.as_uri() + "?mode=ro", uri=True)) as conn:
                cols = {r[1] for r in conn.execute("PRAGMA table_info(seen)").fetchall()}
                sender_expr = "sender" if "sender" in cols else "''"
                status_expr = "status" if "status" in cols else "'pending'"
                sql = (
                    f"SELECT group_id, source, message_id, sent_at, kind, excerpt, "
                    f"{sender_expr}, {status_expr} "
                    f"FROM seen WHERE kind IS NOT NULL ORDER BY sent_at DESC LIMIT 100"
                )
                for gid, src, mid, sent_at, kind, excerpt, sender, status in conn.execute(sql):
                    meta = group_map.get(gid, {"project": "微信项目", "group": gid})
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
            return {"enabled": True, "source": str(p), "health": "直读 project.db", "items": items}
        except sqlite3.Error as exc:
            return {"enabled": False, "source": str(p), "health": f"读取失败: {exc}", "items": []}

    return {"enabled": False, "source": str(p), "health": "不支持的文件格式", "items": []}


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
        "health": "演示数据",
        "generated_at_text": _fmt_ts(now),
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
