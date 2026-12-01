const STORAGE_KEY = "claude-command-board-offline-v1";

const DEFAULT_OFFLINE_DATA = {
  mode: "offline-demo",
  projects: [
    {
      id: "demo_wechat_sync",
      name: "wechat-sync-kit",
      repo_path: "/workspace/wechat-sync-kit",
      status: "active",
      priority: "urgent",
      due_date: "2026-12-03",
      tags: ["MCP", "WeChat", "Local-First"],
      notes: "MCP Server + CLI + Skill 三合一，支持 im-mcp 自动同步、WAL 回退检测与原声语音导出。",
      claude_sessions: 11,
      claude_last_active: "今天 10:20",
      git_branch: "main",
      git_dirty: 2,
      git_last_commit: "f1a035f feat: initial release of wechat-sync-kit",
      has_claude_md: true,
      has_agents_md: true,
      tasks: [
        { id: "t1", title: "验证 WAL 回退告警在看板端透传展示", status: "in_progress", priority: "high", due_date: "2026-12-03" },
        { id: "t2", title: "补充 launchd 每日 09:00 定时同步模板", status: "todo", priority: "medium", due_date: "2026-12-04" },
      ],
    },
    {
      id: "demo_prompt_craft",
      name: "prompt-craft-skill",
      repo_path: "/workspace/prompt-craft-skill",
      status: "done",
      priority: "high",
      due_date: "2026-12-01",
      tags: ["Skill", "Prompt", "Brainstorm"],
      notes: "24 条反模式检测 + Brainstorming 渐进澄清 + decisions.md 决策锁。",
      claude_sessions: 6,
      claude_last_active: "今天 09:40",
      git_branch: "main",
      git_dirty: 0,
      git_last_commit: "4e1e84c feat: initial release of prompt-craft-skill",
      has_claude_md: true,
      has_agents_md: false,
      tasks: [
        { id: "t3", title: "发布 v0.1.0 并完成跨宿主安装测试", status: "done", priority: "low", due_date: "2026-12-01" },
      ],
    },
    {
      id: "demo_growth_site",
      name: "overseas-landing-mvp",
      repo_path: "/workspace/overseas-landing-mvp",
      status: "blocked",
      priority: "high",
      due_date: "2026-12-08",
      tags: ["Growth", "Web", "Stripe"],
      notes: "等待支付回调 Webhook 沙箱证书刷新后继续联调。",
      claude_sessions: 4,
      claude_last_active: "昨天 21:15",
      git_branch: "fix/webhook-retry",
      git_dirty: 5,
      git_last_commit: "9876543 wip: idempotent payment event handler",
      has_claude_md: false,
      has_agents_md: true,
      tasks: [
        { id: "t4", title: "排查支付回调接口阻塞问题并回归测试", status: "blocked", priority: "urgent", due_date: "2026-12-02" },
      ],
    },
    {
      id: "demo_agent_eval",
      name: "long-horizon-eval-suite",
      repo_path: "/workspace/long-horizon-eval-suite",
      status: "backlog",
      priority: "medium",
      due_date: "2026-12-20",
      tags: ["Benchmark", "Research"],
      notes: "单用户个人长期协助场景评测集初稿。",
      claude_sessions: 2,
      claude_last_active: "3 天前",
      git_branch: "main",
      git_dirty: 0,
      git_last_commit: "1122334 docs: draft single-user task taxonomy",
      has_claude_md: true,
      has_agents_md: false,
      tasks: [],
    },
  ],
  plans: [
    { file: "wechat-mcp-architecture.md", title: "WeChat MCP 三合一架构与隐私边界方案", updated_at: "今天 10:05" },
    { file: "claude-board-v1.md", title: "Claude Command Board 拖拽看板与信号转任务设计", updated_at: "今天 10:30" },
  ],
  claude_tasks: [
    { id: "ct1", title: "核对三个开源仓脱敏扫描与 GitHub 发布", status: "completed", updated_at: "今天 10:45" },
    { id: "ct2", title: "补齐 file:// 离线预览与本地 HTTP 实时双模式", status: "in_progress", updated_at: "今天 11:00" },
  ],
  signals: {
    enabled: true,
    health: "离线演示信号",
    items: [
      {
        uid: "10000000001@chatroom:message_0.db:101",
        project: "Q4 增长与投放",
        group: "Q4 增长投放执行群",
        kind: "风险或变更候选",
        sender: "林产品",
        sent_at_text: "2026-12-01 09:30",
        excerpt: "支付回调接口阻塞了，沙箱环境暂时无法回传事件，需要研发排查。",
        board_action: "pending",
      },
      {
        uid: "10000000002@chatroom:message_0.db:205",
        project: "华东客户交付",
        group: "华东客户交付验收群",
        kind: "截止候选",
        sender: "赵交付",
        sent_at_text: "2026-12-01 08:45",
        excerpt: "验收报告与演示链接最晚周四 18:00 前提交给客户方。",
        board_action: "pending",
      },
      {
        uid: "10000000001@chatroom:message_0.db:108",
        project: "Q4 增长与投放",
        group: "Q4 增长投放执行群",
        kind: "行动候选",
        sender: "陈运营",
        sent_at_text: "2026-12-01 08:10",
        excerpt: "请研发同学今天下班前确认落地页埋点字段并更新文档。",
        board_action: "pending",
      },
    ],
  },
};

