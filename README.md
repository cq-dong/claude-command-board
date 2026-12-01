# claude-command-board

本地优先的 **Claude 项目追踪与管理总控看板**，内置 **零第三方依赖本地 Web 总控台 + CLI (`claude-board`) + Agent Skill (`skill/SKILL.md`)**，一条 Python 命令即可统一聚合：

1. **项目进展看板 & 详情抽屉（「最近在干什么」一目了然）**：
   - 自动扫描 `~/.claude/projects/`、`~/.claude/plans/`、`~/.claude/tasks/`，按项目聚合最近多场 Claude 对话脉络（你问 / Claude 阶段结论）、改过的文件列表 (`Edit`/`Write`) 和历史待办；自动过滤 `claude-temp-*` / `aionrs-temp-*` 临时目录及会话压缩系统提示语。
   - 点击任意项目卡片即可在右侧抽屉查看：最近目标与结论、按时间倒序的会话折叠卡片、前置未完成待办（已完成事项自动折叠）、最近 5 条 Git 提交、工作区未提交文件以及关联微信群事件。
2. **本地 Git 仓库动态**：检测当前分支、未提交改动数、最近 5 条 commit、工作区脏文件清单以及 `CLAUDE.md` / `AGENTS.md` 配置状态。
3. **项目与跨项目待办管理**：提供「项目进展看板 / 待继续事项 / 最近聊了什么 / 微信群待办」四个工作台视图，支持项目与任务 CRUD、勾选即同步进度、拖拽调整列状态，以及一键生成 `prompt-craft` 风格续跑 Prompt。
4. **深度联动 `wechat-sync-kit` 微信群看板**：
   - 直读 [`wechat-sync-kit`](https://github.com/cq-dong/wechat-sync-kit) 的 `project.db` 或 `signals.json`，在「微信群待办」页同时呈现**事件追踪面板**（状态流转、时间线、一键转项目任务）、**近期群聊讨论概览**（与我相关度、讨论摘要、核心发言人）与**原始候选信号**。
   - 支持在页面内直接「管理追踪群聊」（扫描活跃群、勾选追踪、修改归属项目、一键追踪全部活跃群并刷新），同时通过 `/wechat` 嵌入完整微信看板页面。
5. **单文件离线 HTML 快照**：支持 `--export-html` 导出离线自包含版本，双击即可在浏览器查看，无需后台服务。

## 快速开始

### 安装 CLI 与 Skill（零第三方 Python 依赖，Python >= 3.10）

```bash
git clone https://github.com/cq-dong/claude-command-board.git
cd claude-command-board

pip install -e .

# 软链安装 Skill 到 ~/.claude/skills 与 ~/.codex/skills（可传 --claude 或 --codex）
chmod +x install.sh && ./install.sh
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
  --wechat-signals "$HOME/Library/Application Support/WeChat Sync Kit/project.db" \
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
| `GET` | `/api/health` | 服务健康检查 |
| `GET` | `/api/dashboard` | 获取统计、项目列表、对话脉络、Git 动态、Claude 计划与微信事件/群概览 |
| `POST` | `/api/rescan` | 重新扫描 `~/.claude`、Git 工作区与微信信号 |
| `POST` | `/api/projects` | 新建项目 |
| `PATCH` / `DELETE` | `/api/projects/{id}` | 更新或删除项目 |
| `POST` | `/api/projects/{id}/tasks` | 为项目添加任务 |
| `PATCH` / `DELETE` | `/api/tasks/{id}` | 更新任务状态或删除任务 |
| `GET` | `/api/projects/{id}/prompt` | 生成 `prompt-craft` 风格续跑 Prompt |
| `GET` / `PUT` | `/api/wechat/groups` | 读取或保存微信追踪群配置 |
| `POST` | `/api/wechat/discover` | 扫描本机近期活跃微信群 |
| `POST` | `/api/wechat/refresh` | 触发微信增量同步与看板刷新 |
| `POST` / `PATCH` | `/api/wechat/events` / `/api/wechat/events/{id}` | 新增或更新微信追踪事件状态与备注 |
| `POST` | `/api/wechat/events/promote` | 将微信追踪事件一键转为项目任务 |
| `POST` | `/api/signals/promote` | 将微信信号一键转为项目任务 |
| `POST` | `/api/signals/dismiss` | 忽略指定微信信号 |

## 测试

```bash
python3 -m unittest discover -s tests -v
```

## 隐私与安全

- 仅绑定 `127.0.0.1`，所有状态保存在本地 SQLite（默认 `~/.claude-board/board.db`，可用 `--db` 指定），不向任何远端服务上传本地对话或代码。
- 扫描 `~/.claude/projects/*.jsonl` 提取本地对话摘要与修改文件时，会自动对常见 `token`/`api_key`/`sk-...` 以及中文「密码/密钥：…」做 `[已脱敏]` 替换；仍建议仅在本机使用并给导出的真实快照设置 `0600` 权限。

## 关联项目

- [`prompt-craft-skill`](https://github.com/cq-dong/prompt-craft-skill)：提示词反模式审计 + Brainstorming 需求澄清 Skill
- [`wechat-sync-kit`](https://github.com/cq-dong/wechat-sync-kit)：基于 `im-mcp` 的微信同步 MCP Server + CLI + Skill
- 三件套完整安装与 Claude Code 端到端实测交付手册：[DELIVERY.md](DELIVERY.md)

## License

MIT
