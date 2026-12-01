"""SQLite state store for projects, tasks, and consumed WeChat signals."""

from __future__ import annotations

import contextlib
import json
import os
import sqlite3
import time
import uuid
from pathlib import Path
from typing import Any

PROJECT_STATUSES = ("backlog", "active", "blocked", "done", "archived")
TASK_STATUSES = ("todo", "in_progress", "blocked", "done")
PRIORITIES = ("low", "medium", "high", "urgent")


class BoardStore:
    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        try:
            os.chmod(self.db_path.parent, 0o700)
        except OSError:
            pass
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        return conn

    def _init_db(self) -> None:
        with contextlib.closing(self._connect()) as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS projects (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    repo_path TEXT UNIQUE,
                    status TEXT NOT NULL DEFAULT 'active',
                    priority TEXT NOT NULL DEFAULT 'medium',
                    due_date TEXT DEFAULT '',
                    tags_json TEXT NOT NULL DEFAULT '[]',
                    notes TEXT NOT NULL DEFAULT '',
                    source TEXT NOT NULL DEFAULT 'manual',
                    claude_sessions INTEGER NOT NULL DEFAULT 0,
                    claude_last_active TEXT DEFAULT '',
                    claude_plans_json TEXT NOT NULL DEFAULT '[]',
                    git_branch TEXT DEFAULT '',
                    git_dirty INTEGER NOT NULL DEFAULT 0,
                    git_last_commit TEXT DEFAULT '',
                    has_claude_md INTEGER NOT NULL DEFAULT 0,
                    has_agents_md INTEGER NOT NULL DEFAULT 0,
                    created_at INTEGER NOT NULL,
                    updated_at INTEGER NOT NULL
                );

                CREATE TABLE IF NOT EXISTS tasks (
                    id TEXT PRIMARY KEY,
                    project_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'todo',
                    priority TEXT NOT NULL DEFAULT 'medium',
                    due_date TEXT DEFAULT '',
                    notes TEXT NOT NULL DEFAULT '',
                    source_signal_uid TEXT DEFAULT '',
                    created_at INTEGER NOT NULL,
                    updated_at INTEGER NOT NULL,
                    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS signal_actions (
                    uid TEXT PRIMARY KEY,
                    action TEXT NOT NULL,
                    task_id TEXT DEFAULT '',
                    updated_at INTEGER NOT NULL
                );
                """
            )
            conn.commit()

    def _project_from_row(self, row: sqlite3.Row, tasks: list[dict[str, Any]]) -> dict[str, Any]:
        return {
            "id": row["id"],
            "name": row["name"],
            "repo_path": row["repo_path"] or "",
            "status": row["status"],
            "priority": row["priority"],
            "due_date": row["due_date"] or "",
            "tags": json.loads(row["tags_json"] or "[]"),
            "notes": row["notes"] or "",
            "source": row["source"],
            "claude_sessions": int(row["claude_sessions"] or 0),
            "claude_last_active": row["claude_last_active"] or "",
            "claude_plans": json.loads(row["claude_plans_json"] or "[]"),
            "git_branch": row["git_branch"] or "",
            "git_dirty": int(row["git_dirty"] or 0),
            "git_last_commit": row["git_last_commit"] or "",
            "has_claude_md": bool(row["has_claude_md"]),
            "has_agents_md": bool(row["has_agents_md"]),
            "created_at": row["created_at"],
            "updated_at": row["updated_at"],
            "tasks": tasks,
            "open_tasks": sum(1 for t in tasks if t["status"] != "done"),
        }

    def list_projects(self) -> list[dict[str, Any]]:
        with contextlib.closing(self._connect()) as conn:
            proj_rows = conn.execute("SELECT * FROM projects ORDER BY updated_at DESC, name ASC").fetchall()
            task_rows = conn.execute("SELECT * FROM tasks ORDER BY updated_at DESC").fetchall()
        tasks_by_proj: dict[str, list[dict[str, Any]]] = {}
        for tr in task_rows:
            tasks_by_proj.setdefault(tr["project_id"], []).append(dict(tr))
        return [self._project_from_row(pr, tasks_by_proj.get(pr["id"], [])) for pr in proj_rows]

    def get_project(self, project_id: str) -> dict[str, Any] | None:
        with contextlib.closing(self._connect()) as conn:
            pr = conn.execute("SELECT * FROM projects WHERE id=?", (project_id,)).fetchone()
            if not pr:
                return None
            tasks = [
                dict(r)
                for r in conn.execute("SELECT * FROM tasks WHERE project_id=? ORDER BY updated_at DESC", (project_id,)).fetchall()
            ]
            return self._project_from_row(pr, tasks)

    def create_project(self, data: dict[str, Any]) -> dict[str, Any]:
        name = str(data.get("name") or "").strip()
        if not name:
            raise ValueError("项目名称不能为空")
        status = str(data.get("status") or "active")
        if status not in PROJECT_STATUSES:
            raise ValueError(f"无效项目状态: {status}")
        priority = str(data.get("priority") or "medium")
        if priority not in PRIORITIES:
            raise ValueError(f"无效优先级: {priority}")
        now = int(time.time())
        pid = str(data.get("id") or f"proj_{uuid.uuid4().hex[:10]}")
        repo_path = str(data.get("repo_path") or "").strip() or None
        tags = [str(t).strip() for t in (data.get("tags") or []) if str(t).strip()]
        with contextlib.closing(self._connect()) as conn:
            conn.execute(
                """
                INSERT INTO projects (
                    id, name, repo_path, status, priority, due_date, tags_json, notes, source,
                    claude_sessions, claude_last_active, claude_plans_json, git_branch, git_dirty,
                    git_last_commit, has_claude_md, has_agents_md, created_at, updated_at
                ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
                """,
                (
                    pid,
                    name,
                    repo_path,
                    status,
                    priority,
                    str(data.get("due_date") or ""),
                    json.dumps(tags, ensure_ascii=False),
                    str(data.get("notes") or ""),
                    str(data.get("source") or "manual"),
                    int(data.get("claude_sessions") or 0),
                    str(data.get("claude_last_active") or ""),
                    json.dumps(data.get("claude_plans") or [], ensure_ascii=False),
                    str(data.get("git_branch") or ""),
                    int(data.get("git_dirty") or 0),
                    str(data.get("git_last_commit") or ""),
                    1 if data.get("has_claude_md") else 0,
                    1 if data.get("has_agents_md") else 0,
                    now,
                    now,
                ),
            )
            conn.commit()
        return self.get_project(pid)  # type: ignore[return-value]

    def update_project(self, project_id: str, patch: dict[str, Any]) -> dict[str, Any]:
        current = self.get_project(project_id)
        if not current:
            raise KeyError("项目不存在")
        status = str(patch.get("status", current["status"]))
        if status not in PROJECT_STATUSES:
            raise ValueError(f"无效项目状态: {status}")
        priority = str(patch.get("priority", current["priority"]))
        if priority not in PRIORITIES:
            raise ValueError(f"无效优先级: {priority}")
        name = str(patch.get("name", current["name"])).strip() or current["name"]
        repo_path = str(patch.get("repo_path", current["repo_path"])).strip() or None
        tags = patch.get("tags", current["tags"])
        if isinstance(tags, str):
            tags = [x.strip() for x in tags.split(",") if x.strip()]
        now = int(time.time())
        with contextlib.closing(self._connect()) as conn:
            conn.execute(
                """
                UPDATE projects
                SET name=?, repo_path=?, status=?, priority=?, due_date=?, tags_json=?, notes=?, updated_at=?
                WHERE id=?
                """,
                (
                    name,
                    repo_path,
                    status,
                    priority,
                    str(patch.get("due_date", current["due_date"]) or ""),
                    json.dumps(tags, ensure_ascii=False),
                    str(patch.get("notes", current["notes"]) or ""),
                    now,
                    project_id,
                ),
            )
            conn.commit()
        return self.get_project(project_id)  # type: ignore[return-value]

    def delete_project(self, project_id: str) -> bool:
        with contextlib.closing(self._connect()) as conn:
            cur = conn.execute("DELETE FROM projects WHERE id=?", (project_id,))
            conn.commit()
            return cur.rowcount > 0

    def upsert_discovered_projects(self, discovered: list[dict[str, Any]]) -> dict[str, int]:
        now = int(time.time())
        added = 0
        updated = 0
        with contextlib.closing(self._connect()) as conn:
            for item in discovered:
                repo_path = str(item.get("repo_path") or "").strip()
                if not repo_path:
                    continue
                existing = conn.execute("SELECT id FROM projects WHERE repo_path=?", (repo_path,)).fetchone()
                if existing:
                    conn.execute(
                        """
                        UPDATE projects SET
                            claude_sessions=?, claude_last_active=?, claude_plans_json=?,
                            git_branch=?, git_dirty=?, git_last_commit=?,
                            has_claude_md=?, has_agents_md=?, updated_at=?
                        WHERE id=?
                        """,
                        (
                            int(item.get("claude_sessions") or 0),
                            str(item.get("claude_last_active") or ""),
                            json.dumps(item.get("claude_plans") or [], ensure_ascii=False),
                            str(item.get("git_branch") or ""),
                            int(item.get("git_dirty") or 0),
                            str(item.get("git_last_commit") or ""),
                            1 if item.get("has_claude_md") else 0,
                            1 if item.get("has_agents_md") else 0,
                            now,
                            existing["id"],
                        ),
                    )
                    updated += 1
                else:
                    pid = f"proj_{uuid.uuid4().hex[:10]}"
                    status = str(item.get("status") or ("active" if item.get("claude_sessions") or item.get("git_dirty") else "backlog"))
                    tags = item.get("tags") or []
                    conn.execute(
                        """
                        INSERT INTO projects (
                            id, name, repo_path, status, priority, due_date, tags_json, notes, source,
                            claude_sessions, claude_last_active, claude_plans_json, git_branch, git_dirty,
                            git_last_commit, has_claude_md, has_agents_md, created_at, updated_at
                        ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
                        """,
                        (
                            pid,
                            str(item.get("name") or Path(repo_path).name),
                            repo_path,
                            status if status in PROJECT_STATUSES else "active",
                            str(item.get("priority") or "medium"),
                            str(item.get("due_date") or ""),
                            json.dumps(tags, ensure_ascii=False),
                            str(item.get("notes") or ""),
                            str(item.get("source") or "scanned"),
                            int(item.get("claude_sessions") or 0),
                            str(item.get("claude_last_active") or ""),
                            json.dumps(item.get("claude_plans") or [], ensure_ascii=False),
                            str(item.get("git_branch") or ""),
                            int(item.get("git_dirty") or 0),
                            str(item.get("git_last_commit") or ""),
                            1 if item.get("has_claude_md") else 0,
                            1 if item.get("has_agents_md") else 0,
                            now,
                            now,
                        ),
                    )
                    added += 1
            conn.commit()
        return {"added": added, "updated": updated}

    def create_task(self, project_id: str, data: dict[str, Any]) -> dict[str, Any]:
        if not self.get_project(project_id):
            raise KeyError("项目不存在")
        title = str(data.get("title") or "").strip()
        if not title:
            raise ValueError("任务标题不能为空")
        status = str(data.get("status") or "todo")
        if status not in TASK_STATUSES:
            raise ValueError(f"无效任务状态: {status}")
        priority = str(data.get("priority") or "medium")
        if priority not in PRIORITIES:
            raise ValueError(f"无效优先级: {priority}")
        now = int(time.time())
        tid = f"task_{uuid.uuid4().hex[:10]}"
        with contextlib.closing(self._connect()) as conn:
            conn.execute(
                """
                INSERT INTO tasks (id, project_id, title, status, priority, due_date, notes, source_signal_uid, created_at, updated_at)
                VALUES (?,?,?,?,?,?,?,?,?,?)
                """,
                (
                    tid,
                    project_id,
                    title,
                    status,
                    priority,
                    str(data.get("due_date") or ""),
                    str(data.get("notes") or ""),
                    str(data.get("source_signal_uid") or ""),
                    now,
                    now,
                ),
            )
            conn.execute("UPDATE projects SET updated_at=? WHERE id=?", (now, project_id))
            conn.commit()
            row = conn.execute("SELECT * FROM tasks WHERE id=?", (tid,)).fetchone()
            return dict(row)

    def update_task(self, task_id: str, patch: dict[str, Any]) -> dict[str, Any]:
        with contextlib.closing(self._connect()) as conn:
            row = conn.execute("SELECT * FROM tasks WHERE id=?", (task_id,)).fetchone()
            if not row:
                raise KeyError("任务不存在")
            status = str(patch.get("status", row["status"]))
            if status not in TASK_STATUSES:
                raise ValueError(f"无效任务状态: {status}")
            priority = str(patch.get("priority", row["priority"]))
            if priority not in PRIORITIES:
                raise ValueError(f"无效优先级: {priority}")
            now = int(time.time())
            conn.execute(
                "UPDATE tasks SET title=?, status=?, priority=?, due_date=?, notes=?, updated_at=? WHERE id=?",
                (
                    str(patch.get("title", row["title"])).strip() or row["title"],
                    status,
                    priority,
                    str(patch.get("due_date", row["due_date"]) or ""),
                    str(patch.get("notes", row["notes"]) or ""),
                    now,
                    task_id,
                ),
            )
            conn.execute("UPDATE projects SET updated_at=? WHERE id=?", (now, row["project_id"]))
            conn.commit()
            updated = conn.execute("SELECT * FROM tasks WHERE id=?", (task_id,)).fetchone()
            return dict(updated)

    def delete_task(self, task_id: str) -> bool:
        with contextlib.closing(self._connect()) as conn:
            cur = conn.execute("DELETE FROM tasks WHERE id=?", (task_id,))
            conn.commit()
            return cur.rowcount > 0

    def get_signal_actions(self) -> dict[str, dict[str, Any]]:
        with contextlib.closing(self._connect()) as conn:
            rows = conn.execute("SELECT * FROM signal_actions").fetchall()
        return {r["uid"]: dict(r) for r in rows}

    def record_signal_action(self, uid: str, action: str, task_id: str = "") -> dict[str, Any]:
        if action not in ("promoted", "reviewed", "dismissed", "pending"):
            raise ValueError("action 必须为 promoted / reviewed / dismissed / pending")
        now = int(time.time())
        with contextlib.closing(self._connect()) as conn:
            conn.execute(
                """
                INSERT INTO signal_actions (uid, action, task_id, updated_at)
                VALUES (?,?,?,?)
                ON CONFLICT(uid) DO UPDATE SET action=excluded.action, task_id=excluded.task_id, updated_at=excluded.updated_at
                """,
                (uid, action, task_id, now),
            )
            conn.commit()
        return {"uid": uid, "action": action, "task_id": task_id, "updated_at": now}

    def build_launch_prompt(self, project_id: str, related_signals: list[dict[str, Any]] | None = None) -> str:
        proj = self.get_project(project_id)
        if not proj:
            raise KeyError("项目不存在")
        open_tasks = [t for t in proj["tasks"] if t["status"] != "done"]
        task_lines = "\n".join(
            f"- [{t['status']}] ({t['priority']}) {t['title']}" + (f" · DDL {t['due_date']}" if t["due_date"] else "")
            for t in open_tasks[:8]
        ) or "- 暂无未完成任务，先核对最新代码与计划再定义下一步。"
        signal_lines = "\n".join(
            f"- [{s.get('kind')}] ({s.get('group')} · {s.get('sender')} · {s.get('sent_at_text')}): {s.get('excerpt')}"
            for s in (related_signals or [])[:5]
        )
        prompt_parts = [
            f"你现在接手项目「{proj['name']}」，请按 prompt-craft 规范执行：",
            "",
            "## 背景与当前状态",
            f"- 仓库路径：{proj['repo_path'] or '（未绑定本地目录）'}",
            f"- 看板状态：{proj['status']} · 优先级：{proj['priority']}" + (f" · 截止日期：{proj['due_date']}" if proj["due_date"] else ""),
            f"- Git 分支：{proj['git_branch'] or '未知'}（未提交变更：{proj['git_dirty']} 个文件）",
            f"- Claude 会话数：{proj['claude_sessions']} · 最近活跃：{proj['claude_last_active'] or '无'}",
            f"- 项目备注：{proj['notes'] or '无'}",
            "",
            "## 当前未完成任务",
            task_lines,
        ]
        if signal_lines:
            prompt_parts.extend(["", "## 关联微信群最新信号（待处理）", signal_lines])
        prompt_parts.extend(
            [
                "",
                "## 执行约束与验收标准",
                "1. 先只读核查项目文档、Git 状态和现有测试，不猜测未读代码。",
                "2. 如遇到范围/架构歧义，先列出关键决策点与推荐选项再动手。",
                "3. 每次代码改动必须附带可复现的验证命令与实际输出结果。",
            ]
        )
        return "\n".join(prompt_parts)
