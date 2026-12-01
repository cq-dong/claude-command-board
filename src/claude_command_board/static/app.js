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
    window_days: 7,
    total_messages: 286,
    self_message_count: 14,
    mentions_me_count: 5,
    high_relevance_groups: 1,
    my_active_groups: 2,
    messages_new: 18,
    latest_message_text: "2026-12-01 09:30",
    databases: 1,
    wal_fallbacks: 0,
    seconds: 0.2,
    projects: [
      {
        project: "Q4 增长与投放",
        group: "Q4 增长投放执行群",
        group_id: "10000000001@chatroom",
        message_count: 192,
        candidate_count: 2,
        active_senders: 11,
        self_message_count: 11,
        mentions_me_count: 4,
        relevance: { score: 88, level: "高相关", tier: "high", reasons: ["我发言 11 次", "@我/全体 4 次", "待复核事项 2 条", "24h 内活跃"] },
        topics: ["支付回调", "沙箱环境", "投放预算", "落地页"],
        summary: "近 7 天共 192 条消息（11 人参与）；热词：支付回调、沙箱环境、投放预算、落地页；我发言 11 条 / 提及我 4 条；含 2 条待复核事项。",
        top_speakers: [{ sender: "林产品", count: 48, is_self: false }, { sender: "我", count: 11, is_self: true }],
        recent_messages: [
          { sent_at_text: "2026-12-01 09:30", sender: "林产品", is_self: false, mentions_me: true, text: "@我方负责人 支付回调接口阻塞了，沙箱环境暂时无法回传事件。" },
          { sent_at_text: "2026-12-01 09:12", sender: "我", is_self: true, mentions_me: false, text: "收到，我下午先把回调日志抓出来定位。" },
        ],
        my_interactions: [
          { project: "Q4 增长与投放", group: "Q4 增长投放执行群", group_id: "10000000001@chatroom", sent_at_text: "2026-12-01 09:30", sender: "林产品", is_self: false, mentions_me: true, role: "@我/全体", text: "@我方负责人 支付回调接口阻塞了，沙箱环境暂时无法回传事件。" },
          { project: "Q4 增长与投放", group: "Q4 增长投放执行群", group_id: "10000000001@chatroom", sent_at_text: "2026-12-01 09:12", sender: "我", is_self: true, mentions_me: false, role: "我发送", text: "收到，我下午先把回调日志抓出来定位。" },
        ],
        latest_text: "2026-12-01 09:30",
      },
      {
        project: "华东客户交付",
        group: "华东客户交付验收群",
        group_id: "10000000002@chatroom",
        message_count: 94,
        candidate_count: 1,
        active_senders: 7,
        self_message_count: 3,
        mentions_me_count: 1,
        relevance: { score: 52, level: "中相关", tier: "medium", reasons: ["我发言 3 次", "@我/全体 1 次", "待复核事项 1 条", "24h 内活跃"] },
        topics: ["验收报告", "演示链接", "客户反馈"],
        summary: "近 7 天共 94 条消息（7 人参与）；热词：验收报告、演示链接、客户反馈；我发言 3 条 / 提及我 1 条；含 1 条待复核事项。",
        top_speakers: [{ sender: "赵交付", count: 32, is_self: false }, { sender: "我", count: 3, is_self: true }],
        recent_messages: [
          { sent_at_text: "2026-12-01 08:45", sender: "赵交付", is_self: false, mentions_me: true, text: "@所有人 验收报告与演示链接最晚周四 18:00 前提交给客户方。" },
        ],
        my_interactions: [
          { project: "华东客户交付", group: "华东客户交付验收群", group_id: "10000000002@chatroom", sent_at_text: "2026-12-01 08:45", sender: "赵交付", is_self: false, mentions_me: true, role: "@我/全体", text: "@所有人 验收报告与演示链接最晚周四 18:00 前提交给客户方。" },
        ],
        latest_text: "2026-12-01 08:45",
      },
    ],
    my_interactions: [
      { project: "Q4 增长与投放", group: "Q4 增长投放执行群", group_id: "10000000001@chatroom", sent_at_text: "2026-12-01 09:30", sender: "林产品", is_self: false, mentions_me: true, role: "@我/全体", text: "@我方负责人 支付回调接口阻塞了，沙箱环境暂时无法回传事件。" },
      { project: "Q4 增长与投放", group: "Q4 增长投放执行群", group_id: "10000000001@chatroom", sent_at_text: "2026-12-01 09:12", sender: "我", is_self: true, mentions_me: false, role: "我发送", text: "收到，我下午先把回调日志抓出来定位。" },
      { project: "华东客户交付", group: "华东客户交付验收群", group_id: "10000000002@chatroom", sent_at_text: "2026-12-01 08:45", sender: "赵交付", is_self: false, mentions_me: true, role: "@我/全体", text: "@所有人 验收报告与演示链接最晚周四 18:00 前提交给客户方。" },
    ],
    rooms_cache: [
      { id: "10000000001@chatroom", group: "Q4 增长投放执行群", message_count: 192, last_text: "2026-12-01 09:30" },
      { id: "10000000002@chatroom", group: "华东客户交付验收群", message_count: 94, last_text: "2026-12-01 08:45" },
      { id: "10000000003@chatroom", group: "素材设计与审稿群", message_count: 64, last_text: "2026-12-01 07:10" },
    ],
    items: [
      {
        uid: "10000000001@chatroom:message_0.db:101",
        project: "Q4 增长与投放",
        group: "Q4 增长投放执行群",
        group_id: "10000000001@chatroom",
        source: "message_0.db",
        message_id: 101,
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
        group_id: "10000000002@chatroom",
        source: "message_0.db",
        message_id: 205,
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
        group_id: "10000000001@chatroom",
        source: "message_0.db",
        message_id: 108,
        kind: "行动候选",
        sender: "陈运营",
        sent_at_text: "2026-12-01 08:10",
        excerpt: "请研发同学今天下班前确认落地页埋点字段并更新文档。",
        board_action: "pending",
      },
    ],
  },
};

