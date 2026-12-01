"""CLI entry point for Claude Command Board."""

from __future__ import annotations

import argparse
import os
import tempfile
import webbrowser
from pathlib import Path

from .server import BoardApp, create_server


def _default_wechat_signals() -> Path | None:
    env_val = os.environ.get("WECHAT_SIGNALS_PATH")
    if env_val:
        return Path(env_val).expanduser()
    candidates = [
        Path.home() / "Library" / "Application Support" / "WeChat Sync Kit" / "signals.json",
        Path.home() / "Library" / "Application Support" / "WeChat Project Pilot" / "project.db",
    ]
    for c in candidates:
        if c.exists():
            return c
    return None


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="claude-board",
        description="Local-first Claude project command center (Kanban + Claude Code sessions + Git + WeChat signals).",
    )
    parser.add_argument("--host", default="127.0.0.1", help="Bind host (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8765, help="Bind port (default: 8765)")
    parser.add_argument("--workspace", action="append", default=[], help="Local workspace directory to scan (repeatable)")
    parser.add_argument("--claude-dir", default=str(Path.home() / ".claude"), help="Path to ~/.claude directory")
    parser.add_argument("--wechat-signals", default=None, help="Path to wechat-sync-kit signals.json or project.db")
    parser.add_argument("--db", default=None, help="SQLite board.db path (default: ~/.claude-board/board.db)")
    parser.add_argument("--demo", action="store_true", help="Run with synthetic privacy-free demo data")
    parser.add_argument("--open", action="store_true", help="Open the board in the default browser on start")
    parser.add_argument("--export-html", default=None, help="Export a self-contained offline HTML board and exit")
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    if args.demo:
        db_path = Path(args.db).expanduser().resolve() if args.db else Path(tempfile.mkdtemp(prefix="claude-board-demo-")) / "board.db"
        ws_dirs: list[Path] = []
        wechat_path = None
    else:
        db_path = Path(args.db).expanduser().resolve() if args.db else (Path.home() / ".claude-board" / "board.db")
        ws_dirs = [Path(p).expanduser().resolve() for p in args.workspace] if args.workspace else []
        wechat_path = Path(args.wechat_signals).expanduser() if args.wechat_signals else _default_wechat_signals()

    app = BoardApp(
        db_path=db_path,
        workspace_dirs=ws_dirs,
        claude_dir=Path(args.claude_dir).expanduser().resolve(),
        wechat_signals_path=wechat_path,
        demo=args.demo,
    )
    if args.export_html:
        out = app.export_offline_html(Path(args.export_html).expanduser().resolve())
        print(f"Exported standalone offline board -> {out}")
        return 0
    httpd = create_server(app, host=args.host, port=args.port)
    url = f"http://{args.host}:{args.port}"
    print(f"Claude Command Board running at {url} (mode={'demo' if args.demo else 'live'})")
    if args.open:
        webbrowser.open(url)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    finally:
        httpd.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
