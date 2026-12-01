"""Zero-dependency HTTP server and REST API for Claude Command Board."""

from __future__ import annotations

import json
import mimetypes
import os
import urllib.parse
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

from . import scanners
from .store import BoardStore

STATIC_DIR = Path(__file__).resolve().parent / "static"


class BoardApp:
    """Application controller holding store, scan settings, and cached scan artifacts."""

    def __init__(
        self,
        *,
        db_path: Path,
        workspace_dirs: list[Path],
        claude_dir: Path,
        wechat_signals_path: Path | None = None,
        demo: bool = False,
    ) -> None:
        self.store = BoardStore(db_path)
        self.workspace_dirs = workspace_dirs
        self.claude_dir = claude_dir
        self.wechat_signals_path = wechat_signals_path
        self.demo = demo
        self.plans: list[dict[str, Any]] = []
        self.claude_tasks: list[dict[str, Any]] = []
        self.signals_bundle: dict[str, Any] = {"enabled": False, "health": "未接入", "items": []}
        self.rescan()

    def rescan(self) -> dict[str, Any]:
        if self.demo:
            dataset = scanners.build_demo_dataset()
            if not self.store.list_projects():
                for p in dataset["projects"]:
                    self.store.create_project(p)
                for pid, title, status, prio, due in dataset["tasks"]:
                    self.store.create_task(pid, {"title": title, "status": status, "priority": prio, "due_date": due})
            self.plans = dataset["plans"]
            self.claude_tasks = dataset["claude_tasks"]
            self.signals_bundle = dataset["signals"]
            return {"mode": "demo", "added": 0, "updated": len(dataset["projects"]), "plans": len(self.plans)}

        scanned = scanners.scan_workspaces(self.workspace_dirs, self.claude_dir)
        summary = self.store.upsert_discovered_projects(scanned["projects"])
        self.plans = scanned["plans"]
        self.claude_tasks = scanned["claude_tasks"]
        self.signals_bundle = scanners.load_wechat_signals(self.wechat_signals_path)
        return {"mode": "live", **summary, "plans": len(self.plans), "claude_tasks": len(self.claude_tasks)}

    def _annotated_signals(self) -> dict[str, Any]:
        actions = self.store.get_signal_actions()
        items = []
        for raw in self.signals_bundle.get("items", []):
            item = dict(raw)
            act = actions.get(item["uid"])
            if act:
                item["board_action"] = act["action"]
                item["linked_task_id"] = act["task_id"]
            else:
                item["board_action"] = "pending"
                item["linked_task_id"] = ""
            items.append(item)
        return {**self.signals_bundle, "items": items}

    def get_dashboard(self) -> dict[str, Any]:
        projects = self.store.list_projects()
        signals = self._annotated_signals()
        pending_signals = sum(1 for s in signals["items"] if s.get("board_action") == "pending")
        return {
            "mode": "demo" if self.demo else "live",
            "stats": {
                "total_projects": len(projects),
                "active_projects": sum(1 for p in projects if p["status"] == "active"),
                "blocked_projects": sum(1 for p in projects if p["status"] == "blocked"),
                "open_tasks": sum(p["open_tasks"] for p in projects),
                "dirty_repos": sum(1 for p in projects if p["git_dirty"] > 0),
                "pending_signals": pending_signals,
                "plans_count": len(self.plans),
            },
            "projects": projects,
            "plans": self.plans,
            "claude_tasks": self.claude_tasks,
            "signals": signals,
        }

    def promote_signal(self, uid: str, project_id: str, title: str | None = None, priority: str = "high") -> dict[str, Any]:
        signal = next((s for s in self.signals_bundle.get("items", []) if s["uid"] == uid), None)
        if not signal:
            raise KeyError("未找到对应微信信号")
        task_title = (title or "").strip() or f"[{signal.get('kind', '微信信号')}] {signal.get('excerpt', '')[:60]}"
        notes = (
            f"来源群：{signal.get('group', '')}\n"
            f"发言人：{signal.get('sender', '')}\n"
            f"时间：{signal.get('sent_at_text', '')}\n"
            f"原文：{signal.get('excerpt', '')}"
        )
        task = self.store.create_task(
            project_id,
            {"title": task_title, "status": "todo", "priority": priority, "notes": notes, "source_signal_uid": uid},
        )
        self.store.record_signal_action(uid, "promoted", task["id"])
        return {"task": task, "uid": uid}

    def build_project_prompt(self, project_id: str) -> dict[str, Any]:
        proj = self.store.get_project(project_id)
        if not proj:
            raise KeyError("项目不存在")
        pending = [s for s in self._annotated_signals()["items"] if s.get("board_action") == "pending"]
        matched = [
            s
            for s in pending
            if proj["name"].lower() in (s.get("project", "") + " " + s.get("group", "")).lower()
        ]
        prompt = self.store.build_launch_prompt(project_id, matched or pending[:3])
        return {"project_id": project_id, "prompt": prompt}

    def resolve_wechat_board_html(self) -> str | None:
        """Locate board.html / 看板.html next to wechat_signals_path, or render fallback HTML."""
        if self.wechat_signals_path:
            base = self.wechat_signals_path.expanduser().resolve()
            folder = base if base.is_dir() else base.parent
            for candidate in (folder / "board.html", folder / "看板.html"):
                if candidate.is_file():
                    return candidate.read_text(encoding="utf-8")
        return None

    def export_offline_html(self, out_path: Path) -> Path:
        """Export a self-contained single-file HTML snapshot with inlined CSS, JS, and current dashboard data."""
        html_src = (STATIC_DIR / "index.html").read_text(encoding="utf-8")
        css_src = (STATIC_DIR / "app.css").read_text(encoding="utf-8")
        js_src = (STATIC_DIR / "app.js").read_text(encoding="utf-8")
        snapshot_json = json.dumps(self.get_dashboard(), ensure_ascii=False).replace("</", "<\\/")
        bundled = html_src.replace(
            '<link rel="stylesheet" href="./app.css" />',
            f"<style>\n{css_src}\n</style>",
        ).replace(
            '<script src="./app.js"></script>',
            f"<script>window.__BOOTSTRAP_DATA__ = {snapshot_json};</script>\n<script>\n{js_src}\n</script>",
        )
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(bundled, encoding="utf-8")
        return out_path


