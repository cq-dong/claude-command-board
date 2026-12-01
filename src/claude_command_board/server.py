"""Zero-dependency HTTP server and REST API for Claude Command Board."""

from __future__ import annotations

import json
import mimetypes
import os
import subprocess
import sys
import tempfile
import time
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

    def _wechat_root(self) -> Path | None:
        if not self.wechat_signals_path:
            return None
        p = self.wechat_signals_path.expanduser().resolve()
        return p if p.is_dir() else p.parent

    def _wechat_python_and_env(self, root: Path) -> tuple[str, dict[str, str]]:
        env = dict(os.environ)
        kit_candidates = [
            os.environ.get("WECHAT_SYNC_KIT_SRC"),
            str(Path(__file__).resolve().parents[3] / "wechat-sync-kit" / "src"),
        ]
        extra_paths = [p for p in kit_candidates if p and Path(p).is_dir()]
        if extra_paths:
            prev = env.get("PYTHONPATH", "")
            env["PYTHONPATH"] = os.pathsep.join(extra_paths + ([prev] if prev else []))
        venv_py = root / "runtime" / "venv" / "bin" / "python"
        py_bin = str(venv_py) if venv_py.is_file() else sys.executable
        return py_bin, env

    def get_wechat_groups(self) -> dict[str, Any]:
        if self.demo:
            tracked = [
                {"id": p["group_id"], "group": p["group"], "project": p["project"]}
                for p in self.signals_bundle.get("projects", [])
            ]
            return {"root": "demo://", "tracked": tracked, "rooms": self.signals_bundle.get("rooms_cache", [])}
        root = self._wechat_root()
        if not root:
            return {"root": "", "tracked": [], "rooms": []}
        tracked: list[dict[str, str]] = []
        cfg = root / "projects.json"
        if cfg.is_file():
            try:
                tracked = json.loads(cfg.read_text(encoding="utf-8"))
            except (OSError, json.JSONDecodeError):
                tracked = []
        rooms: list[dict[str, Any]] = []
        cache_path = root / "rooms_cache.json"
        if cache_path.is_file():
            try:
                rooms = json.loads(cache_path.read_text(encoding="utf-8")).get("rooms", [])
            except (OSError, json.JSONDecodeError):
                rooms = []
        return {"root": str(root), "tracked": tracked, "rooms": rooms}

    def save_wechat_groups(self, groups: list[dict[str, Any]]) -> dict[str, Any]:
        cleaned = [
            {
                "id": str(g["id"]).strip(),
                "group": str(g.get("group") or g["id"]).strip(),
                "project": str(g.get("project") or "全部微信群").strip(),
            }
            for g in groups
            if isinstance(g, dict) and str(g.get("id") or "").strip()
        ]
        if self.demo:
            self.signals_bundle["projects"] = [
                {
                    "project": g["project"],
                    "group": g["group"],
                    "group_id": g["id"],
                    "message_count": next((r.get("message_count", 0) for r in self.signals_bundle.get("rooms_cache", []) if r["id"] == g["id"]), 0),
                    "candidate_count": sum(1 for it in self.signals_bundle.get("items", []) if it.get("group_id") == g["id"]),
                    "latest_text": "刚刚",
                }
                for g in cleaned
            ]
            return {"saved": len(cleaned), "mode": "demo"}
        root = self._wechat_root()
        if not root:
            raise ValueError("未配置微信信号目录 (--wechat-signals)")
        root.mkdir(parents=True, exist_ok=True)
        target = root / "projects.json"
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=root, delete=False) as tf:
            tf.write(json.dumps(cleaned, ensure_ascii=False, indent=2) + "\n")
            tmp_path = Path(tf.name)
        os.chmod(tmp_path, 0o600)
        os.replace(tmp_path, target)
        self.signals_bundle = scanners.load_wechat_signals(self.wechat_signals_path)
        return {"saved": len(cleaned), "path": str(target)}

    def discover_wechat_groups(self, days: int = 30) -> dict[str, Any]:
        if self.demo:
            rooms = self.signals_bundle.get("rooms_cache", [])
            return {"count": len(rooms), "rooms": rooms, "mode": "demo"}
        root = self._wechat_root()
        if not root:
            raise ValueError("未配置微信信号目录 (--wechat-signals)")
        py_bin, env = self._wechat_python_and_env(root)
        cmd = [py_bin, "-m", "wechat_sync_kit.cli", "--root", str(root), "discover-groups", "--days", str(days)]
        proc = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=180, check=False)
        if proc.returncode != 0:
            raise RuntimeError((proc.stderr or proc.stdout or "discover-groups 执行失败").strip()[-400:])
        data = json.loads(proc.stdout)
        self.signals_bundle = scanners.load_wechat_signals(self.wechat_signals_path)
        return data

    def refresh_wechat(self, *, days: int = 7, track_all: bool = False) -> dict[str, Any]:
        if self.demo:
            if track_all:
                rooms = self.signals_bundle.get("rooms_cache", [])
                self.save_wechat_groups([{"id": r["id"], "group": r["group"], "project": "全部微信群"} for r in rooms])
            return {"ok": True, "mode": "demo", "track_all": track_all, "groups": len(self.signals_bundle.get("projects", []))}
        root = self._wechat_root()
        if not root:
            raise ValueError("未配置微信信号目录 (--wechat-signals)")
        py_bin, env = self._wechat_python_and_env(root)
        cmd = [py_bin, "-m", "wechat_sync_kit.cli", "--root", str(root), "refresh", "--days", str(days)]
        if track_all:
            cmd.append("--track-all")
        proc = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=240, check=False)
        if proc.returncode != 0:
            raise RuntimeError((proc.stderr or proc.stdout or "微信刷新失败").strip()[-400:])
        res = json.loads(proc.stdout)
        # Keep legacy 看板.html in sync if present
        board_html = root / "board.html"
        legacy_html = root / "看板.html"
        if board_html.is_file() and legacy_html.exists():
            legacy_html.write_text(board_html.read_text(encoding="utf-8"), encoding="utf-8")
        self.signals_bundle = scanners.load_wechat_signals(self.wechat_signals_path)
        return res

    def _load_wechat_tracker(self):
        kit_src = os.environ.get("WECHAT_SYNC_KIT_SRC")
        if kit_src and Path(kit_src).is_dir() and kit_src not in sys.path:
            sys.path.insert(0, kit_src)
        from wechat_sync_kit import tracker as wx_tracker
        return wx_tracker

    def upsert_wechat_event(self, payload: dict[str, Any]) -> dict[str, Any]:
        title = str(payload.get("title") or "").strip()
        if not title:
            raise ValueError("事件标题不能为空")
        group_id = str(payload.get("group_id") or "").strip()
        if not group_id:
            raise ValueError("必须指定所属微信群 group_id")
        event_id = str(payload.get("event_id") or "").strip() or f"ev_{int(time.time())}"
        if self.demo:
            ev = {
                "event_id": event_id,
                "group_id": group_id,
                "group": str(payload.get("group") or group_id),
                "project": str(payload.get("project") or "演示项目"),
                "title": title,
                "category": str(payload.get("category") or "进展追踪"),
                "status": str(payload.get("status") or "action_needed"),
                "priority": str(payload.get("priority") or "medium"),
                "relevance": str(payload.get("relevance") or "高相关"),
                "owner": str(payload.get("owner") or ""),
                "due_text": str(payload.get("due_text") or ""),
                "summary": str(payload.get("summary") or ""),
                "next_action": str(payload.get("next_action") or ""),
                "timeline": payload.get("timeline") or [],
            }
            self.signals_bundle.setdefault("events", []).insert(0, ev)
            return {"ok": True, "event": ev}
        root = self._wechat_root()
        if not root:
            raise ValueError("未配置微信信号目录")
        wx_tracker = self._load_wechat_tracker()
        res = wx_tracker.upsert_tracked_event(
            root,
            event_id=event_id,
            group_id=group_id,
            project=str(payload.get("project") or ""),
            title=title,
            category=str(payload.get("category") or "进展追踪"),
            status=str(payload.get("status") or "tracking"),
            priority=str(payload.get("priority") or "medium"),
            relevance=str(payload.get("relevance") or "中相关"),
            owner=str(payload.get("owner") or ""),
            due_text=str(payload.get("due_text") or ""),
            summary=str(payload.get("summary") or ""),
            next_action=str(payload.get("next_action") or ""),
            timeline=payload.get("timeline") or [],
            source="manual",
        )
        wx_tracker.rebuild_outputs_from_db(root)
        self.signals_bundle = scanners.load_wechat_signals(self.wechat_signals_path)
        return res

    def update_wechat_event(self, event_id: str, payload: dict[str, Any]) -> dict[str, Any]:
        if self.demo:
            for ev in self.signals_bundle.get("events", []):
                if ev.get("event_id") == event_id:
                    if payload.get("status"):
                        ev["status"] = payload["status"]
                    if payload.get("next_action") is not None:
                        ev["next_action"] = payload["next_action"]
                    if payload.get("note"):
                        ev.setdefault("timeline", []).append({"time": "刚刚", "text": f"[跟进] {payload['note']}"})
                    return {"ok": True, "event_id": event_id, "status": ev["status"]}
            raise KeyError(f"事件不存在: {event_id}")
        root = self._wechat_root()
        if not root:
            raise ValueError("未配置微信信号目录")
        wx_tracker = self._load_wechat_tracker()
        res = wx_tracker.update_tracked_event_status(
            root,
            event_id,
            status=payload.get("status"),
            next_action=payload.get("next_action"),
            note=payload.get("note"),
        )
        wx_tracker.rebuild_outputs_from_db(root)
        self.signals_bundle = scanners.load_wechat_signals(self.wechat_signals_path)
        return res

    def promote_wechat_event(self, event_id: str, project_id: str) -> dict[str, Any]:
        target_ev = None
        for ev in self.signals_bundle.get("events", []):
            if ev.get("event_id") == event_id:
                target_ev = ev
                break
        if not target_ev:
            raise KeyError(f"事件不存在: {event_id}")
        title = f"[微信事件·{target_ev.get('group', '')}] {target_ev.get('title', '')}"
        task = self.store.create_task(
            project_id,
            {
                "title": title[:140],
                "priority": target_ev.get("priority") or "high",
                "status": "todo",
                "source_signal_uid": f"event:{event_id}",
            },
        )
        try:
            self.update_wechat_event(event_id, {"note": f"已转为项目任务 ({project_id})"})
        except Exception:
            pass
        return {"task": task}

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
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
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
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)

        def do_OPTIONS(self) -> None:  # noqa: N802
            self.send_response(HTTPStatus.NO_CONTENT)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.end_headers()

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
                if path == "/api/wechat/groups":
                    self._send_json(app.get_wechat_groups())
                    return
                if path in ("/wechat", "/wechat/"):
                    self.send_response(HTTPStatus.FOUND)
                    self.send_header("Location", "/?view=signals")
                    self.end_headers()
                    return
                if path == "/wechat/static":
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
                if path == "/api/signals/status":
                    body = self._read_json()
                    uid = str(body.get("uid") or "")
                    action = str(body.get("action") or "reviewed")
                    self._send_json(app.store.record_signal_action(uid, action))
                    return
                if path == "/api/wechat/discover":
                    body = self._read_json()
                    days = int(body.get("days", 30))
                    self._send_json(app.discover_wechat_groups(days=days))
                    return
                if path == "/api/wechat/refresh":
                    body = self._read_json()
                    days = int(body.get("days", 7))
                    track_all = bool(body.get("track_all", False))
                    self._send_json(app.refresh_wechat(days=days, track_all=track_all))
                    return
                if path == "/api/wechat/events":
                    body = self._read_json()
                    self._send_json(app.upsert_wechat_event(body), HTTPStatus.CREATED)
                    return
                if path == "/api/wechat/events/promote":
                    body = self._read_json()
                    self._send_json(
                        app.promote_wechat_event(str(body.get("event_id") or ""), str(body.get("project_id") or "")),
                        HTTPStatus.CREATED,
                    )
                    return
                self._send_json({"error": "Unknown endpoint"}, HTTPStatus.NOT_FOUND)
            except KeyError as exc:
                self._send_json({"error": str(exc)}, HTTPStatus.NOT_FOUND)
            except (ValueError, json.JSONDecodeError) as exc:
                self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
            except RuntimeError as exc:
                self._send_json({"error": str(exc)}, HTTPStatus.INTERNAL_SERVER_ERROR)

        def do_PUT(self) -> None:  # noqa: N802
            path = urllib.parse.urlparse(self.path).path
            try:
                body = self._read_json()
                if path == "/api/wechat/groups":
                    groups = body.get("groups")
                    if not isinstance(groups, list):
                        raise ValueError("groups 必须是数组")
                    self._send_json(app.save_wechat_groups(groups))
                    return
                self._send_json({"error": "Unknown endpoint"}, HTTPStatus.NOT_FOUND)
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
                if path.startswith("/api/wechat/events/"):
                    eid = urllib.parse.unquote(path[len("/api/wechat/events/") :].strip("/"))
                    self._send_json(app.update_wechat_event(eid, body))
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
