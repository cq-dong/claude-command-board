# claude-command-board

本地优先的 **Claude 项目追踪与管理总控看板**：无需 Node 构建链，一条 Python 命令启动本地 Web 看板，统一聚合：

1. **Claude Code 本地活动**：只读扫描 `~/.claude/projects/`、`~/.claude/plans/`、`~/.claude/tasks/` 的会话数、最近活跃时间、分支与计划标题（不读取、不上传私聊正文）。
2. **本地 Git 仓库健康度**：检测分支、未提交文件数、最近 commit 以及 `CLAUDE.md` / `AGENTS.md` 配置状态。
3. **项目与任务全功能看板**：支持 Kanban 看板与清单双视图、项目/任务 CRUD、状态流转（`backlog` / `active` / `blocked` / `done` / `archived`）、优先级与截止日管理。
4. **可选联动 `wechat-sync-kit` 微信群信号**：直读 [`wechat-sync-kit`](https://github.com/cq-dong/wechat-sync-kit) 导出的 `signals.json` 或 `project.db`，在收件箱中一键将微信群的风险/截止/行动候选转为正式项目任务。
5. **一键生成 `prompt-craft` 启动 Prompt**：结合项目上下文、待办任务与关联微信信号，生成结构化续跑提示词，配合 [`prompt-craft-skill`](https://github.com/cq-dong/prompt-craft-skill) 直接喂给 Claude Code / Codex。

## 快速开始

### 安装（零第三方 Python 依赖，Python >= 3.10）

```bash
pip install -e .
```

### 1. 零隐私 Demo 模式（推荐首次体验）

不读取你电脑的任何真实目录，使用完全合成的数据启动看板：

```bash
claude-board --demo --open
```

### 2. 连接本机真实工作区与微信信号

```bash
claude-board \
  --workspace ~/Desktop/Project \
  --wechat-signals "$HOME/Library/Application Support/WeChat Sync Kit/signals.json" \
  --port 8765 \
  --open
```

或直接用模块方式运行（无需安装）：

```bash
PYTHONPATH=src python3 -m claude_command_board.cli --demo --port 8765
```

### 3. 导出单文件离线快照（可直接双击在 Chrome 打开）

直接双击 `src/claude_command_board/static/index.html` 也会自动进入离线演示模式；若要把本机真实扫描结果打包成单文件离线 HTML：

```bash
claude-board --workspace ~/Desktop/Project --export-html /tmp/claude-board-snapshot.html
open /tmp/claude-board-snapshot.html
```

## 主要 REST API

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/dashboard` | 获取统计、项目列表、Claude 计划与微信信号 |
| `POST` | `/api/rescan` | 重新扫描 `~/.claude`、Git 工作区与微信信号 |
| `POST` | `/api/projects` | 新建项目 |
| `PATCH` / `DELETE` | `/api/projects/{id}` | 更新或删除项目 |
| `POST` | `/api/projects/{id}/tasks` | 为项目添加任务 |
| `PATCH` / `DELETE` | `/api/tasks/{id}` | 更新任务状态或删除任务 |
| `GET` | `/api/projects/{id}/prompt` | 生成 `prompt-craft` 风格启动 Prompt |
| `POST` | `/api/signals/promote` | 将微信信号一键转为项目任务 |
| `POST` | `/api/signals/dismiss` | 忽略指定微信信号 |

## 隐私与安全

- 仅绑定 `127.0.0.1`，所有状态保存在本地 SQLite (`~/.claude-board/board.db`)。
- 扫描 `~/.claude/projects/*.jsonl` 时仅提取 `cwd` / `gitBranch` 元数据，不读取对话内容。

## 关联项目

- [`prompt-craft-skill`](https://github.com/cq-dong/prompt-craft-skill)：提示词反模式审计 + Brainstorming 需求澄清 Skill
- [`wechat-sync-kit`](https://github.com/cq-dong/wechat-sync-kit)：基于 `im-mcp` 的微信同步 MCP Server + CLI + Skill

## License

MIT