def make_handler(app: BoardApp):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, fmt: str, *args: Any) -> None:  # pragma: no cover
            if os.environ.get("CLAUDE_BOARD_VERBOSE"):
                super().log_message(fmt, *args)

        def _send_json(self, payload: Any, status: int = HTTPStatus.OK) -> None:
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def _read_json(self) -> dict[str, Any]:
            length = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(length) if length > 0 else b"{}"
            data = json.loads(raw.decode("utf-8"))
            if not isinstance(data, dict):
                raise ValueError("请求体必须是 JSON 对象")
            return data

        def _serve_static(self, rel_path: str) -> None:
            clean = rel_path.lstrip("/") or "index.html"
            target = (STATIC_DIR / clean).resolve()
            if not target.is_relative_to(STATIC_DIR.resolve()) or not target.is_file():
                self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)
                return
            ctype, _ = mimetypes.guess_type(str(target))
            data = target.read_bytes()
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", (ctype or "application/octet-stream") + ("; charset=utf-8" if (ctype or "").startswith("text/") or (ctype or "").endswith("javascript") else ""))
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self) -> None:  # noqa: N802
            parsed = urllib.parse.urlparse(self.path)
            path = parsed.path
            try:
                if path == "/api/health":
                    self._send_json({"ok": True, "mode": "demo" if app.demo else "live"})
                    return
                if path == "/api/dashboard":
                    self._send_json(app.get_dashboard())
                    return
                if path in ("/wechat", "/wechat/"):
                    html_text = app.resolve_wechat_board_html()
                    if html_text is None:
                        self._send_json(
                            {"error": "WeChat board HTML not found; pass --wechat-signals pointing to a directory with board.html or 看板.html"},
                            HTTPStatus.NOT_FOUND,
                        )
                        return
                    data = html_text.encode("utf-8")
                    self.send_response(HTTPStatus.OK)
                    self.send_header("Content-Type", "text/html; charset=utf-8")
                    self.send_header("Content-Length", str(len(data)))
                    self.send_header("Cache-Control", "no-store")
                    self.end_headers()
                    self.wfile.write(data)
                    return
                if path.startswith("/api/projects/") and path.endswith("/prompt"):
                    pid = path[len("/api/projects/") : -len("/prompt")].strip("/")
                    self._send_json(app.build_project_prompt(pid))
                    return
                if path.startswith("/api/"):
                    self._send_json({"error": "Unknown endpoint"}, HTTPStatus.NOT_FOUND)
                    return
                self._serve_static("index.html" if path == "/" else path)
            except KeyError as exc:
                self._send_json({"error": str(exc)}, HTTPStatus.NOT_FOUND)
            except Exception as exc:  # pragma: no cover
                self._send_json({"error": str(exc)}, HTTPStatus.INTERNAL_SERVER_ERROR)

        def do_POST(self) -> None:  # noqa: N802
            path = urllib.parse.urlparse(self.path).path
            try:
                if path == "/api/rescan":
                    self._send_json(app.rescan())
                    return
                if path == "/api/projects":
                    body = self._read_json()
                    self._send_json(app.store.create_project(body), HTTPStatus.CREATED)
                    return
                if path.startswith("/api/projects/") and path.endswith("/tasks"):
                    pid = path[len("/api/projects/") : -len("/tasks")].strip("/")
                    body = self._read_json()
                    self._send_json(app.store.create_task(pid, body), HTTPStatus.CREATED)
                    return
                if path == "/api/signals/promote":
                    body = self._read_json()
                    res = app.promote_signal(
                        str(body.get("uid") or ""),
                        str(body.get("project_id") or ""),
                        title=body.get("title"),
                        priority=str(body.get("priority") or "high"),
                    )
                    self._send_json(res, HTTPStatus.CREATED)
                    return
                if path == "/api/signals/dismiss":
                    body = self._read_json()
                    uid = str(body.get("uid") or "")
                    self._send_json(app.store.record_signal_action(uid, "dismissed"))
                    return
                self._send_json({"error": "Unknown endpoint"}, HTTPStatus.NOT_FOUND)
            except KeyError as exc:
                self._send_json({"error": str(exc)}, HTTPStatus.NOT_FOUND)
            except (ValueError, json.JSONDecodeError) as exc:
                self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)

        def do_PATCH(self) -> None:  # noqa: N802
            path = urllib.parse.urlparse(self.path).path
            try:
                body = self._read_json()
                if path.startswith("/api/projects/"):
                    pid = path[len("/api/projects/") :].strip("/")
                    self._send_json(app.store.update_project(pid, body))
                    return
                if path.startswith("/api/tasks/"):
                    tid = path[len("/api/tasks/") :].strip("/")
                    self._send_json(app.store.update_task(tid, body))
                    return
                self._send_json({"error": "Unknown endpoint"}, HTTPStatus.NOT_FOUND)
            except KeyError as exc:
                self._send_json({"error": str(exc)}, HTTPStatus.NOT_FOUND)
            except (ValueError, json.JSONDecodeError) as exc:
                self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)

        def do_DELETE(self) -> None:  # noqa: N802
            path = urllib.parse.urlparse(self.path).path
            if path.startswith("/api/projects/"):
                pid = path[len("/api/projects/") :].strip("/")
                deleted = app.store.delete_project(pid)
                self._send_json({"deleted": deleted}, HTTPStatus.OK if deleted else HTTPStatus.NOT_FOUND)
                return
            if path.startswith("/api/tasks/"):
                tid = path[len("/api/tasks/") :].strip("/")
                deleted = app.store.delete_task(tid)
                self._send_json({"deleted": deleted}, HTTPStatus.OK if deleted else HTTPStatus.NOT_FOUND)
                return
            self._send_json({"error": "Unknown endpoint"}, HTTPStatus.NOT_FOUND)

    return Handler


def create_server(app: BoardApp, host: str = "127.0.0.1", port: int = 8765) -> ThreadingHTTPServer:
    return ThreadingHTTPServer((host, port), make_handler(app))
