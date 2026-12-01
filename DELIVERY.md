# Claude 个人工作流三件套 · 完整交付与自动验收手册

本手册用于交付并验收三个开源项目组成的一体化个人 AI 工作流，支持把本文件直接交给 **Claude Code**（或 Codex）自动完成拉取、安装三个 Skill、注册 MCP、运行全量单元测试与端到端实测。

| 序号 | 仓库 | 交付形态 | 安装后的 Skill 名 | 核心能力 |
| --- | --- | --- | --- | --- |
| 1 | [`cq-dong/prompt-craft-skill`](https://github.com/cq-dong/prompt-craft-skill) | Agent Skill + CLI 审计脚本 | `prompt-craft` | 24 条反模式诊断、Brainstorming 需求澄清、持久化决策锁 |
| 2 | [`cq-dong/wechat-sync-kit`](https://github.com/cq-dong/wechat-sync-kit) | MCP Server + CLI + Agent Skill | `wechat-sync-kit` | 对接 `im-mcp` 增量同步微信群、讨论总结与事件追踪、可播放原声语音导出 |
| 3 | [`cq-dong/claude-command-board`](https://github.com/cq-dong/claude-command-board) | 本地 Web 看板 + CLI + Agent Skill | `claude-command-board` | 聚合 `~/.claude` 对话脉络、Git 仓库动态、跨项目待办、微信群看板联动、单文件离线 HTML |

---

## 一、直接发给 Claude Code 的执行指令

把下面这段话直接贴给新开的 Claude Code 会话，它会按本手册自动完成安装、注册和验收，并汇报每项结果：

```text
请阅读 DELIVERY.md，按「三、环境准备与三件套安装」「四、注册 MCP」「五、端到端实测与验收清单」顺序执行：
1. 在我指定的根目录（默认 ~/Desktop/Project，如果目录里已有同名仓库就直接 git pull --ff-only）拉取并安装 prompt-craft-skill、wechat-sync-kit、claude-command-board 三个仓库及其 Claude Code Skill（~/.claude/skills/）。
2. 为 Python 包创建统一虚拟环境并可编辑安装（wechat-sync-kit 和 claude-command-board），确认 wechat-sync、wechat-sync-mcp、claude-board 均可执行。
3. 按零隐私 Demo 模式跑通全部单元测试、MCP 协议握手与工具调用、离线 HTML 导出以及本地 Web 看板 HTTP 接口验收（不要触碰或泄露我的真实微信数据）。
4. 全部验收完成后，输出一张逐项通过/失败对照表、安装路径、以及启动真实看板和接入真实微信的下一步命令。
```

---

## 二、前置要求与安全红线

### 环境要求

- macOS 或 Linux（微信实时解密依赖 macOS + 本地已授权的 `im-mcp`；零隐私 Demo 与看板在 macOS / Linux 均可运行）
- `git`、`python3 >= 3.10`、`curl`
- 可选（仅导出微信原声语音时需要）：`brew install opus`（提供 `libopus`）及 `pip install -e ".[all]"`（含 `pilk`、`zstandard`、`pycryptodome`）

### 安全与隐私红线（执行 Agent 必须遵守）

1. **默认只用零隐私 Demo 模式做自动化实测**，未经用户明确点名，不得扫描、打印或外传任何真实微信聊天、密钥或本地敏感文件。
2. 严禁修改正式微信客户端、严禁关闭系统 SIP。
3. 严禁把 `*.db`、`*keys*.json`、`projects.json`、`signals.json`、`board.html` 或真实离线 HTML 快照提交进任何 Git 仓库。
4. 本地看板只允许绑定 `127.0.0.1`，真实数据目录权限设为 `0700`，产物文件权限设为 `0600`。
5. 导出微信语音默认只保留可播放 WAV 原声，绝不擅自启动 ASR 转写或上传云端。

---

## 三、环境准备与三件套安装

以下命令支持幂等执行：如果 `SUITE_ROOT` 下已存在同名仓库，会直接拉取最新 `main`；不存在则自动 `git clone`。

```bash
set -euo pipefail

export SUITE_ROOT="${SUITE_ROOT:-$HOME/Desktop/Project}"
export SUITE_VENV="${SUITE_VENV:-$HOME/.venvs/claude-workflow-suite}"
mkdir -p "$SUITE_ROOT" "$(dirname "$SUITE_VENV")"

clone_or_update() {
  local name="$1"
  local url="$2"
  local dir="$SUITE_ROOT/$name"
  if [ -d "$dir/.git" ]; then
    echo "[skip clone] $dir already exists; checking status..."
    git -C "$dir" status -sb
  else
    git clone "$url" "$dir"
  fi
}

clone_or_update "prompt-craft-skill"   "https://github.com/cq-dong/prompt-craft-skill.git"
clone_or_update "wechat-sync-kit"      "https://github.com/cq-dong/wechat-sync-kit.git"
clone_or_update "claude-command-board" "https://github.com/cq-dong/claude-command-board.git"

# 1. 安装三个 Skill 到 Claude Code（~/.claude/skills/）
# 如同时使用 Codex，可去掉 --claude 改为同时安装到 ~/.claude/skills 与 ~/.codex/skills
chmod +x "$SUITE_ROOT/prompt-craft-skill/install.sh" \
         "$SUITE_ROOT/wechat-sync-kit/install.sh" \
         "$SUITE_ROOT/claude-command-board/install.sh"

"$SUITE_ROOT/prompt-craft-skill/install.sh" --claude
"$SUITE_ROOT/wechat-sync-kit/install.sh" --claude
"$SUITE_ROOT/claude-command-board/install.sh" --claude

# 2. 自动选择 Python >= 3.10（避免 macOS 系统自带 python3 3.9 导致 pyproject.toml 安装失败）
PY_BIN=""
for cand in python3.13 python3.12 python3.11 python3.10 python3; do
  if command -v "$cand" >/dev/null 2>&1; then
    if "$cand" -c 'import sys; raise SystemExit(0 if sys.version_info >= (3, 10) else 1)' 2>/dev/null; then
      PY_BIN="$(command -v "$cand")"
      break
    fi
  fi
done
if [ -z "$PY_BIN" ]; then
  echo "ERROR: Python >= 3.10 not found. Install via 'uv python install 3.12' or 'brew install python@3.12'." >&2
  exit 1
fi
echo "Using Python: $PY_BIN ($("$PY_BIN" --version))"

# 创建统一虚拟环境并可编辑安装两个包（优先用 uv，速度快且免 pip 超时）
if command -v uv >/dev/null 2>&1; then
  uv venv --clear --python "$PY_BIN" "$SUITE_VENV"
  uv pip install --python "$SUITE_VENV/bin/python" \
    -e "$SUITE_ROOT/wechat-sync-kit" \
    -e "$SUITE_ROOT/claude-command-board"
else
  "$PY_BIN" -m venv --clear "$SUITE_VENV"
  "$SUITE_VENV/bin/python" -m pip install --upgrade pip setuptools wheel
  "$SUITE_VENV/bin/pip" install -e "$SUITE_ROOT/wechat-sync-kit"
  "$SUITE_VENV/bin/pip" install -e "$SUITE_ROOT/claude-command-board"
fi

# 如后续需要对接真实微信语音解码与 im-mcp 运行时，再执行：
# uv pip install --python "$SUITE_VENV/bin/python" -e "$SUITE_ROOT/wechat-sync-kit[all]"
```

验证安装软链与可执行命令：

```bash
ls -la \
  "$HOME/.claude/skills/prompt-craft/SKILL.md" \
  "$HOME/.claude/skills/wechat-sync-kit/SKILL.md" \
  "$HOME/.claude/skills/claude-command-board/SKILL.md"

"$SUITE_VENV/bin/wechat-sync" --help | head -n 10
"$SUITE_VENV/bin/claude-board" --help | head -n 10
test -x "$SUITE_VENV/bin/wechat-sync-mcp" && echo "wechat-sync-mcp ready"
```

---

## 四、在 Claude Code 中注册 `wechat-sync` MCP Server

方式 A（推荐，使用 Claude Code CLI，用户级生效）：

```bash
export WECHAT_SYNC_ROOT="${WECHAT_SYNC_ROOT:-$HOME/Library/Application Support/WeChat Sync Kit}"
mkdir -p "$WECHAT_SYNC_ROOT"
chmod 700 "$WECHAT_SYNC_ROOT"

claude mcp add --scope user wechat-sync \
  -e "WECHAT_SYNC_ROOT=$WECHAT_SYNC_ROOT" \
  -- "$SUITE_VENV/bin/wechat-sync-mcp"
```

若本机已经拉取 `im-mcp`，额外加上 `-e "WECHAT_IM_MCP_SRC=/path/to/im-mcp/src"`。

方式 B（手动写入 `~/.claude.json` 的 `mcpServers`）：

```json
{
  "mcpServers": {
    "wechat-sync": {
      "command": "/Users/<you>/.venvs/claude-workflow-suite/bin/wechat-sync-mcp",
      "args": [],
      "env": {
        "WECHAT_SYNC_ROOT": "/Users/<you>/Library/Application Support/WeChat Sync Kit",
        "WECHAT_IM_MCP_SRC": "/path/to/im-mcp/src"
      }
    }
  }
}
```

> **说明**：`prompt-craft` 和 `claude-command-board` 通过 Skill + CLI 形态工作，不需要额外 MCP 注册；`wechat-sync-kit` 同时提供 Skill、CLI 与 10 工具 stdio MCP Server。

---

## 五、端到端实测与验收清单（零隐私自动化）

Claude Code 安装完成后，按以下 5 步依次运行并收集证据。所有测试产物全部写在 `/tmp/claude-suite-verify` 内，不污染用户真实数据。

### 步骤 1：三仓库全量单元测试

```bash
set -euo pipefail
export SUITE_ROOT="${SUITE_ROOT:-$HOME/Desktop/Project}"
export SUITE_VENV="${SUITE_VENV:-$HOME/.venvs/claude-workflow-suite}"

"$SUITE_VENV/bin/python" -m unittest discover -s "$SUITE_ROOT/prompt-craft-skill/tests" -v
"$SUITE_VENV/bin/python" -m unittest discover -s "$SUITE_ROOT/wechat-sync-kit/tests" -v
"$SUITE_VENV/bin/python" -m unittest discover -s "$SUITE_ROOT/claude-command-board/tests" -v
```

**通过标准**：三个测试集全部 `OK`（预期 `4 + 6 + 2 = 12` 条测试全绿）。

### 步骤 2：实测 Skill 1 (`prompt-craft`) 审计脚本

```bash
python3 "$SUITE_ROOT/prompt-craft-skill/scripts/audit_prompt.py" \
  --text "帮我优化一下这个看板，大概弄好看一点，顺便把导出脚本改快点" \
  --json
```

**通过标准**：返回合法 JSON，包含 `clarity_score`、`recommended_mode`、命中的 `flagged` 反模式列表以及可执行修复建议 `fix`。

### 步骤 3：实测 Skill 2 (`wechat-sync-kit`) Demo 生成 + 10 个 MCP 工具协议握手

```bash
export VERIFY_DIR="/tmp/claude-suite-verify"
mkdir -p "$VERIFY_DIR/wechat-demo"

# 3.1 生成零隐私脱敏 Demo（project.db / signals.json / board.html）
"$SUITE_VENV/bin/wechat-sync" --root "$VERIFY_DIR/wechat-demo" demo
test -s "$VERIFY_DIR/wechat-demo/project.db"
test -s "$VERIFY_DIR/wechat-demo/signals.json"
test -s "$VERIFY_DIR/wechat-demo/board.html"

# 3.2 查询候选信号
"$SUITE_VENV/bin/wechat-sync" --root "$VERIFY_DIR/wechat-demo" signals

# 3.3 启动真实 stdio MCP Server，验证 list_tools 与调用 get_sync_status / list_tracked_projects
"$SUITE_VENV/bin/python" - <<'PY'
import asyncio, json, os
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

async def main():
    venv = os.environ["SUITE_VENV"]
    demo_root = os.path.join(os.environ["VERIFY_DIR"], "wechat-demo")
    params = StdioServerParameters(
        command=os.path.join(venv, "bin", "wechat-sync-mcp"),
        env={**os.environ, "WECHAT_SYNC_ROOT": demo_root},
    )
    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()
            tools = [t.name for t in (await session.list_tools()).tools]
            print("MCP tools count:", len(tools), tools)
            assert len(tools) >= 10, f"expected >=10 tools, got {len(tools)}"
            status = await session.call_tool("get_sync_status", {})
            projects = await session.call_tool("list_tracked_projects", {})
            print("get_sync_status:", status.content[0].text[:200])
            print("list_tracked_projects:", projects.content[0].text[:200])

asyncio.run(main())
PY
```

**通过标准**：生成 `project.db`、`signals.json`、`board.html`；MCP `list_tools` 返回 10 个工具；`get_sync_status` 与 `list_tracked_projects` 返回有效 JSON。

### 步骤 4：实测 Skill 3 (`claude-command-board`) 联动看板 + API + 离线 HTML 导出

```bash
"$SUITE_VENV/bin/python" - <<'PY'
import json, os, subprocess, time, urllib.request
from pathlib import Path

venv = os.environ["SUITE_VENV"]
verify_dir = Path(os.environ["VERIFY_DIR"])
board_bin = os.path.join(venv, "bin", "claude-board")
port = 18765

# 4.1 导出离线单文件 HTML 快照
offline_html = verify_dir / "claude-board-demo.html"
subprocess.run(
    [board_bin, "--demo", "--db", str(verify_dir / "board.db"), "--export-html", str(offline_html)],
    check=True,
)
assert offline_html.exists() and offline_html.stat().st_size > 10000
print("Offline HTML exported:", offline_html, offline_html.stat().st_size, "bytes")

# 4.2 启动临时实时服务，验证首页、/wechat、API 与 Prompt 生成
proc = subprocess.Popen(
    [
        board_bin,
        "--demo",
        "--host", "127.0.0.1",
        "--port", str(port),
        "--db", str(verify_dir / "board.db"),
        "--wechat-signals", str(verify_dir / "wechat-demo" / "project.db"),
    ],
    stdout=subprocess.PIPE,
    stderr=subprocess.STDOUT,
)
try:
    base = f"http://127.0.0.1:{port}"
    for _ in range(30):
        time.sleep(0.2)
        try:
            with urllib.request.urlopen(f"{base}/api/health", timeout=2) as r:
                if r.status == 200:
                    break
        except Exception:
            pass
    else:
        raise RuntimeError("claude-board did not become healthy")

    with urllib.request.urlopen(f"{base}/", timeout=3) as r:
        assert r.status == 200 and "Claude" in r.read().decode("utf-8")
    with urllib.request.urlopen(f"{base}/wechat", timeout=3) as r:
        assert r.status == 200 and "html" in r.read().decode("utf-8").lower()
    with urllib.request.urlopen(f"{base}/api/dashboard", timeout=3) as r:
        dash = json.loads(r.read().decode("utf-8"))
    assert dash["stats"]["total_projects"] >= 4
    assert len(dash["signals"].get("events", [])) >= 2

    pid = dash["projects"][0]["id"]
    with urllib.request.urlopen(f"{base}/api/projects/{pid}/prompt", timeout=3) as r:
        prompt_data = json.loads(r.read().decode("utf-8"))
    assert prompt_data.get("prompt")
    print("Dashboard OK: projects =", dash["stats"]["total_projects"], "events =", len(dash["signals"].get("events", [])))
finally:
    proc.terminate()
    proc.wait(timeout=5)
PY
```

**通过标准**：`/api/health`、`GET /`、`GET /wechat`、`GET /api/dashboard`、`GET /api/projects/{id}/prompt` 全部返回 `200`，且离线 HTML 导出成功（大于 10 KB）。

### 步骤 5：在 Claude Code 会话内验证三个 Skill 真实触发

重开或刷新 Claude Code 会话后，依次输入以下三条测试句确认触发与执行正常：

1. **验证 `prompt-craft`**：
   `/prompt-craft 只优化提示词不执行：我想做一个给运营部长用的微信项目看板`
   预期：返回反模式诊断回执 + 结构化 Prompt 或 1–3 个带推荐默认值的澄清问题。
2. **验证 `wechat-sync-kit`**：
   `用 wechat-sync-kit 检查当前微信同步状态，并列出 Demo 或已追踪的项目群`
   预期：调用 `get_sync_status` 与 `list_tracked_projects`（或对应 CLI），清晰汇报状态与追踪群。
3. **验证 `claude-command-board`**：
   `用 claude-command-board 在 8765 端口启动本地工作看板并帮我核对 /api/health`
   预期：启动本地看板并确认 `http://127.0.0.1:8765/` 可访问。

---

## 六、切换到本机真实工作数据（验收通过后再执行）

1. **启动真实项目进展看板**（聚合你电脑上的 `~/.claude` 对话、本地 Git 仓库与微信信号库）：

```bash
"$SUITE_VENV/bin/claude-board" \
  --workspace "$HOME/Desktop/Project" \
  --wechat-signals "$HOME/Library/Application Support/WeChat Sync Kit/project.db" \
  --port 8765 \
  --open
```

2. **对接真实微信群增量同步**（需先在本机通过上游 `im-mcp` 完成授权密钥获取，将 `keys.json` 存放在 `0700` 受限目录并设置 `0600` 权限）：

```bash
export WECHAT_SYNC_ROOT="$HOME/Library/Application Support/WeChat Sync Kit"
export WECHAT_IM_MCP_SRC="/path/to/im-mcp/src"

"$SUITE_VENV/bin/wechat-sync" init-config
"$SUITE_VENV/bin/wechat-sync" discover-groups --days 30
"$SUITE_VENV/bin/wechat-sync" refresh --days 7
```

3. **日常联动闭环**：
   - 需求还不清晰时：用 `/prompt-craft` 把模糊想法拆成可执行规格，再用 `lock:` 沉淀长期规则；
   - 群聊信息过载时：通过 `wechat-sync-kit` 同步群消息，自动沉淀群聊讨论总结与追踪事件；
   - 多项目并行时：打开 `claude-command-board`（`http://127.0.0.1:8765/`）点开任意项目看最近对话脉络、修改文件和 Git 提交，把微信事件一键转成项目待办，再一键生成「继续对话 Prompt」无缝续跑。
