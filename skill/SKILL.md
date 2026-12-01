---
name: claude-command-board
description: 启动或管理本地 Claude 项目进展总控看板（claude-command-board），自动聚合 ~/.claude 对话脉络、Git 仓库动态、跨项目待办以及可选的 wechat-sync-kit 微信群讨论总结与事件追踪；支持浏览器实时访问与离线单文件 HTML 导出。触发词：打开工作看板、查看最近项目进展、导出项目看板、claude-board、刷新项目看板。
---

# claude-command-board 项目进展总控看板技能

本技能用于启动、刷新、查询和导出本地优先的 `claude-command-board` 项目总控台，把你的 `~/.claude/projects` 会话进展、本地 Git 仓库提交、待办事项以及 `wechat-sync-kit` 的微信群讨论总结和追踪事件聚合到一个界面里。

## 适用场景

- 启动本地实时看板（默认 `http://127.0.0.1:8765`）或零隐私演示模式（`--demo`）。
- 重新扫描 `~/.claude` 对话与本地工作区仓库，查看各项目「最近在干什么」、多轮问答脉络、修改文件和近期 commit。
- 查看或管理跨项目待办、微信群讨论总结、事件追踪，并一键生成「继续对话 Prompt」。
- 导出可离线在 Chrome 直接打开的单文件 HTML 快照（`--export-html`）。

## 红线与隐私边界

1. **仅绑定本机 `127.0.0.1`**，禁止把真实看板监听到 `0.0.0.0` 或对外网暴露。
2. **禁止把本机真实快照 HTML、`board.db`、微信群原文或密钥提交进 Git 仓库**；真实快照请输出到受保护目录并设置 `0600` 权限。
3. 对话摘录里的常见 Token、API Key 及中文密码字段会自动做 `[已脱敏]` 处理，但仍不可视为可公开脱敏数据。

## 标准操作流程

### 1. 零隐私 Demo 快速验证

```bash
claude-board --demo --port 8765 --open
```

或未全局安装时直接运行：

```bash
PYTHONPATH=<repo>/src python3 -m claude_command_board.cli --demo --port 8765 --open
```

### 2. 启动本机真实工作看板

```bash
claude-board \
  --workspace ~/Desktop/Project \
  --wechat-signals "$HOME/Library/Application Support/WeChat Sync Kit/project.db" \
  --port 8765 \
  --open
```

若需后台常驻启动，用独立会话启动并轮询健康检查：

```bash
curl -fsS http://127.0.0.1:8765/api/health
curl -fsS http://127.0.0.1:8765/api/dashboard | python3 -m json.tool | head -n 40
```

### 3. 导出离线单文件 HTML 快照

```bash
claude-board \
  --workspace ~/Desktop/Project \
  --export-html /tmp/claude-command-board-snapshot.html
chmod 600 /tmp/claude-command-board-snapshot.html
```

### 4. 常用接口速查

- `GET /`：主看板（项目进展看板 / 待继续事项 / 最近聊了什么 / 微信群待办）
- `GET /wechat`：嵌入的微信群完整看板视图
- `POST /api/rescan`：立即重扫 `~/.claude`、Git 仓库和微信信号
- `GET /api/projects/{id}/prompt`：为指定项目生成可粘贴续跑的 Prompt
- `GET /api/wechat/groups` / `POST /api/wechat/refresh`：在看板内管理追踪群聊并触发微信增量同步
- `GET/POST/PATCH /api/wechat/events`：查看与更新微信追踪事件状态
*** Add File: /Users/dcq/Desktop/Project/claude-command-board/install.sh
#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_SRC="$SCRIPT_DIR/skill"
SKILL_NAME="claude-command-board"
TARGETS=()

for arg in "$@"; do
  case "$arg" in
    --claude) TARGETS+=("$HOME/.claude/skills/$SKILL_NAME") ;;
    --codex) TARGETS+=("$HOME/.codex/skills/$SKILL_NAME") ;;
    --agents) TARGETS+=("$HOME/.agents/skills/$SKILL_NAME") ;;
    *)
      echo "Usage: $0 [--claude] [--codex] [--agents]" >&2
      exit 1
      ;;
  esac
done

if [ ${#TARGETS[@]} -eq 0 ]; then
  TARGETS=("$HOME/.claude/skills/$SKILL_NAME" "$HOME/.codex/skills/$SKILL_NAME")
fi

for target in "${TARGETS[@]}"; do
  mkdir -p "$(dirname "$target")"
  if [ -L "$target" ]; then
    unlink "$target"
  elif [ -d "$target" ]; then
    echo "Skip existing directory: $target (remove manually if you want to symlink)" >&2
    continue
  fi
  ln -s "$SKILL_SRC" "$target"
  echo "Installed $SKILL_NAME -> $target"
done

cat <<EOF

Next steps:
1) Install CLI package (Python >= 3.10, zero third-party dependencies):
   pip install -e "$SCRIPT_DIR"

2) Launch zero-privacy demo board:
   claude-board --demo --port 8765 --open

3) Launch with local workspace + optional wechat-sync-kit database:
   claude-board --workspace ~/Desktop/Project --port 8765 --open
EOF