const state = {
  data: null,
  offline: window.location.protocol === "file:",
  view: "kanban",
  quickFilter: "all",
  query: "",
  activeProjectId: null,
};

const STATUS_COLUMNS = [
  { key: "backlog", label: "规划中 · Backlog" },
  { key: "active", label: "进行中 · Active" },
  { key: "blocked", label: "阻塞中 · Blocked" },
  { key: "done", label: "已完成 · Done" },
];

const VIEW_META = {
  kanban: ["项目看板", "拖拽卡片直接切换状态 · 点击项目打开详情抽屉、管理任务或生成 Claude 启动 Prompt"],
  list: ["项目清单", "按表格审视所有追踪项目的 Git 脏状态、Claude 活跃度与待办数量"],
  signals: ["微信信号收件箱", "来自 wechat-sync-kit 的风险、截止与行动候选，一键转为正式项目任务"],
  plans: ["Claude 计划与任务", "自动读取 ~/.claude/plans 与 ~/.claude/tasks 的本地规划记录"],
};

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2300);
}

function recomputeStats(data) {
  const projects = data.projects || [];
  for (const p of projects) {
    p.tasks = p.tasks || [];
    p.open_tasks = p.tasks.filter((t) => t.status !== "done").length;
  }
  const items = data.signals?.items || [];
  data.stats = {
    total_projects: projects.length,
    active_projects: projects.filter((p) => p.status === "active").length,
    blocked_projects: projects.filter((p) => p.status === "blocked").length,
    open_tasks: projects.reduce((acc, p) => acc + (p.open_tasks || 0), 0),
    dirty_repos: projects.filter((p) => (p.git_dirty || 0) > 0).length,
    pending_signals: items.filter((s) => (s.board_action || "pending") === "pending").length,
    plans_count: (data.plans || []).length,
  };
  return data;
}

function loadOfflineData() {
  if (window.__BOOTSTRAP_DATA__) {
    return recomputeStats(structuredClone(window.__BOOTSTRAP_DATA__));
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return recomputeStats(JSON.parse(saved));
  } catch (_) {}
  return recomputeStats(structuredClone(DEFAULT_OFFLINE_DATA));
}

function saveOfflineData() {
  recomputeStats(state.data);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
  } catch (_) {}
}

function buildLocalPrompt(proj) {
  const openTasks = (proj.tasks || []).filter((t) => t.status !== "done");
  const taskLines =
    openTasks.map((t) => `- [${t.status}] (${t.priority}) ${t.title}${t.due_date ? " · DDL " + t.due_date : ""}`).join("\n") ||
    "- 暂无未完成任务，先核对最新代码与计划再定义下一步。";
  return [
    `你现在接手项目「${proj.name}」，请按 prompt-craft 规范执行：`,
    "",
    "## 背景与当前状态",
    `- 仓库路径：${proj.repo_path || "（未绑定本地目录）"}`,
    `- 看板状态：${proj.status} · 优先级：${proj.priority}${proj.due_date ? " · 截止日期：" + proj.due_date : ""}`,
    `- Git 分支：${proj.git_branch || "未知"}（未提交变更：${proj.git_dirty || 0} 个文件）`,
    `- Claude 会话数：${proj.claude_sessions || 0} · 最近活跃：${proj.claude_last_active || "无"}`,
    `- 项目备注：${proj.notes || "无"}`,
    "",
    "## 当前未完成任务",
    taskLines,
    "",
    "## 执行约束与验收标准",
    "1. 先只读核查项目文档、Git 状态和现有测试，不猜测未读代码。",
    "2. 如遇到范围/架构歧义，先列出关键决策点与推荐选项再动手。",
    "3. 每次代码改动必须附带可复现的验证命令与实际输出结果。",
  ].join("\n");
}

