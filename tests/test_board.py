"""Unit and HTTP API integration tests for claude-command-board."""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import threading
import unittest
import urllib.request
from pathlib import Path

SRC_DIR = Path(__file__).resolve().parents[1] / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from claude_command_board.server import BoardApp, create_server  # noqa: E402


def http_json(url: str, method: str = "GET", payload: dict | None = None) -> tuple[int, dict]:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=5) as resp:
        return resp.status, json.loads(resp.read().decode("utf-8"))


class ClaudeCommandBoardTests(unittest.TestCase):
    def test_scan_synthetic_claude_git_and_wechat_signals(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            ws = root / "workspace"
            repo = ws / "demo-service"
            repo.mkdir(parents=True)
            (repo / "CLAUDE.md").write_text("# Demo\n", encoding="utf-8")
            subprocess.run(["git", "init", "-b", "main", str(repo)], check=True, capture_output=True)
            subprocess.run(["git", "-C", str(repo), "config", "user.email", "demo@example.com"], check=True)
            subprocess.run(["git", "-C", str(repo), "config", "user.name", "Demo"], check=True)
            subprocess.run(["git", "-C", str(repo), "add", "CLAUDE.md"], check=True)
            subprocess.run(["git", "-C", str(repo), "commit", "-m", "init"], check=True, capture_output=True)
            (repo / "dirty.txt").write_text("untracked\n", encoding="utf-8")

            claude_dir = root / ".claude"
            sess_dir = claude_dir / "projects" / "demo-service"
            sess_dir.mkdir(parents=True)
            temp_noise_dir = claude_dir / "projects" / "claude-temp-noise-123"
            temp_noise_dir.mkdir(parents=True)
            (temp_noise_dir / "n1.jsonl").write_text(
                json.dumps({"cwd": str(root / "claude-temp-noise-123"), "type": "user", "message": {"content": "临时目录"}}) + "\n",
                encoding="utf-8",
            )
            session_lines = [
                {
                    "cwd": str(repo.resolve()),
                    "gitBranch": "main",
                    "type": "user",
                    "message": {"content": "帮我重构支付回调接口并补单测，不要泄露 sk-secret1234567890abcdef"},
                },
                {
                    "type": "assistant",
                    "message": {
                        "content": [
                            {"type": "tool_use", "name": "Edit", "input": {"file_path": str(repo / "src" / "callback.py")}},
                            {"type": "text", "text": "已完成回调重构并补充 3 条回归单测，全部通过。"},
                        ]
                    },
                },
            ]
            (sess_dir / "s1.jsonl").write_text(
                "\n".join(json.dumps(x, ensure_ascii=False) for x in session_lines) + "\n",
                encoding="utf-8",
            )
            plans_dir = claude_dir / "plans"
            plans_dir.mkdir(parents=True)
            (plans_dir / "plan-a.md").write_text("# Demo Plan\n", encoding="utf-8")

            signals_path = root / "signals.json"
            signals_path.write_text(
                json.dumps(
                    {
                        "health": "可用",
                        "items": [
                            {
                                "uid": "10000000001@chatroom:message_0.db:1",
                                "project": "demo-service",
                                "group": "研发群",
                                "kind": "风险或变更候选",
                                "sender": "林产品",
                                "sent_at_text": "2026-12-01 10:00:00",
                                "excerpt": "支付回调接口阻塞了，需要排查。",
                            }
                        ],
                    },
                    ensure_ascii=False,
                ),
                encoding="utf-8",
            )

            app = BoardApp(
                db_path=root / "board.db",
                workspace_dirs=[ws],
                claude_dir=claude_dir,
                wechat_signals_path=signals_path,
                demo=False,
            )
            dash = app.get_dashboard()
            self.assertEqual(dash["stats"]["total_projects"], 1)
            proj = dash["projects"][0]
            self.assertEqual(proj["name"], "demo-service")
            self.assertEqual(proj["claude_sessions"], 1)
            self.assertEqual(proj["git_dirty"], 1)
            self.assertTrue(proj["has_claude_md"])
            digest = proj["chat_digest"]
            self.assertNotIn("sk-secret1234567890abcdef", digest["latest_ask"])
            self.assertIn("[已脱敏]", digest["latest_ask"])
            self.assertIn("src/callback.py", digest["touched_files"])
            self.assertGreaterEqual(len(digest["sessions"]), 1)
            self.assertEqual(len(digest["sessions"][0]["exchanges"]), 1)
            self.assertIn("已完成回调重构", digest["sessions"][0]["exchanges"][0]["reply"])
            self.assertEqual(len(digest["recent_commits"]), 1)
            self.assertEqual(digest["recent_commits"][0]["message"], "init")
            self.assertTrue(any("dirty.txt" in item for item in digest["dirty_files"]))
            self.assertEqual(dash["stats"]["plans_count"], 1)
            self.assertEqual(dash["stats"]["pending_signals"], 1)

            promoted = app.promote_signal("10000000001@chatroom:message_0.db:1", proj["id"])
            self.assertEqual(promoted["task"]["project_id"], proj["id"])
            self.assertEqual(app.get_dashboard()["stats"]["pending_signals"], 0)

            (root / "board.html").write_text("<html><body>WeChat Board OK</body></html>", encoding="utf-8")
            self.assertIn("WeChat Board OK", app.resolve_wechat_board_html() or "")

    def test_demo_http_api_crud_and_prompt(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            app = BoardApp(
                db_path=Path(tmp) / "board.db",
                workspace_dirs=[],
                claude_dir=Path(tmp) / ".claude",
                demo=True,
            )
            httpd = create_server(app, host="127.0.0.1", port=0)
            port = httpd.server_address[1]
            thread = threading.Thread(target=httpd.serve_forever, daemon=True)
            thread.start()
            try:
                base = f"http://127.0.0.1:{port}"
                with urllib.request.urlopen(f"{base}/", timeout=5) as resp:
                    html = resp.read().decode("utf-8")
                    self.assertIn("Claude", html)
                    self.assertIn("view-container", html)

                code, dash = http_json(f"{base}/api/dashboard")
                self.assertEqual(code, 200)
                self.assertEqual(dash["mode"], "demo")
                self.assertGreaterEqual(dash["stats"]["total_projects"], 4)

                code, created = http_json(
                    f"{base}/api/projects",
                    method="POST",
                    payload={"name": "api-test-proj", "status": "active", "priority": "high", "tags": ["Test"]},
                )
                self.assertEqual(code, 201)
                pid = created["id"]

                code, task = http_json(
                    f"{base}/api/projects/{pid}/tasks",
                    method="POST",
                    payload={"title": "完成接口回归测试", "priority": "high"},
                )
                self.assertEqual(code, 201)

                code, patched_task = http_json(
                    f"{base}/api/tasks/{task['id']}",
                    method="PATCH",
                    payload={"status": "done"},
                )
                self.assertEqual(code, 200)
                self.assertEqual(patched_task["status"], "done")

                code, prompt_resp = http_json(f"{base}/api/projects/{pid}/prompt")
                self.assertEqual(code, 200)
                self.assertIn("api-test-proj", prompt_resp["prompt"])
                self.assertIn("还没做完", prompt_resp["prompt"])

                code, deleted = http_json(f"{base}/api/projects/{pid}", method="DELETE")
                self.assertEqual(code, 200)
                self.assertTrue(deleted["deleted"])

                code, wg = http_json(f"{base}/api/wechat/groups")
                self.assertEqual(code, 200)
                self.assertGreaterEqual(len(wg["tracked"]), 2)
                self.assertGreaterEqual(len(wg["rooms"]), 4)

                code, saved = http_json(
                    f"{base}/api/wechat/groups",
                    method="PUT",
                    payload={"groups": [{"id": r["id"], "group": r["group"], "project": "全部微信群"} for r in wg["rooms"]]},
                )
                self.assertEqual(code, 200)
                self.assertEqual(saved["saved"], len(wg["rooms"]))

                code, ref = http_json(f"{base}/api/wechat/refresh", method="POST", payload={"days": 7, "track_all": True})
                self.assertEqual(code, 200)
                self.assertTrue(ref["ok"])

                code, dash2 = http_json(f"{base}/api/dashboard")
                self.assertEqual(code, 200)
                self.assertGreaterEqual(len(dash2["signals"].get("events", [])), 2)
                ev_id = dash2["signals"]["events"][0]["event_id"]
                code, upd = http_json(
                    f"{base}/api/wechat/events/{ev_id}",
                    method="PATCH",
                    payload={"status": "resolved", "note": "测试跟进完成"},
                )
                self.assertEqual(code, 200)
                self.assertEqual(upd["status"], "resolved")

                code, prom = http_json(
                    f"{base}/api/wechat/events/promote",
                    method="POST",
                    payload={"event_id": ev_id, "project_id": dash2["projects"][0]["id"]},
                )
                self.assertEqual(code, 201)
                self.assertIn("微信事件", prom["task"]["title"])

                exported = app.export_offline_html(Path(tmp) / "offline.html")
                self.assertTrue(exported.exists())
                content = exported.read_text(encoding="utf-8")
                self.assertIn("window.__BOOTSTRAP_DATA__", content)
                self.assertNotIn('href="./app.css"', content)
            finally:
                httpd.shutdown()
                httpd.server_close()


if __name__ == "__main__":
    unittest.main()