const initialViewParam = new URLSearchParams(window.location.search).get("view");
const LOCAL_API_BASE = window.location.protocol === "file:" ? "http://127.0.0.1:8765" : "";
const state = {
  data: null,
  offline: false,
  apiBase: LOCAL_API_BASE,
  view: ["kanban", "list", "signals", "plans"].includes(initialViewParam) ? initialViewParam : "kanban",
  quickFilter: "all",
  query: "",
  activeProjectId: null,
  wxScopeType: "all",
  wxScopeValue: "all",
  wxKind: "all",
  wxTab: "overview",
  wxRelFilter: "all",
  wxQuery: "",
  wgDraft: [],
  wgSearch: "",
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
  const target = url.startsWith("http") ? url : `${state.apiBase}${url}`;
  const res = await fetch(target, {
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
  if (url === "/api/signals/status" && method === "POST") {
    const sig = (state.data.signals.items || []).find((x) => x.uid === body.uid);
    if (sig) {
      sig.board_action = body.action || "reviewed";
      saveOfflineData();
    }
    return { ok: true };
  }
  if (url === "/api/wechat/groups" && method === "GET") {
    const tracked = (state.data.signals?.projects || []).map((p) => ({ id: p.group_id, group: p.group, project: p.project }));
    return { root: "offline://", tracked, rooms: state.data.signals?.rooms_cache || [] };
  }
  if (url === "/api/wechat/groups" && method === "PUT") {
    state.data.signals.projects = (body.groups || []).map((g) => ({
      group_id: g.id,
      group: g.group,
      project: g.project,
      message_count: 0,
      candidate_count: (state.data.signals.items || []).filter((it) => it.group_id === g.id).length,
      latest_text: "离线",
    }));
    saveOfflineData();
    return { saved: state.data.signals.projects.length };
  }
  if (url === "/api/wechat/discover" && method === "POST") {
    return { rooms: state.data.signals?.rooms_cache || [] };
  }
  if (url === "/api/wechat/refresh" && method === "POST") {
    return { ok: true };
  }
  return {};
}

async function loadDashboard() {
  try {
    state.offline = false;
    state.data = await api("/api/dashboard");
  } catch (err) {
    if (window.location.protocol === "file:" || window.__BOOTSTRAP_DATA__) {
      state.offline = true;
      state.data = loadOfflineData();
    } else {
      showToast(`本地服务连接失败：${err.message}，请稍候重试`);
      if (!state.data) {
        const banner = document.getElementById("offline-banner");
        if (banner) {
          banner.classList.remove("hidden");
          banner.innerHTML = `<span>本地服务暂时不可达（<code>${esc(err.message)}</code>），不会切换演示数据。<button class="btn btn-sm" id="btn-retry-live" style="margin-left:8px;">重新连接</button></span>`;
          banner.querySelector("#btn-retry-live")?.addEventListener("click", loadDashboard);
        }
      }
      return;
    }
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

  document.querySelectorAll(".nav-item").forEach((x) => x.classList.toggle("active", x.dataset.view === state.view));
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
  const sig = state.data.signals || { enabled: false, items: [], projects: [] };
  const boardProjects = (state.data.projects || []).filter((p) => p.status !== "archived");
  const targetOptions = boardProjects.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");
  const el = document.getElementById("view-container");

  if (!sig.enabled) {
    el.innerHTML = `<div class="empty">当前未接入微信信号源（状态：${esc(sig.health || "未接入")}）。<br/>启动服务时传入 <code>--wechat-signals "$HOME/Library/Application Support/WeChat Project Pilot/project.db"</code> 即可自动接入。</div>`;
    return;
  }

  const wxProjects = sig.projects || [];
  const allItems = sig.items || [];
  const totalMessages = sig.total_messages ?? wxProjects.reduce((a, b) => a + (b.message_count || 0), 0);
  const totalSelfMessages = sig.self_message_count ?? wxProjects.reduce((a, b) => a + (b.self_message_count || 0), 0);
  const totalMentionsMe = sig.mentions_me_count ?? wxProjects.reduce((a, b) => a + (b.mentions_me_count || 0), 0);
  const pendingCount = allItems.filter((x) => (x.board_action || "pending") === "pending").length;
  const handledCount = allItems.length - pendingCount;

  const relOf = (gp) => {
    if (gp.relevance && typeof gp.relevance.score === "number") return gp.relevance;
    const cand = gp.candidate_count || 0;
    const selfC = gp.self_message_count || 0;
    const menC = gp.mentions_me_count || 0;
    const score = Math.min(100, selfC * 12 + menC * 10 + cand * 6 + (gp.message_count > 0 ? 10 : 0));
    const tier = score >= 55 ? "high" : score >= 25 ? "medium" : "low";
    const level = tier === "high" ? "高相关" : tier === "medium" ? "中相关" : "低相关";
    return { score, level, tier, reasons: cand ? [`待复核事项 ${cand} 条`] : ["近期无直接互动"] };
  };

  const sortedGroups = [...wxProjects].sort((a, b) => {
    const ra = relOf(a).score;
    const rb = relOf(b).score;
    if (rb !== ra) return rb - ra;
    return (b.message_count || 0) - (a.message_count || 0);
  });
  const highRelCount = sortedGroups.filter((g) => relOf(g).tier === "high").length;
  const myActiveGroupCount = sortedGroups.filter((g) => (g.self_message_count || 0) > 0 || (g.mentions_me_count || 0) > 0).length;

  // Build project aggregation map
  const projAgg = new Map();
  for (const gp of wxProjects) {
    if (!projAgg.has(gp.project)) {
      projAgg.set(gp.project, { name: gp.project, groups: 0, messages: 0, candidates: 0, selfCount: 0, mentionCount: 0 });
    }
    const entry = projAgg.get(gp.project);
    entry.groups += 1;
    entry.messages += gp.message_count || 0;
    entry.candidates += gp.candidate_count || 0;
    entry.selfCount += gp.self_message_count || 0;
    entry.mentionCount += gp.mentions_me_count || 0;
  }

  const scopedGroups = sortedGroups.filter((gp) => {
    if (state.wxScopeType === "project" && gp.project !== state.wxScopeValue) return false;
    if (state.wxScopeType === "group" && gp.group_id !== state.wxScopeValue) return false;
    return true;
  });

  const scopedItems = allItems.filter((item) => {
    if (state.wxScopeType === "project" && item.project !== state.wxScopeValue) return false;
    if (state.wxScopeType === "group" && item.group_id !== state.wxScopeValue) return false;
    return true;
  });

  const allInteractions = (sig.my_interactions && sig.my_interactions.length
    ? sig.my_interactions
    : wxProjects.flatMap((gp) => gp.my_interactions || [])
  ).filter((it) => {
    if (state.wxScopeType === "project" && it.project !== state.wxScopeValue) return false;
    if (state.wxScopeType === "group" && it.group_id !== state.wxScopeValue) return false;
    return true;
  });

  const q = state.wxQuery.trim().toLowerCase();
  const visibleItems = scopedItems.filter((item) => {
    const act = item.board_action || "pending";
    if (state.wxKind === "pending" && act !== "pending") return false;
    if (state.wxKind === "reviewed" && act !== "reviewed") return false;
    if (state.wxKind === "promoted" && act !== "promoted") return false;
    if (!["all", "pending", "reviewed", "promoted"].includes(state.wxKind) && item.kind !== state.wxKind) return false;
    if (q) {
      const hay = `${item.project} ${item.group} ${item.sender} ${item.excerpt} ${item.kind}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const scopeButtons = [
    `<button class="wx-scope-btn ${state.wxScopeType === "all" ? "active" : ""}" data-st="all" data-sv="all">
      <div class="wx-scope-name"><span>全部项目</span><span>${allItems.length}</span></div>
      <div class="wx-scope-meta">共 ${wxProjects.length} 个群 · ${totalMessages} 条消息</div>
    </button>`,
  ];
  if (projAgg.size > 0) {
    scopeButtons.push(`<div class="wx-section-label">按项目聚合 (${projAgg.size})</div>`);
    for (const pg of projAgg.values()) {
      const active = state.wxScopeType === "project" && state.wxScopeValue === pg.name;
      scopeButtons.push(`<button class="wx-scope-btn ${active ? "active" : ""}" data-st="project" data-sv="${esc(pg.name)}">
        <div class="wx-scope-name"><span>${esc(pg.name)}</span><span>${pg.candidates}</span></div>
        <div class="wx-scope-meta">${pg.groups} 个群 · ${pg.messages} 条消息</div>
      </button>`);
    }
  }
  scopeButtons.push(`<div class="wx-section-label">按群聊查看 (${wxProjects.length})</div>`);
  for (const gp of sortedGroups) {
    const active = state.wxScopeType === "group" && state.wxScopeValue === gp.group_id;
    const rel = relOf(gp);
    const myBit = (gp.self_message_count || 0) || (gp.mentions_me_count || 0)
      ? ` · 我${gp.self_message_count || 0}/@${gp.mentions_me_count || 0}`
      : "";
    scopeButtons.push(`<button class="wx-scope-btn ${active ? "active" : ""}" data-st="group" data-sv="${esc(gp.group_id)}">
      <div class="wx-scope-name"><span>${esc(gp.group)}</span><span class="wx-rel-dot wx-rel-${rel.tier}">${esc(rel.level)}</span></div>
      <div class="wx-scope-meta">${esc(gp.project)} · ${gp.message_count || 0} 条${myBit}</div>
    </button>`);
  }

  const kinds = ["all", "风险或变更候选", "截止候选", "行动候选", "里程碑候选", "pending", "reviewed", "promoted"];
  const kindLabels = { all: "全部", pending: "未复核", reviewed: "已复核", promoted: "已转任务" };
  const chipsHtml = kinds
    .map((k) => {
      const cnt =
        k === "all"
          ? scopedItems.length
          : k === "pending"
          ? scopedItems.filter((x) => (x.board_action || "pending") === "pending").length
          : k === "reviewed"
          ? scopedItems.filter((x) => (x.board_action || "pending") === "reviewed").length
          : k === "promoted"
          ? scopedItems.filter((x) => (x.board_action || "pending") === "promoted").length
          : scopedItems.filter((x) => x.kind === k).length;
      return `<button class="wx-chip ${state.wxKind === k ? "active" : ""}" data-kind="${esc(k)}">${esc(kindLabels[k] || k)} (${cnt})</button>`;
    })
    .join("");

  const cardsHtml = visibleItems.length
    ? visibleItems
        .map((item) => {
          const act = item.board_action || "pending";
          const done = act !== "pending";
          const cls = item.kind.includes("风险") ? "urgent" : item.kind.includes("截止") ? "high" : item.kind.includes("里程碑") ? "low" : "medium";
          const copyText = `[${item.group}] ${item.sent_at_text} ${item.sender}: ${item.excerpt}`;
          return `<article class="signal-card ${done ? "done" : ""}">
            <div class="signal-bar">
              <div>
                <span class="pill prio-${cls}">${esc(item.kind)}</span>
                <strong style="margin-left:8px;">${esc(item.project)}</strong> · <span style="color:var(--muted);">${esc(item.group)}</span>
              </div>
              <span style="font-size:12px;color:var(--muted);">${esc(item.sent_at_text)}</span>
            </div>
            <div style="font-size:14px;word-break:break-word;">${esc(item.excerpt)}</div>
            <div class="signal-actions" style="justify-content:space-between;">
              <span style="font-size:12px;color:var(--muted);">发言人：${esc(item.sender)}${item.source ? ` · 来源：${esc(item.source)} #${esc(item.message_id)}` : ""}</span>
              <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                <button class="btn btn-sm wx-copy-btn" data-copy="${esc(copyText)}">复制原文</button>
                <button class="btn btn-sm wx-review-btn" data-uid="${esc(item.uid)}" data-next="${act === "reviewed" ? "pending" : "reviewed"}">${act === "reviewed" ? "已复核" : "标为已复核"}</button>
                ${
                  act === "promoted"
                    ? `<span class="tag-chip" style="background:var(--accent-soft);color:var(--accent);">已转项目任务</span>`
                    : `<select class="input signal-target" style="width:170px;padding:4px 8px;font-size:12px;" data-uid="${esc(item.uid)}">${targetOptions}</select>
                       <button class="btn btn-primary btn-sm promote-btn" data-uid="${esc(item.uid)}">转为任务</button>
                       <button class="btn btn-sm dismiss-btn" data-uid="${esc(item.uid)}">忽略</button>`
                }
              </div>
            </div>
          </article>`;
        })
        .join("")
    : `<div class="empty">当前筛选条件下没有微信候选事项。</div>`;

  const filteredOverviewGroups = scopedGroups.filter((gp) => {
    const rel = relOf(gp);
    if (state.wxRelFilter === "high" && rel.tier !== "high") return false;
    if (state.wxRelFilter === "mine" && !(gp.self_message_count > 0 || gp.mentions_me_count > 0)) return false;
    if (state.wxRelFilter === "active" && !(gp.message_count > 0)) return false;
    if (q) {
      const hay = `${gp.project} ${gp.group} ${gp.summary || ""} ${(gp.topics || []).join(" ")} ${(gp.top_speakers || []).map((s) => s.sender).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const overviewCardsHtml = filteredOverviewGroups.length
    ? filteredOverviewGroups
        .map((gp) => {
          const rel = relOf(gp);
          const topicsHtml = (gp.topics || []).length
            ? `<div class="wx-topic-row">${gp.topics.map((t) => `<span class="tag-chip"># ${esc(t)}</span>`).join("")}</div>`
            : "";
          const speakersHtml = (gp.top_speakers || []).length
            ? `<div class="wx-speaker-row">高频发言：${gp.top_speakers
                .map((s) => `<span class="wx-speaker-pill ${s.is_self ? "is-self" : ""}">${esc(s.sender)} (${s.count})</span>`)
                .join("")}</div>`
            : "";
          const recentHtml = (gp.recent_messages || []).length
            ? `<div class="wx-recent-box">${gp.recent_messages
                .slice(0, state.wxScopeType === "group" ? 5 : 3)
                .map(
                  (m) => `<div class="wx-recent-line">
                    <span class="wx-recent-who ${m.is_self ? "is-self" : m.mentions_me ? "is-mention" : ""}">${esc(m.sender)}${m.is_self ? " (我)" : m.mentions_me ? " (@我)" : ""}</span>
                    <span class="wx-recent-txt">${esc(m.text)}</span>
                    <span class="wx-recent-ts">${esc((m.sent_at_text || "").slice(5, 16))}</span>
                  </div>`
                )
                .join("")}</div>`
            : `<div class="wx-recent-empty">窗口期暂无文本消息预览（点击右上角「立即刷新微信数据」可补全近期聊天气泡）。</div>`;
          return `<article class="wx-overview-card">
            <div class="wx-ov-head">
              <div>
                <div class="wx-ov-title">
                  <strong>${esc(gp.group)}</strong>
                  <span class="tag-chip">${esc(gp.project)}</span>
                </div>
                <div class="wx-ov-sub">${gp.message_count || 0} 条消息 · ${gp.active_senders || 0} 人发言 · 最新 ${esc(gp.latest_text || "无")}</div>
              </div>
              <div class="wx-ov-score">
                <span class="wx-rel-badge wx-rel-${rel.tier}">${esc(rel.level)} · ${rel.score}分</span>
                <button class="btn btn-sm wx-drill-btn" data-gid="${esc(gp.group_id)}">聚焦此群</button>
              </div>
            </div>
            <div class="wx-ov-summary">${esc(gp.summary || `近 ${sig.window_days || 7} 天共 ${gp.message_count || 0} 条群消息。`)}</div>
            <div class="wx-rel-reasons">
              <span class="wx-reason-pill mine">我发言 ${gp.self_message_count || 0}</span>
              <span class="wx-reason-pill mention">@我/全体 ${gp.mentions_me_count || 0}</span>
              <span class="wx-reason-pill cand">待复核 ${gp.candidate_count || 0}</span>
              ${(rel.reasons || [])
                .filter((r) => !/^(我发言|@我|待复核)/.test(r))
                .map((r) => `<span class="wx-reason-pill">${esc(r)}</span>`)
                .join("")}
            </div>
            ${topicsHtml}
            ${speakersHtml}
            ${recentHtml}
          </article>`;
        })
        .join("")
    : `<div class="empty">当前筛选下没有匹配的群聊概览。</div>`;

  const visibleInteractions = allInteractions.filter((it) => {
    if (!q) return true;
    const hay = `${it.project} ${it.group} ${it.sender} ${it.text} ${it.role}`.toLowerCase();
    return hay.includes(q);
  });
  const interactionsHtml = visibleInteractions.length
    ? visibleInteractions
        .map(
          (it) => `<article class="signal-card wx-inter-card">
            <div class="signal-bar">
              <div>
                <span class="pill ${it.is_self ? "prio-low" : "prio-high"}">${esc(it.role || (it.is_self ? "我发送" : "@我/全体"))}</span>
                <strong style="margin-left:8px;">${esc(it.group)}</strong> · <span style="color:var(--muted);">${esc(it.project)}</span>
              </div>
              <span style="font-size:12px;color:var(--muted);">${esc(it.sent_at_text)}</span>
            </div>
            <div style="font-size:13.5px;word-break:break-word;">${esc(it.text)}</div>
            <div style="margin-top:8px;font-size:12px;color:var(--muted);display:flex;justify-content:space-between;align-items:center;">
              <span>发言人：${esc(it.sender)}${it.kind ? ` · 命中：${esc(it.kind)}` : ""}</span>
              <button class="btn btn-sm wx-drill-btn" data-gid="${esc(it.group_id)}">查看所在群</button>
            </div>
          </article>`
        )
        .join("")
    : `<div class="empty">最近 ${sig.window_days || 7} 天在当前范围内暂无「我发送」或「@我/全体」的互动记录。如果刚升级，点右上角「立即刷新微信数据」后会重新识别你的账号发言与提及记录。</div>`;

  const subTabsHtml = `
    <div class="wx-subtabs">
      <button class="wx-subtab ${state.wxTab === "overview" ? "active" : ""}" data-tab="overview">近期群聊概览与相关性 (${scopedGroups.length})</button>
      <button class="wx-subtab ${state.wxTab === "interactions" ? "active" : ""}" data-tab="interactions">我的互动 (${allInteractions.length})</button>
      <button class="wx-subtab ${state.wxTab === "signals" ? "active" : ""}" data-tab="signals">待复核项目事项 (${scopedItems.length})</button>
    </div>
  `;

  let mainPanelHtml = "";
  if (state.wxTab === "overview") {
    const relChips = [
      ["all", `全部群 (${scopedGroups.length})`],
      ["high", `高相关 (${scopedGroups.filter((g) => relOf(g).tier === "high").length})`],
      ["mine", `有我互动 (${scopedGroups.filter((g) => (g.self_message_count || 0) > 0 || (g.mentions_me_count || 0) > 0).length})`],
      ["active", `有新消息 (${scopedGroups.filter((g) => (g.message_count || 0) > 0).length})`],
    ];
    mainPanelHtml = `
      <div class="wx-toolbar">
        <div class="wx-chips">${relChips.map(([k, lbl]) => `<button class="wx-rel-chip ${state.wxRelFilter === k ? "active" : ""}" data-rel="${k}">${esc(lbl)}</button>`).join("")}</div>
        <input id="wx-search-input" class="input" style="width:230px;" type="search" value="${esc(state.wxQuery)}" placeholder="筛选群名、热词或发言人" />
      </div>
      <div class="wx-overview-grid">${overviewCardsHtml}</div>
    `;
  } else if (state.wxTab === "interactions") {
    mainPanelHtml = `
      <div class="wx-toolbar">
        <div style="font-size:12.5px;color:var(--muted);">汇总你在追踪群里发出的消息与被 @/全体提及的动态</div>
        <input id="wx-search-input" class="input" style="width:230px;" type="search" value="${esc(state.wxQuery)}" placeholder="筛选互动内容、群名或发言人" />
      </div>
      <div class="signal-list">${interactionsHtml}</div>
    `;
  } else {
    mainPanelHtml = `
      <div class="wx-toolbar">
        <div class="wx-chips">${chipsHtml}</div>
        <input id="wx-search-input" class="input" style="width:230px;" type="search" value="${esc(state.wxQuery)}" placeholder="筛选原文、发言人或群名" />
      </div>
      <div class="signal-list">${cardsHtml}</div>
    `;
  }

  const warnHtml = sig.warning
    ? `<div class="banner" style="margin-bottom:14px;"><span><strong>同步提示：</strong>${esc(sig.warning)}</span></div>`
    : "";

  el.innerHTML = `
    <div class="wx-headbar">
      <div>
        <div style="font-weight:700;font-size:15px;">微信项目看板 · ${esc(sig.health || "可用")}</div>
        <div style="font-size:12px;color:var(--muted);">最近刷新 ${esc(sig.generated_at_text || "无")} · 最近可用快照 ${esc(sig.last_usable_text || sig.generated_at_text || "无")}</div>
      </div>
      <div class="wx-head-actions">
        <button class="btn btn-sm" id="btn-wx-manage">管理追踪群聊 (${wxProjects.length})</button>
        <button class="btn btn-sm" id="btn-wx-track-all">一键追踪全部活跃群</button>
        <button class="btn btn-primary btn-sm" id="btn-wx-refresh">立即刷新微信数据</button>
      </div>
    </div>
    ${warnHtml}
    <section class="wx-metrics">
      <div class="stat-card"><div class="stat-label">追踪群 / 高相关</div><div class="stat-val">${wxProjects.length} / ${highRelCount}</div><div class="stat-sub">最近 ${sig.window_days || 7} 天 · ${myActiveGroupCount} 个群有我互动</div></div>
      <div class="stat-card"><div class="stat-label">窗口期群消息</div><div class="stat-val">${totalMessages}</div><div class="stat-sub">本轮新增 ${sig.messages_new || 0} 条 · 最新 ${esc(sig.latest_message_text || "无")}</div></div>
      <div class="stat-card"><div class="stat-label">我的互动 (发/@我)</div><div class="stat-val">${totalSelfMessages} / ${totalMentionsMe}</div><div class="stat-sub">我发送 ${totalSelfMessages} 条 · @我/全体 ${totalMentionsMe} 条</div></div>
      <div class="stat-card"><div class="stat-label">待复核事项</div><div class="stat-val">${allItems.length}</div><div class="stat-sub">已处理 ${handledCount} 条 · 待处理 ${pendingCount} 条</div></div>
    </section>
    <div class="wx-layout">
      <aside class="wx-panel">
        <h3 class="wx-panel-title"><span>追踪项目与群</span><button class="btn btn-sm" id="btn-wx-manage-side" style="padding:3px 8px;">配置</button></h3>
        <div class="wx-scope-list">${scopeButtons.join("")}</div>
      </aside>
      <section>
        ${subTabsHtml}
        ${mainPanelHtml}
      </section>
    </div>
  `;

  el.querySelectorAll(".wx-scope-btn").forEach((b) =>
    b.addEventListener("click", () => {
      state.wxScopeType = b.dataset.st;
      state.wxScopeValue = b.dataset.sv;
      renderSignals();
    })
  );
  el.querySelectorAll(".wx-subtab").forEach((b) =>
    b.addEventListener("click", () => {
      state.wxTab = b.dataset.tab;
      renderSignals();
    })
  );
  el.querySelectorAll(".wx-rel-chip").forEach((b) =>
    b.addEventListener("click", () => {
      state.wxRelFilter = b.dataset.rel;
      renderSignals();
    })
  );
  el.querySelectorAll(".wx-drill-btn").forEach((b) =>
    b.addEventListener("click", () => {
      state.wxScopeType = "group";
      state.wxScopeValue = b.dataset.gid;
      state.wxTab = "overview";
      renderSignals();
    })
  );
  el.querySelectorAll(".wx-chip").forEach((b) =>
    b.addEventListener("click", () => {
      state.wxKind = b.dataset.kind;
      renderSignals();
    })
  );
  const wxSearchEl = el.querySelector("#wx-search-input");
  if (wxSearchEl) {
    wxSearchEl.addEventListener("input", (e) => {
      state.wxQuery = e.target.value;
      renderSignals();
    });
  }
  el.querySelector("#btn-wx-manage").addEventListener("click", openWechatGroupManager);
  el.querySelector("#btn-wx-manage-side").addEventListener("click", openWechatGroupManager);
  el.querySelector("#btn-wx-refresh").addEventListener("click", () => triggerWechatRefresh(false));
  el.querySelector("#btn-wx-track-all").addEventListener("click", () => triggerWechatRefresh(true));

  el.querySelectorAll(".wx-copy-btn").forEach((b) =>
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        showToast("已复制原文");
      } catch (_) {
        showToast("复制失败");
      }
    })
  );
  el.querySelectorAll(".wx-review-btn").forEach((b) =>
    b.addEventListener("click", async () => {
      await api("/api/signals/status", { method: "POST", body: JSON.stringify({ uid: b.dataset.uid, action: b.dataset.next }) });
      showToast(b.dataset.next === "reviewed" ? "已标为复核" : "已恢复待复核");
      await loadDashboard();
    })
  );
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

function setWgStatus(msg, tone = "info") {
  const el = document.getElementById("wg-status");
  if (!el) return;
  if (!msg) {
    el.classList.add("hidden");
    el.classList.remove("error", "busy");
    el.textContent = "";
    return;
  }
  const isError = tone === true || tone === "error";
  const isBusy = tone === "busy";
  el.textContent = msg;
  el.classList.remove("hidden");
  el.classList.toggle("error", isError);
  el.classList.toggle("busy", isBusy);
}

function setWgActionsDisabled(disabled) {
  ["wg-discover", "wg-select-all", "wg-track-all-now", "wg-save"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.disabled = disabled;
  });
}

async function runWithBusy(btn, baseText, task) {
  if (!btn) return task();
  const prevText = btn.textContent;
  btn.disabled = true;
  const started = Date.now();
  const tick = () => {
    const sec = Math.floor((Date.now() - started) / 1000);
    btn.textContent = `${baseText} (${sec}s)`;
  };
  tick();
  const timer = setInterval(tick, 1000);
  try {
    return await task();
  } finally {
    clearInterval(timer);
    btn.disabled = false;
    btn.textContent = prevText;
  }
}

async function triggerWechatRefresh(trackAll, triggerBtn = null) {
  const btn = triggerBtn || document.getElementById(trackAll ? "btn-wx-track-all" : "btn-wx-refresh");
  const label = trackAll ? "正在追踪全部活跃群并解密刷新" : "正在解密刷新微信数据";
  showToast(`${label}，请稍候（约 12–20 秒）...`);
  return runWithBusy(btn, trackAll ? "追踪并刷新中" : "刷新中", async () => {
    try {
      const res = await api("/api/wechat/refresh", {
        method: "POST",
        body: JSON.stringify({ days: 7, track_all: trackAll }),
      });
      showToast(`刷新完成：追踪 ${res.groups ?? "?"} 个群，新增 ${res.messages_new ?? 0} 条消息`);
      await loadDashboard();
    } catch (err) {
      showToast("刷新失败：" + err.message);
    }
  });
}

async function openWechatGroupManager() {
  const modal = document.getElementById("wechat-groups-modal");
  modal.classList.remove("hidden");
  setWgStatus("");
  document.getElementById("wg-list").innerHTML = `<div class="empty">正在读取群配置...</div>`;
  try {
    const data = await api("/api/wechat/groups");
    hydrateGroupDraft(data.tracked || [], data.rooms || []);
    renderGroupManagerList();
    if ((data.rooms || []).length > 0) {
      setWgStatus(`已载入 ${(data.rooms || []).length} 个近 30 天活跃微信群（当前追踪 ${(data.tracked || []).length} 个）。勾选后点右下角「保存并刷新微信数据」即可生效。`);
    } else {
      setWgStatus("当前仅显示已追踪群；点击「重新扫描全部微信群」可列出本机所有微信群（约 12–18 秒）。");
    }
  } catch (err) {
    setWgStatus("加载失败：" + err.message, true);
    document.getElementById("wg-list").innerHTML = `<div class="empty">加载失败：${esc(err.message)}</div>`;
  }
}

function hydrateGroupDraft(tracked, rooms) {
  const trackedMap = new Map(tracked.map((t) => [t.id, t]));
  const combined = new Map();
  for (const t of tracked) {
    combined.set(t.id, {
      id: t.id,
      group: t.group || t.id,
      project: t.project || "全部微信群",
      checked: true,
      meta: "当前已追踪",
    });
  }
  for (const r of rooms) {
    const existing = combined.get(r.id);
    const metaText = `${r.message_count || 0} 条 · 最新 ${r.last_text || "无"}`;
    if (existing) {
      if (r.group && r.group !== r.id) existing.group = r.group;
      existing.meta = metaText;
    } else {
      combined.set(r.id, {
        id: r.id,
        group: r.group || r.id,
        project: "全部微信群",
        checked: trackedMap.has(r.id),
        meta: metaText,
      });
    }
  }
  state.wgDraft = [...combined.values()];
}

function renderGroupManagerList() {
  const q = state.wgSearch.trim().toLowerCase();
  const visible = state.wgDraft.filter((g) => !q || `${g.group} ${g.project} ${g.id}`.toLowerCase().includes(q));
  const checkedCount = state.wgDraft.filter((g) => g.checked).length;
  document.getElementById("wg-summary").textContent = `已勾选 ${checkedCount} / ${state.wgDraft.length} 个群`;
  const selAllBtn = document.getElementById("wg-select-all");
  if (selAllBtn) {
    const allVisibleChecked = visible.length > 0 && visible.every((g) => g.checked);
    selAllBtn.textContent = allVisibleChecked ? "取消全选当前列表" : "全选当前列表";
  }
  const listEl = document.getElementById("wg-list");
  if (!visible.length) {
    listEl.innerHTML = `<div class="empty">没有匹配的群聊。点击「扫描本机全部微信群」可读取微信内所有群。</div>`;
    return;
  }
  listEl.innerHTML = visible
    .map(
      (g) => `<div class="wg-row">
        <input type="checkbox" class="wg-check" data-gid="${esc(g.id)}" ${g.checked ? "checked" : ""} />
        <div>
          <div style="font-weight:600;font-size:13px;">${esc(g.group)}</div>
          <div style="font-size:11px;color:var(--muted);">${esc(g.meta)} · ${esc(g.id)}</div>
        </div>
        <input class="input wg-proj" style="padding:5px 8px;font-size:12px;" data-gid="${esc(g.id)}" value="${esc(g.project)}" placeholder="归属项目名" />
        <span class="tag-chip">${g.checked ? "追踪中" : "未追踪"}</span>
      </div>`
    )
    .join("");

  listEl.querySelectorAll(".wg-check").forEach((cb) =>
    cb.addEventListener("change", () => {
      const item = state.wgDraft.find((x) => x.id === cb.dataset.gid);
      if (item) item.checked = cb.checked;
      renderGroupManagerList();
    })
  );
  listEl.querySelectorAll(".wg-proj").forEach((inp) =>
    inp.addEventListener("input", () => {
      const item = state.wgDraft.find((x) => x.id === inp.dataset.gid);
      if (item) item.project = inp.value;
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
const wgModal = document.getElementById("wechat-groups-modal");
const closeWgModal = () => wgModal.classList.add("hidden");
document.getElementById("btn-new-project").addEventListener("click", openModal);
document.getElementById("btn-top-new").addEventListener("click", openModal);
document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("modal-cancel").addEventListener("click", closeModal);
document.getElementById("drawer-close").addEventListener("click", closeDrawer);
document.getElementById("drawer-backdrop").addEventListener("click", closeDrawer);

modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
wgModal.addEventListener("click", (e) => {
  if (e.target === wgModal) closeWgModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!wgModal.classList.contains("hidden")) closeWgModal();
  else if (!modal.classList.contains("hidden")) closeModal();
  else if (!document.getElementById("detail-drawer").classList.contains("hidden")) closeDrawer();
});

document.getElementById("wg-close").addEventListener("click", closeWgModal);
document.getElementById("wg-cancel").addEventListener("click", closeWgModal);
document.getElementById("wg-search").addEventListener("input", (e) => {
  state.wgSearch = e.target.value;
  renderGroupManagerList();
});
document.getElementById("wg-select-all").addEventListener("click", () => {
  const q = state.wgSearch.trim().toLowerCase();
  const targets = state.wgDraft.filter((g) => !q || `${g.group} ${g.project} ${g.id}`.toLowerCase().includes(q));
  if (!targets.length) return;
  const allChecked = targets.every((g) => g.checked);
  targets.forEach((g) => (g.checked = !allChecked));
  renderGroupManagerList();
  setWgStatus(
    allChecked
      ? `已取消勾选当前列表 ${targets.length} 个群。`
      : `已勾选当前列表 ${targets.length} 个群，点右下角「保存并刷新微信数据」生效。`
  );
});
document.getElementById("wg-discover").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  setWgActionsDisabled(true);
  setWgStatus("正在通过 im-mcp 解密扫描本机微信群，约需 12–18 秒，请稍候...", "busy");
  try {
    await runWithBusy(btn, "扫描中", async () => {
      try {
        const res = await api("/api/wechat/discover", { method: "POST", body: JSON.stringify({ days: 30 }) });
        const cur = state.wgDraft.filter((g) => g.checked).map((g) => ({ id: g.id, group: g.group, project: g.project }));
        hydrateGroupDraft(cur, res.rooms || []);
        renderGroupManagerList();
        setWgStatus(`扫描完成：已发现 ${(res.rooms || []).length} 个近 30 天活跃微信群，勾选后点击「保存并刷新微信数据」。`);
        showToast(`已发现 ${(res.rooms || []).length} 个微信群`);
      } catch (err) {
        setWgStatus("扫描失败：" + err.message, "error");
        showToast("扫描失败：" + err.message);
      }
    });
  } finally {
    setWgActionsDisabled(false);
  }
});
document.getElementById("wg-track-all-now").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  setWgActionsDisabled(true);
  setWgStatus("正在一键纳入全部近 7 天活跃微信群并解密刷新，约需 15–25 秒...", "busy");
  try {
    await runWithBusy(btn, "一键追踪刷新中", async () => {
      try {
        const res = await api("/api/wechat/refresh", { method: "POST", body: JSON.stringify({ days: 7, track_all: true }) });
        closeWgModal();
        showToast(`已追踪 ${res.groups ?? "?"} 个群，新增 ${res.messages_new ?? 0} 条消息`);
        await loadDashboard();
      } catch (err) {
        setWgStatus("刷新失败：" + err.message, "error");
        showToast("刷新失败：" + err.message);
      }
    });
  } finally {
    setWgActionsDisabled(false);
  }
});
document.getElementById("wg-save").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  const selected = state.wgDraft
    .filter((g) => g.checked)
    .map((g) => ({ id: g.id, group: g.group, project: g.project.trim() || "全部微信群" }));
  if (!selected.length) {
    setWgStatus("请至少勾选 1 个微信群再保存。", "error");
    return;
  }
  setWgActionsDisabled(true);
  setWgStatus(`正在保存 ${selected.length} 个群配置并解密刷新微信数据，约需 12–20 秒...`, "busy");
  try {
    await runWithBusy(btn, "保存并刷新中", async () => {
      try {
        await api("/api/wechat/groups", { method: "PUT", body: JSON.stringify({ groups: selected }) });
        const res = await api("/api/wechat/refresh", { method: "POST", body: JSON.stringify({ days: 7, track_all: false }) });
        closeWgModal();
        showToast(`已保存 ${selected.length} 个群并刷新完成（新增 ${res.messages_new ?? 0} 条）`);
        await loadDashboard();
      } catch (err) {
        setWgStatus("保存或刷新失败：" + err.message, "error");
        showToast("保存失败：" + err.message);
      }
    });
  } finally {
    setWgActionsDisabled(false);
  }
});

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

// Sync initial sidebar active tab when opened via ?view=signals
document.querySelectorAll(".nav-item").forEach((x) => x.classList.toggle("active", x.dataset.view === state.view));
loadDashboard();