async function api(url, opts = {}) {
  if (state.offline) {
    return handleOfflineApi(url, opts);
  }
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    ...opts,
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
  return body;
}

function handleOfflineApi(url, opts) {
  const method = (opts.method || "GET").toUpperCase();
  const body = opts.body ? JSON.parse(opts.body) : {};
  if (url === "/api/dashboard") return loadOfflineData();
  if (url === "/api/rescan") return { ok: true };
  if (url === "/api/projects" && method === "POST") {
    const p = {
      id: "offline_" + Date.now(),
      name: body.name || "未命名项目",
      repo_path: body.repo_path || "",
      status: body.status || "active",
      priority: body.priority || "medium",
      due_date: body.due_date || "",
      tags: Array.isArray(body.tags) ? body.tags : [],
      notes: body.notes || "",
      claude_sessions: 0,
      claude_last_active: "刚刚",
      git_branch: "",
      git_dirty: 0,
      has_claude_md: false,
      has_agents_md: false,
      tasks: [],
    };
    state.data.projects.unshift(p);
    saveOfflineData();
    return p;
  }
  if (url.startsWith("/api/projects/") && url.endsWith("/prompt")) {
    const pid = decodeURIComponent(url.slice("/api/projects/".length, -"/prompt".length));
    const p = state.data.projects.find((x) => x.id === pid);
    return { project_id: pid, prompt: p ? buildLocalPrompt(p) : "" };
  }
  if (url.startsWith("/api/projects/") && url.endsWith("/tasks") && method === "POST") {
    const pid = decodeURIComponent(url.slice("/api/projects/".length, -"/tasks".length));
    const p = state.data.projects.find((x) => x.id === pid);
    const t = { id: "t_" + Date.now(), title: body.title, status: "todo", priority: body.priority || "medium", due_date: body.due_date || "" };
    if (p) p.tasks.unshift(t);
    saveOfflineData();
    return t;
  }
  if (url.startsWith("/api/projects/") && method === "PATCH") {
    const pid = decodeURIComponent(url.slice("/api/projects/".length));
    const p = state.data.projects.find((x) => x.id === pid);
    if (p) {
      if (body.tags && typeof body.tags === "string") {
        body.tags = body.tags.split(",").map((x) => x.trim()).filter(Boolean);
      }
      Object.assign(p, body);
      saveOfflineData();
    }
    return p;
  }
  if (url.startsWith("/api/projects/") && method === "DELETE") {
    const pid = decodeURIComponent(url.slice("/api/projects/".length));
    state.data.projects = state.data.projects.filter((x) => x.id !== pid);
    saveOfflineData();
    return { deleted: true };
  }
  if (url.startsWith("/api/tasks/") && method === "PATCH") {
    const tid = decodeURIComponent(url.slice("/api/tasks/".length));
    for (const p of state.data.projects) {
      const t = (p.tasks || []).find((x) => x.id === tid);
      if (t) {
        Object.assign(t, body);
        saveOfflineData();
        return t;
      }
    }
  }
  if (url.startsWith("/api/tasks/") && method === "DELETE") {
    const tid = decodeURIComponent(url.slice("/api/tasks/".length));
    for (const p of state.data.projects) {
      p.tasks = (p.tasks || []).filter((x) => x.id !== tid);
    }
    saveOfflineData();
    return { deleted: true };
  }
  if (url === "/api/signals/promote" && method === "POST") {
    const sig = (state.data.signals.items || []).find((x) => x.uid === body.uid);
    const p = state.data.projects.find((x) => x.id === body.project_id);
    if (sig && p) {
      p.tasks.unshift({ id: "t_" + Date.now(), title: `[${sig.kind}] ${sig.excerpt.slice(0, 50)}`, status: "todo", priority: "high", due_date: "" });
      sig.board_action = "promoted";
      saveOfflineData();
    }
    return { ok: true };
  }
  if (url === "/api/signals/dismiss" && method === "POST") {
    const sig = (state.data.signals.items || []).find((x) => x.uid === body.uid);
    if (sig) {
      sig.board_action = "dismissed";
      saveOfflineData();
    }
    return { ok: true };
  }
  return {};
}

async function loadDashboard() {
  try {
    state.data = await api("/api/dashboard");
  } catch (_) {
    state.offline = true;
    state.data = loadOfflineData();
  }
  render();
  if (state.activeProjectId) {
    const exists = state.data.projects.some((p) => p.id === state.activeProjectId);
    if (exists) openDrawer(state.activeProjectId);
    else closeDrawer();
  }
}

function filteredProjects() {
  const q = state.query.trim().toLowerCase();
  return (state.data?.projects || []).filter((p) => {
    if (p.status === "archived") return false;
    if (state.quickFilter === "urgent" && !["urgent", "high"].includes(p.priority)) return false;
    if (state.quickFilter === "blocked" && p.status !== "blocked") return false;
    if (state.quickFilter === "dirty" && !(p.git_dirty > 0)) return false;
    if (!q) return true;
    const hay = `${p.name} ${p.repo_path} ${p.git_branch} ${p.notes} ${(p.tags || []).join(" ")} ${(p.tasks || []).map((t) => t.title).join(" ")}`.toLowerCase();
    return hay.includes(q);
  });
}

function renderChrome() {
  const s = state.data.stats;
  const pill = document.getElementById("mode-pill");
  const pillText = document.getElementById("mode-pill-text");
  const banner = document.getElementById("offline-banner");

  if (state.offline) {
    pill.classList.add("offline");
    pillText.textContent = window.__BOOTSTRAP_DATA__ ? "离线快照模式 (可交互)" : "离线演示模式 (file://)";
    banner.classList.remove("hidden");
    banner.innerHTML = window.__BOOTSTRAP_DATA__
      ? `<span>当前为导出的单文件离线快照，所有浏览、筛选、拖拽与 Prompt 生成均可离线使用；启动本地服务可实时同步磁盘与微信库。</span>`
      : `<span>检测到你通过 <code>file://</code> 直接打开了静态页，已自动切换为离线可交互演示模式（修改保存在当前浏览器）。要扫描本机真实仓库与微信信号，请运行 <code>claude-board --workspace ~/Desktop/Project --open</code>。</span>`;
  } else {
    pill.classList.remove("offline");
    pillText.textContent = state.data.mode === "demo" ? "本地演示服务 (--demo)" : "本地实时同步已连接";
    banner.classList.add("hidden");
  }

  document.getElementById("nav-count-projects").textContent = s.total_projects;
  document.getElementById("nav-count-dirty").textContent = `${s.dirty_repos} 脏`;
  document.getElementById("badge-signals").textContent = s.pending_signals;
  document.getElementById("badge-plans").textContent = s.plans_count;

  const [vt, vs] = VIEW_META[state.view] || VIEW_META.kanban;
  document.getElementById("view-title").textContent = vt;
  document.getElementById("mode-subtitle").textContent = vs;

  const cards = [
    ["追踪项目", s.total_projects, "跨仓库与 Claude 会话聚合"],
    ["进行中 / 阻塞", `${s.active_projects} / ${s.blocked_projects}`, "优先解除阻塞项"],
    ["未完成任务", s.open_tasks, "支持微信信号一键转入"],
    ["Git 有未提交", s.dirty_repos, "提醒及时提交与清理"],
    ["待处理微信信号", s.pending_signals, state.data.signals?.health || "未接入"],
  ];
  document.getElementById("stats-grid").innerHTML = cards
    .map(
      ([k, v, sub]) => `<div class="stat-card">
        <div class="stat-label">${esc(k)}</div>
        <div class="stat-val">${esc(v)}</div>
        <div class="stat-sub">${esc(sub)}</div>
      </div>`
    )
    .join("");
}

function renderKanban() {
  const projects = filteredProjects();
  const colsHtml = STATUS_COLUMNS.map((col) => {
    const list = projects.filter((p) => p.status === col.key);
    const cards = list.length
      ? list
          .map((p) => {
            const totalT = (p.tasks || []).length;
            const doneT = (p.tasks || []).filter((t) => t.status === "done").length;
            const pct = totalT ? Math.round((doneT / totalT) * 100) : p.status === "done" ? 100 : 0;
            return `<article class="p-card" draggable="true" data-pid="${esc(p.id)}">
              <div class="p-head">
                <div class="p-title">${esc(p.name)}</div>
                <span class="pill prio-${esc(p.priority)}">${esc(p.priority)}</span>
              </div>
              <div class="p-meta">
                ${p.git_branch ? `<span class="meta-badge ${p.git_dirty ? "dirty" : ""}">⎇ ${esc(p.git_branch)}${p.git_dirty ? ` (+${p.git_dirty})` : ""}</span>` : ""}
                <span class="meta-badge">Claude ${p.claude_sessions || 0} 会话</span>
                ${p.has_claude_md ? `<span class="meta-badge doc">CLAUDE.md</span>` : ""}
              </div>
              ${p.notes ? `<p class="p-notes">${esc(p.notes)}</p>` : ""}
              ${
                totalT
                  ? `<div class="progress-row"><div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div><span>${doneT}/${totalT}</span></div>`
                  : ""
              }
              <div class="card-foot">
                <div style="display:flex;gap:4px;flex-wrap:wrap;">${(p.tags || []).slice(0, 3).map((t) => `<span class="tag-chip">${esc(t)}</span>`).join("")}</div>
                <span class="due-label">${p.due_date ? `DDL ${esc(p.due_date)}` : esc(p.claude_last_active || "")}</span>
              </div>
            </article>`;
          })
          .join("")
      : `<div class="empty">拖放项目到此列</div>`;
    return `<section class="column col-${col.key}" data-status="${col.key}">
      <div class="col-head">
        <span class="col-title-wrap"><span class="col-dot"></span>${esc(col.label)}</span>
        <span class="col-count">${list.length}</span>
      </div>
      <div class="card-stack">${cards}</div>
    </section>`;
  }).join("");

  const el = document.getElementById("view-container");
  el.innerHTML = `<div class="kanban">${colsHtml}</div>`;

  let draggedId = null;
  el.querySelectorAll(".p-card").forEach((card) => {
    card.addEventListener("click", () => openDrawer(card.dataset.pid));
    card.addEventListener("dragstart", (e) => {
      draggedId = card.dataset.pid;
      card.classList.add("dragging");
      e.dataTransfer.setData("text/plain", draggedId);
    });
    card.addEventListener("dragend", () => card.classList.remove("dragging"));
  });
  el.querySelectorAll(".column").forEach((col) => {
    col.addEventListener("dragover", (e) => {
      e.preventDefault();
      col.classList.add("drag-over");
    });
    col.addEventListener("dragleave", () => col.classList.remove("drag-over"));
    col.addEventListener("drop", async (e) => {
      e.preventDefault();
      col.classList.remove("drag-over");
      const pid = draggedId || e.dataTransfer.getData("text/plain");
      if (!pid) return;
      const targetStatus = col.dataset.status;
      await api(`/api/projects/${encodeURIComponent(pid)}`, {
        method: "PATCH",
        body: JSON.stringify({ status: targetStatus }),
      });
      showToast(`已移动到 ${targetStatus}`);
      await loadDashboard();
    });
  });
}

function renderList() {
  const projects = filteredProjects();
  const rows = projects
    .map(
      (p) => `<tr data-pid="${esc(p.id)}" style="cursor:pointer;">
        <td><strong>${esc(p.name)}</strong><div style="font-size:11px;color:var(--muted);">${esc(p.repo_path || "未绑定路径")}</div></td>
        <td><span class="tag-chip">${esc(p.status)}</span></td>
        <td><span class="pill prio-${esc(p.priority)}">${esc(p.priority)}</span></td>
        <td>${esc(p.git_branch || "-")}${p.git_dirty ? ` <span class="meta-badge dirty">+${p.git_dirty}</span>` : ""}</td>
        <td>${p.claude_sessions || 0} 次 · ${esc(p.claude_last_active || "无")}</td>
        <td>${p.open_tasks || 0} / ${(p.tasks || []).length}</td>
        <td>${esc(p.due_date || "-")}</td>
      </tr>`
    )
    .join("");
  const el = document.getElementById("view-container");
  el.innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>项目</th><th>状态</th><th>优先级</th><th>Git 分支</th><th>Claude 活跃</th><th>待办 / 总任务</th><th>截止日</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="7" style="text-align:center;color:var(--muted);">暂无匹配项目</td></tr>'}</tbody>
  </table></div>`;
  el.querySelectorAll("tr[data-pid]").forEach((tr) => tr.addEventListener("click", () => openDrawer(tr.dataset.pid)));
}

function renderSignals() {
  const sig = state.data.signals || { enabled: false, items: [] };
  const projects = (state.data.projects || []).filter((p) => p.status !== "archived");
  const options = projects.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");
  const el = document.getElementById("view-container");
  if (!sig.enabled || !sig.items.length) {
    el.innerHTML = `<div class="empty">当前未接入微信信号源或暂无待处理信号（状态：${esc(sig.health || "未接入")}）。<br/>启动服务时传入 <code>--wechat-signals /path/to/signals.json</code> 即可自动接入 <code>wechat-sync-kit</code>。</div>`;
    return;
  }
  el.innerHTML = `<div class="signal-list">${sig.items
    .map((item) => {
      const action = item.board_action || "pending";
      const done = action !== "pending";
      const cls = item.kind.includes("风险") ? "urgent" : item.kind.includes("截止") ? "high" : "medium";
      return `<article class="signal-card ${done ? "done" : ""}">
        <div class="signal-bar">
          <div>
            <span class="pill prio-${cls}">${esc(item.kind)}</span>
            <strong style="margin-left:8px;">${esc(item.project)}</strong> · <span style="color:var(--muted);">${esc(item.group)}</span>
          </div>
          <span style="font-size:12px;color:var(--muted);">发言人：${esc(item.sender)} · ${esc(item.sent_at_text)}</span>
        </div>
        <div style="font-size:14px;">${esc(item.excerpt)}</div>
        <div class="signal-actions">
          ${
            done
              ? `<span class="tag-chip">已处理：${esc(action)}</span>`
              : `<select class="input signal-target" style="width:230px;" data-uid="${esc(item.uid)}">${options}</select>
                 <button class="btn btn-primary btn-sm promote-btn" data-uid="${esc(item.uid)}">转为项目任务</button>
                 <button class="btn btn-sm dismiss-btn" data-uid="${esc(item.uid)}">忽略</button>`
          }
        </div>
      </article>`;
    })
    .join("")}</div>`;

  el.querySelectorAll(".promote-btn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const uid = btn.dataset.uid;
      const sel = el.querySelector(`.signal-target[data-uid="${CSS.escape(uid)}"]`);
      if (!sel || !sel.value) return showToast("请先创建一个项目");
      await api("/api/signals/promote", { method: "POST", body: JSON.stringify({ uid, project_id: sel.value }) });
      showToast("已转为项目任务");
      await loadDashboard();
    })
  );
  el.querySelectorAll(".dismiss-btn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      await api("/api/signals/dismiss", { method: "POST", body: JSON.stringify({ uid: btn.dataset.uid }) });
      showToast("已忽略该信号");
      await loadDashboard();
    })
  );
}

function renderPlans() {
  const plans = state.data.plans || [];
  const ctasks = state.data.claude_tasks || [];
  const el = document.getElementById("view-container");
  el.innerHTML = `<div class="plans-grid">
    <div class="signal-card">
      <h3 style="margin:0 0 12px;font-size:15px;">~/.claude/plans 计划文档 (${plans.length})</h3>
      ${plans.length ? plans.map((p) => `<div class="task-row" style="margin-bottom:8px;"><div><strong>${esc(p.title)}</strong><div style="font-size:11px;color:var(--muted);">${esc(p.file)}</div></div><span style="font-size:12px;color:var(--muted);">${esc(p.updated_at)}</span></div>`).join("") : '<div class="empty">暂无计划文件</div>'}
    </div>
    <div class="signal-card">
      <h3 style="margin:0 0 12px;font-size:15px;">~/.claude/tasks 记录 (${ctasks.length})</h3>
      ${ctasks.length ? ctasks.map((t) => `<div class="task-row" style="margin-bottom:8px;"><div>${esc(t.title)}</div><span class="tag-chip">${esc(t.status)}</span></div>`).join("") : '<div class="empty">暂无独立任务文件</div>'}
    </div>
  </div>`;
}

function render() {
  if (!state.data) return;
  renderChrome();
  if (state.view === "kanban") renderKanban();
  else if (state.view === "list") renderList();
  else if (state.view === "signals") renderSignals();
  else renderPlans();
}

function closeDrawer() {
  state.activeProjectId = null;
  document.getElementById("project-drawer").classList.add("hidden");
}

function openDrawer(projectId) {
  const p = state.data.projects.find((x) => x.id === projectId);
  if (!p) return;
  state.activeProjectId = projectId;
  document.getElementById("drawer-title").textContent = p.name;
  document.getElementById("drawer-sub").textContent = p.repo_path || "未绑定本地路径";
  const body = document.getElementById("drawer-body");
  body.innerHTML = `
    <div class="p-meta" style="margin:0;">
      ${p.git_branch ? `<span class="meta-badge ${p.git_dirty ? "dirty" : ""}">分支 ${esc(p.git_branch)}${p.git_dirty ? ` (+${p.git_dirty} 未提交)` : ""}</span>` : ""}
      <span class="meta-badge">Claude 会话 ${p.claude_sessions || 0}</span>
      ${p.git_last_commit ? `<span class="meta-badge">${esc(p.git_last_commit)}</span>` : ""}
    </div>

    <form id="edit-project-form" class="form-stack" style="padding:0;">
      <div class="form-row">
        <label>状态
          <select name="status" class="input">
            ${["backlog", "active", "blocked", "done", "archived"].map((s) => `<option value="${s}" ${p.status === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </label>
        <label>优先级
          <select name="priority" class="input">
            ${["urgent", "high", "medium", "low"].map((s) => `<option value="${s}" ${p.priority === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </label>
      </div>
      <div class="form-row">
        <label>截止日期<input name="due_date" type="date" class="input" value="${esc(p.due_date || "")}" /></label>
        <label>标签（逗号分隔）<input name="tags" class="input" value="${esc((p.tags || []).join(", "))}" /></label>
      </div>
      <label>备注<textarea name="notes" class="input" rows="3">${esc(p.notes || "")}</textarea></label>
      <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;">
        <div style="display:flex;gap:8px;">
          <button type="submit" class="btn btn-primary btn-sm">保存更改</button>
          <button type="button" class="btn btn-sm" id="btn-gen-prompt">生成 Claude 启动 Prompt</button>
        </div>
        <button type="button" class="btn btn-danger btn-sm" id="btn-del-project">删除项目</button>
      </div>
    </form>

    <div id="prompt-area" class="hidden">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong style="font-size:13px;">prompt-craft 风格启动提示词</strong>
        <button class="btn btn-sm" id="btn-copy-prompt">复制 Prompt</button>
      </div>
      <pre class="prompt-box" id="prompt-text"></pre>
    </div>

    <div>
      <h4 style="margin:0 0 8px;font-size:14px;">项目任务 (${(p.tasks || []).length})</h4>
      <form id="add-task-form" style="display:flex;gap:8px;margin-bottom:10px;">
        <input name="title" class="input" required placeholder="输入新任务标题..." />
        <button class="btn btn-primary btn-sm" type="submit">+ 添加</button>
      </form>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${
          (p.tasks || []).length
            ? p.tasks
                .map(
                  (t) => `<div class="task-row">
                    <div>
                      <div style="${t.status === "done" ? "text-decoration:line-through;color:var(--muted);" : ""}">${esc(t.title)}</div>
                      <div style="font-size:11px;color:var(--muted);">${esc(t.priority)}${t.due_date ? ` · DDL ${esc(t.due_date)}` : ""}</div>
                    </div>
                    <div style="display:flex;gap:6px;">
                      <button class="btn btn-sm toggle-task" data-tid="${esc(t.id)}" data-next="${t.status === "done" ? "todo" : "done"}">${t.status === "done" ? "重开" : "完成"}</button>
                      <button class="btn btn-danger btn-sm del-task" data-tid="${esc(t.id)}">删</button>
                    </div>
                  </div>`
                )
                .join("")
            : '<div class="empty" style="padding:16px;font-size:12px;">暂无任务</div>'
        }
      </div>
    </div>
  `;

  document.getElementById("project-drawer").classList.remove("hidden");

  body.querySelector("#edit-project-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await api(`/api/projects/${encodeURIComponent(p.id)}`, {
      method: "PATCH",
      body: JSON.stringify(Object.fromEntries(fd.entries())),
    });
    showToast("项目已更新");
    await loadDashboard();
  });

  body.querySelector("#btn-del-project").addEventListener("click", async () => {
    await api(`/api/projects/${encodeURIComponent(p.id)}`, { method: "DELETE" });
    closeDrawer();
    showToast("项目已删除");
    await loadDashboard();
  });

  body.querySelector("#btn-gen-prompt").addEventListener("click", async () => {
    const res = await api(`/api/projects/${encodeURIComponent(p.id)}/prompt`);
    body.querySelector("#prompt-text").textContent = res.prompt;
    body.querySelector("#prompt-area").classList.remove("hidden");
  });

  body.querySelector("#btn-copy-prompt").addEventListener("click", async () => {
    const text = body.querySelector("#prompt-text").textContent;
    try {
      await navigator.clipboard.writeText(text);
      showToast("启动 Prompt 已复制");
    } catch (_) {
      showToast("请手动选中复制");
    }
  });

  body.querySelector("#add-task-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await api(`/api/projects/${encodeURIComponent(p.id)}/tasks`, {
      method: "POST",
      body: JSON.stringify({ title: fd.get("title") }),
    });
    showToast("任务已添加");
    await loadDashboard();
  });

  body.querySelectorAll(".toggle-task").forEach((btn) =>
    btn.addEventListener("click", async () => {
      await api(`/api/tasks/${encodeURIComponent(btn.dataset.tid)}`, {
        method: "PATCH",
        body: JSON.stringify({ status: btn.dataset.next }),
      });
      await loadDashboard();
    })
  );
  body.querySelectorAll(".del-task").forEach((btn) =>
    btn.addEventListener("click", async () => {
      await api(`/api/tasks/${encodeURIComponent(btn.dataset.tid)}`, { method: "DELETE" });
      await loadDashboard();
    })
  );
}

document.querySelectorAll(".nav-item").forEach((item) =>
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((x) => x.classList.remove("active"));
    item.classList.add("active");
    state.view = item.dataset.view;
    render();
  })
);

document.querySelectorAll(".qf-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelectorAll(".qf-btn").forEach((x) => x.classList.remove("active"));
    btn.classList.add("active");
    state.quickFilter = btn.dataset.qf;
    if (!["kanban", "list"].includes(state.view)) {
      state.view = "kanban";
      document.querySelectorAll(".nav-item").forEach((x) => x.classList.toggle("active", x.dataset.view === "kanban"));
    }
    render();
  })
);

document.getElementById("search-input").addEventListener("input", (e) => {
  state.query = e.target.value;
  render();
});

document.getElementById("btn-rescan").addEventListener("click", async () => {
  await api("/api/rescan", { method: "POST" });
  showToast(state.offline ? "当前为离线模式，请运行 claude-board 实时扫描" : "已重新扫描本地数据源");
  await loadDashboard();
});

const modal = document.getElementById("project-modal");
const openModal = () => modal.classList.remove("hidden");
const closeModal = () => modal.classList.add("hidden");
document.getElementById("btn-new-project").addEventListener("click", openModal);
document.getElementById("btn-top-new").addEventListener("click", openModal);
document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("modal-cancel").addEventListener("click", closeModal);
document.getElementById("drawer-close").addEventListener("click", closeDrawer);
document.getElementById("drawer-backdrop").addEventListener("click", closeDrawer);

document.getElementById("new-project-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = Object.fromEntries(fd.entries());
  payload.tags = String(payload.tags || "").split(",").map((s) => s.trim()).filter(Boolean);
  await api("/api/projects", { method: "POST", body: JSON.stringify(payload) });
  e.target.reset();
  closeModal();
  showToast("项目已创建");
  await loadDashboard();
});

loadDashboard();
