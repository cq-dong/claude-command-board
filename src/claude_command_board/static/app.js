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
        digest: {
          discussion_summary: "本周群内聚焦两件事：一是支付沙箱回调偶发丢失导致联调阻塞，林产品已 @ 我方负责人排查；二是落地页埋点字段需要研发在今天下班前定稿。",
          key_points: [
            "沙箱 Webhook 回调接口暂无事件回传，林产品已点名排查。",
            "我已回复今天下午先抓回调日志定位根因。",
            "陈运营同步要求下班前确认落地页埋点字段并更新文档。",
          ],
          relevance_note: "我直接被 @ 负责回调排查且已认领，属于当前最高优先级技术阻塞。",
          my_next_step: "抓沙箱回调日志定位证书/签名问题，同时把埋点字段文档发群确认。",
        },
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
        digest: {
          discussion_summary: "华东客户交付进入最终验收窗口，赵交付在群内通知周四 18:00 前必须把验收报告与演示链接打包交付客户方。",
          key_points: [
            "交付物包含验收报告 PDF 与可访问的演示环境链接。",
            "截止时间锁定在本周四 18:00。",
          ],
          relevance_note: "群内 @所有人 发布明确节点，需要研发侧提前确认演示环境稳定性。",
          my_next_step: "周四中午前回归演示环境并把最新链接交由赵交付合入验收包。",
        },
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
    events: [
      {
        event_id: "demo-ev-webhook",
        group_id: "10000000001@chatroom",
        group: "Q4 增长投放执行群",
        project: "Q4 增长与投放",
        title: "支付沙箱回调接口阻塞联调",
        category: "风险阻塞",
        status: "action_needed",
        priority: "urgent",
        relevance: "直接相关",
        owner: "林产品 / 我",
        due_text: "今天 18:00 前",
        summary: "沙箱环境暂时无法回传支付回调事件，林产品已 @ 我方负责人排查，我已回复今天下午先抓回调日志定位。",
        next_action: "抓取沙箱网关日志检查签名与证书，修复后在群内同步可联调时间。",
        timeline: [
          { time: "12-01 09:12", text: "我回复下午先抓回调日志定位。" },
          { time: "12-01 09:30", text: "林产品确认沙箱仍无回调事件，标记为阻塞项。" },
        ],
      },
      {
        event_id: "demo-ev-accept",
        group_id: "10000000002@chatroom",
        group: "华东客户交付验收群",
        project: "华东客户交付",
        title: "华东客户验收报告与演示链接交付",
        category: "截止节点",
        status: "tracking",
        priority: "high",
        relevance: "我参与",
        owner: "赵交付",
        due_text: "周四 18:00",
        summary: "赵交付 @所有人 同步本周四 18:00 为最终交付截止点，需汇总验收报告与演示链接。",
        next_action: "周四中午前回归演示地址并同步给赵交付。",
        timeline: [
          { time: "12-01 08:45", text: "赵交付在群内宣布周四 18:00 最终截止时间。" },
        ],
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
const normalizedInitialView = initialViewParam === "list" ? "todos" : initialViewParam === "plans" ? "recent" : initialViewParam;
const state = {
  data: null,
  offline: false,
  apiBase: LOCAL_API_BASE,
  view: ["kanban", "todos", "recent", "signals"].includes(normalizedInitialView) ? normalizedInitialView : "kanban",
  quickFilter: "claude",
  query: "",
  activeProjectId: null,
  wxScopeType: "all",
  wxScopeValue: "all",
  wxKind: "all",
  wxTab: "events",
  wxEventFilter: "open",
  wxRelFilter: "all",
  wxQuery: "",
  wgDraft: [],
  wgSearch: "",
};

const STATUS_COLUMNS = [
  { key: "active", dot: "active", label: "正在推进", sub: "当前活跃或有未完成事项" },
  { key: "backlog", dot: "todo", label: "待继续做", sub: "待启动、暂缓或有阻塞" },
  { key: "done", dot: "done", label: "已完成", sub: "阶段任务已闭环" },
];

const VIEW_META = {
  kanban: ["项目进展看板", "自动整理你最近和 Claude 聊过的事情 · 直接勾选已完成或拖拽调整进度"],
  todos: ["待继续事项", "汇总各项目里尚未完成的待办，直接勾选即可更新进度"],
  recent: ["最近聊了什么", "按时间回看最近 Claude 对话的主题、结论与关联计划"],
  signals: ["微信群待办", "基于本机微信群聊自动提炼事件追踪、讨论总结、与我相关性及待复核信号"],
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
  if (url === "/api/wechat/events/promote" && method === "POST") {
    const ev = (state.data.signals?.events || []).find((x) => x.event_id === body.event_id);
    const p = state.data.projects.find((x) => x.id === body.project_id);
    if (ev && p) {
      p.tasks.unshift({ id: "t_" + Date.now(), title: `[微信事件·${ev.group}] ${ev.title}`, status: "todo", priority: ev.priority || "high", due_date: "" });
      ev.timeline = [...(ev.timeline || []), { time: "刚刚", text: `已转为项目任务 (${p.name})` }];
      saveOfflineData();
    }
    return { ok: true };
  }
  if (url.startsWith("/api/wechat/events/") && method === "PATCH") {
    const eid = decodeURIComponent(url.slice("/api/wechat/events/".length));
    const ev = (state.data.signals?.events || []).find((x) => x.event_id === eid);
    if (ev) {
      if (body.status) ev.status = body.status;
      if (body.next_action !== undefined) ev.next_action = body.next_action;
      if (body.note) {
        ev.timeline = [...(ev.timeline || []), { time: "刚刚", text: body.note }];
      }
      saveOfflineData();
    }
    return ev || { ok: true };
  }
  if (url === "/api/wechat/events" && method === "POST") {
    state.data.signals.events = state.data.signals.events || [];
    const ev = { event_id: body.event_id || "ev_" + Date.now(), timeline: [], ...body };
    const idx = state.data.signals.events.findIndex((x) => x.event_id === ev.event_id);
    if (idx >= 0) state.data.signals.events[idx] = ev;
    else state.data.signals.events.unshift(ev);
    saveOfflineData();
    return ev;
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
    if (state.quickFilter === "claude" && !((p.claude_sessions || 0) > 0 || (p.chat_digest && (p.chat_digest.latest_topic || (p.chat_digest.sessions || []).length)))) return false;
    if (state.quickFilter === "open" && !((p.open_tasks || 0) > 0 || p.status === "active" || p.status === "blocked")) return false;
    if (state.quickFilter === "done" && p.status !== "done") return false;
    if (!q) return true;
    const dg = p.chat_digest || {};
    const hay = `${p.name} ${p.repo_path} ${p.git_branch} ${p.notes} ${dg.latest_topic || ""} ${dg.latest_reply || ""} ${(p.tags || []).join(" ")} ${(p.tasks || []).map((t) => t.title).join(" ")}`.toLowerCase();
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

  const allProjects = (state.data.projects || []).filter((p) => p.status !== "archived");
  const chatSessionsCount = allProjects.reduce((acc, p) => acc + ((p.chat_digest?.sessions || []).length || (p.claude_sessions ? 1 : 0)), 0);
  const openEventsCount = (state.data.signals?.events || []).filter((e) => !["resolved", "ignored"].includes(e.status || "tracking")).length;
  const setText = (id, val) => {
    const node = document.getElementById(id);
    if (node) node.textContent = val;
  };
  setText("nav-count-projects", s.total_projects);
  setText("nav-count-open", s.open_tasks);
  setText("nav-count-chats", chatSessionsCount);
  setText("badge-signals", openEventsCount || s.pending_signals);

  document.querySelectorAll(".nav-btn").forEach((x) => x.classList.toggle("active", x.dataset.view === state.view));
  document.querySelectorAll("#quick-filters .chip").forEach((x) => x.classList.toggle("active", x.dataset.qf === state.quickFilter));
  const [vt, vs] = VIEW_META[state.view] || VIEW_META.kanban;
  setText("view-title", vt);
  setText("view-subtitle", vs);

  const actionEvents = (state.data.signals?.events || []).filter((e) => (e.status || "tracking") === "action_needed").length;
  const cards = [
    ["追踪项目", s.total_projects, "跨仓库与 Claude 对话自动聚合"],
    ["正在推进 / 待继续", `${s.active_projects} / ${s.blocked_projects + allProjects.filter((p) => p.status === "backlog").length}`, "点击卡片即可看对话摘要与待办"],
    ["未完成事项", s.open_tasks, "可直接勾选完成或转入项目"],
    ["微信追踪事件", openEventsCount ? `${openEventsCount} (${actionEvents} 待处理)` : s.pending_signals, state.data.signals?.health || "未接入"],
  ];
  document.getElementById("stats-grid").innerHTML = cards
    .map(
      ([k, v, sub]) => `<div class="stat-card">
        <div class="stat-label">${esc(k)}</div>
        <div class="stat-value">${esc(v)}</div>
        <div class="stat-hint">${esc(sub)}</div>
      </div>`
    )
    .join("");
}

function renderKanban() {
  const projects = filteredProjects();
  const laneOf = (status) => (status === "done" ? "done" : status === "active" ? "active" : "backlog");
  const colsHtml = STATUS_COLUMNS.map((col) => {
    const list = projects.filter((p) => laneOf(p.status) === col.key);
    const cards = list.length
      ? list
          .map((p) => {
            const tasks = p.tasks || [];
            const totalT = tasks.length;
            const doneT = tasks.filter((t) => t.status === "done").length;
            const pct = totalT ? Math.round((doneT / totalT) * 100) : p.status === "done" ? 100 : 0;
            const dg = p.chat_digest || {};
            const topic = dg.latest_topic || p.notes || "";
            const reply = dg.latest_reply || "";
            const openTasks = tasks.filter((t) => t.status !== "done").slice(0, 2);
            const miniTasksHtml = openTasks.length
              ? `<div class="mini-tasks">${openTasks
                  .map(
                    (t) => `<label class="mini-task" data-stop="1">
                      <input type="checkbox" class="quick-check-task" data-tid="${esc(t.id)}" />
                      <span class="mini-task-text">${esc(t.title)}</span>
                    </label>`
                  )
                  .join("")}</div>`
              : "";
            return `<article class="card" draggable="true" data-pid="${esc(p.id)}">
              <div class="card-top">
                <div class="card-title">${esc(p.name)}</div>
                <span class="card-time">${esc(p.claude_last_active || p.due_date || "")}</span>
              </div>
              ${topic ? `<div class="card-topic"><span class="card-topic-label">最近推进</span>${esc(topic)}</div>` : ""}
              ${reply ? `<div class="card-reply">${esc(reply)}</div>` : ""}
              ${
                totalT
                  ? `<div class="progress-wrap">
                      <div class="progress-row"><span>任务进度</span><span>${doneT}/${totalT} (${pct}%)</span></div>
                      <div class="progress-bar"><div class="progress-fill ${pct === 100 ? "complete" : ""}" style="width:${pct}%"></div></div>
                    </div>`
                  : ""
              }
              ${miniTasksHtml}
              <div class="card-foot">
                <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
                  ${p.claude_sessions ? `<span class="badge accent">${p.claude_sessions} 次对话</span>` : ""}
                  ${p.status === "blocked" ? `<span class="badge urgent">阻塞中</span>` : ""}
                  ${p.git_dirty ? `<span class="badge warn">未提交 +${p.git_dirty}</span>` : ""}
                </div>
                <button type="button" class="card-foot-btn">查看详情</button>
              </div>
            </article>`;
          })
          .join("")
      : `<div class="lane-empty">拖放项目到此列</div>`;
    return `<section class="lane" data-status="${col.key}">
      <div class="lane-head">
        <div class="lane-title-wrap">
          <span class="lane-dot ${col.dot}"></span>
          <div>
            <div class="lane-title">${esc(col.label)}</div>
            <div class="lane-sub">${esc(col.sub)}</div>
          </div>
        </div>
        <span class="lane-count">${list.length}</span>
      </div>
      <div class="lane-cards">${cards}</div>
    </section>`;
  }).join("");

  const el = document.getElementById("view-container");
  el.innerHTML = `<div class="board-grid">${colsHtml}</div>`;

  let draggedId = null;
  el.querySelectorAll("[data-stop]").forEach((node) => node.addEventListener("click", (e) => e.stopPropagation()));
  el.querySelectorAll(".quick-check-task").forEach((cb) =>
    cb.addEventListener("change", async (e) => {
      e.stopPropagation();
      await api(`/api/tasks/${encodeURIComponent(cb.dataset.tid)}`, {
        method: "PATCH",
        body: JSON.stringify({ status: cb.checked ? "done" : "todo" }),
      });
      showToast(cb.checked ? "已标记完成" : "已恢复待办");
      await loadDashboard();
    })
  );
  el.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("click", () => openDrawer(card.dataset.pid));
    card.addEventListener("dragstart", (e) => {
      draggedId = card.dataset.pid;
      card.classList.add("dragging");
      e.dataTransfer.setData("text/plain", draggedId);
    });
    card.addEventListener("dragend", () => card.classList.remove("dragging"));
  });
  el.querySelectorAll(".lane").forEach((col) => {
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

function renderTodos() {
  const projects = filteredProjects();
  const allTasks = [];
  for (const p of projects) {
    for (const t of p.tasks || []) {
      allTasks.push({ ...t, project_id: p.id, project_name: p.name });
    }
  }
  allTasks.sort((a, b) => (a.status === "done" ? 1 : 0) - (b.status === "done" ? 1 : 0));
  const el = document.getElementById("view-container");
  el.innerHTML = `<section class="panel">
    <div class="panel-head">
      <h2>跨项目待继续事项 (${allTasks.filter((t) => t.status !== "done").length} 未完成 / ${allTasks.length} 合计)</h2>
    </div>
    <div class="todo-list">${
      allTasks.length
        ? allTasks
            .map(
              (t) => `<div class="todo-row ${t.status === "done" ? "done" : ""}">
                <label class="todo-left">
                  <input type="checkbox" class="todo-check" data-tid="${esc(t.id)}" ${t.status === "done" ? "checked" : ""} />
                  <div>
                    <div class="todo-title">${esc(t.title)}</div>
                    <div class="todo-meta">
                      <span class="badge neutral">${esc(t.project_name)}</span>
                      <span class="pill prio-${esc(t.priority || "medium")}">${esc(t.priority || "medium")}</span>
                      ${t.due_date ? `<span>截止 ${esc(t.due_date)}</span>` : ""}
                    </div>
                  </div>
                </label>
                <button class="btn btn-sm open-proj-btn" data-pid="${esc(t.project_id)}">打开项目</button>
              </div>`
            )
            .join("")
        : `<div class="empty">当前筛选条件下暂无待办事项。</div>`
    }</div>
  </section>`;
  el.querySelectorAll(".todo-check").forEach((cb) =>
    cb.addEventListener("change", async () => {
      await api(`/api/tasks/${encodeURIComponent(cb.dataset.tid)}`, {
        method: "PATCH",
        body: JSON.stringify({ status: cb.checked ? "done" : "todo" }),
      });
      showToast(cb.checked ? "已完成事项" : "已恢复待办");
      await loadDashboard();
    })
  );
  el.querySelectorAll(".open-proj-btn").forEach((b) => b.addEventListener("click", () => openDrawer(b.dataset.pid)));
}

function renderRecent() {
  const projects = filteredProjects();
  const chats = [];
  for (const p of projects) {
    const sessions = p.chat_digest?.sessions || [];
    for (const s of sessions) {
      chats.push({ ...s, project_id: p.id, project_name: p.name });
    }
  }
  chats.sort((a, b) => String(b.time || "").localeCompare(String(a.time || "")));
  const plans = state.data.plans || [];
  const el = document.getElementById("view-container");
  el.innerHTML = `<div style="display:grid;grid-template-columns:1.5fr 1fr;gap:16px;">
    <section class="panel">
      <div class="panel-head"><h2>最近 Claude 对话记录 (${chats.length})</h2></div>
      <div class="chat-feed">${
        chats.length
          ? chats
              .slice(0, 30)
              .map(
                (c) => `<article class="chat-item" data-pid="${esc(c.project_id)}">
                  <div class="chat-item-top">
                    <span class="chat-item-title">${esc(c.project_name)} · ${esc(c.topic || "对话记录")}</span>
                    <span class="muted">${esc(c.time || "")}</span>
                  </div>
                  ${c.latest_reply ? `<div class="chat-item-reply">${esc(c.latest_reply)}</div>` : ""}
                </article>`
              )
              .join("")
          : `<div class="empty">暂无可读取的最近 Claude 对话摘要。</div>`
      }</div>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>本地 Plans 规划文档 (${plans.length})</h2></div>
      <div class="todo-list">${
        plans.length
          ? plans
              .map(
                (pl) => `<div class="todo-row">
                  <div>
                    <div class="todo-title">${esc(pl.title)}</div>
                    <div class="todo-meta"><span>${esc(pl.file)}</span><span>更新于 ${esc(pl.updated_at)}</span></div>
                  </div>
                </div>`
              )
              .join("")
          : `<div class="empty">~/.claude/plans 暂无记录。</div>`
      }</div>
    </section>
  </div>`;
  el.querySelectorAll(".chat-item").forEach((card) => card.addEventListener("click", () => openDrawer(card.dataset.pid)));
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
  const allEvents = sig.events || [];
  const totalMessages = sig.total_messages ?? wxProjects.reduce((a, b) => a + (b.message_count || 0), 0);
  const totalSelfMessages = sig.self_message_count ?? wxProjects.reduce((a, b) => a + (b.self_message_count || 0), 0);
  const totalMentionsMe = sig.mentions_me_count ?? wxProjects.reduce((a, b) => a + (b.mentions_me_count || 0), 0);
  const pendingCount = allItems.filter((x) => (x.board_action || "pending") === "pending").length;
  const handledCount = allItems.length - pendingCount;
  const openEvents = allEvents.filter((e) => !["resolved", "ignored"].includes(e.status || "tracking"));
  const actionNeededCount = allEvents.filter((e) => (e.status || "tracking") === "action_needed").length;

  const EVENT_STATUS_META = {
    action_needed: { label: "待我处理", cls: "urgent" },
    tracking: { label: "持续跟进", cls: "high" },
    waiting: { label: "等待反馈", cls: "medium" },
    resolved: { label: "已完结", cls: "low" },
    ignored: { label: "已忽略", cls: "muted" },
  };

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

  const scopedEvents = allEvents.filter((ev) => {
    if (state.wxScopeType === "project" && ev.project !== state.wxScopeValue) return false;
    if (state.wxScopeType === "group" && ev.group_id !== state.wxScopeValue) return false;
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
      const dg = gp.digest || {};
      const hay = `${gp.project} ${gp.group} ${gp.summary || ""} ${dg.discussion_summary || ""} ${(dg.key_points || []).join(" ")} ${dg.relevance_note || ""} ${dg.my_next_step || ""} ${(gp.topics || []).join(" ")} ${(gp.top_speakers || []).map((s) => s.sender).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const visibleEvents = scopedEvents.filter((ev) => {
    const st = ev.status || "tracking";
    if (state.wxEventFilter === "open" && ["resolved", "ignored"].includes(st)) return false;
    if (state.wxEventFilter === "action_needed" && st !== "action_needed") return false;
    if (state.wxEventFilter === "tracking" && st !== "tracking") return false;
    if (state.wxEventFilter === "waiting" && st !== "waiting") return false;
    if (state.wxEventFilter === "resolved" && st !== "resolved") return false;
    if (q) {
      const tlText = (ev.timeline || []).map((t) => `${t.time || ""} ${t.text || ""}`).join(" ");
      const hay = `${ev.title} ${ev.project} ${ev.group} ${ev.category} ${ev.owner} ${ev.summary} ${ev.next_action} ${tlText}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const eventsCardsHtml = visibleEvents.length
    ? visibleEvents
        .map((ev) => {
          const st = ev.status || "tracking";
          const sm = EVENT_STATUS_META[st] || EVENT_STATUS_META.tracking;
          const prio = ev.priority || "medium";
          const prioLabel = { urgent: "紧急", high: "高优", medium: "中优", low: "低优" }[prio] || prio;
          const tl = Array.isArray(ev.timeline) ? ev.timeline : [];
          const tlHtml = tl.length
            ? `<div class="wx-ev-timeline">${tl
                .map(
                  (step) => `<div class="wx-ev-step">
                    <span class="wx-ev-time">${esc(step.time || "")}</span>
                    <span class="wx-ev-step-txt">${esc(step.text || "")}</span>
                  </div>`
                )
                .join("")}</div>`
            : "";
          const statusOptions = Object.entries(EVENT_STATUS_META)
            .map(([k, v]) => `<option value="${k}" ${st === k ? "selected" : ""}>${esc(v.label)}</option>`)
            .join("");
          return `<article class="wx-event-card wx-ev-state-${esc(st)}">
            <div class="wx-ev-head">
              <div class="wx-ev-badges">
                <span class="pill prio-${sm.cls}">${esc(sm.label)}</span>
                <span class="pill prio-${esc(prio)}">${esc(prioLabel)}</span>
                ${ev.category ? `<span class="tag-chip">${esc(ev.category)}</span>` : ""}
                ${ev.relevance ? `<span class="wx-reason-pill mine">${esc(ev.relevance)}</span>` : ""}
              </div>
              <div class="wx-ev-meta-right">
                ${ev.due_text ? `<span class="wx-ev-due">节点：${esc(ev.due_text)}</span>` : ""}
              </div>
            </div>
            <div class="wx-ev-title-row">
              <h4 class="wx-ev-title">${esc(ev.title)}</h4>
              <div class="wx-ev-group-meta">
                <strong>${esc(ev.group || "未指定群")}</strong>
                ${ev.project ? `<span>· ${esc(ev.project)}</span>` : ""}
                ${ev.owner ? `<span>· 关键人：${esc(ev.owner)}</span>` : ""}
              </div>
            </div>
            ${ev.summary ? `<div class="wx-ev-summary">${esc(ev.summary)}</div>` : ""}
            ${
              ev.next_action
                ? `<div class="wx-ev-next"><strong>下一步动作：</strong><span>${esc(ev.next_action)}</span></div>`
                : ""
            }
            ${tlHtml}
            <div class="wx-ev-actions">
              <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                <label style="font-size:12px;color:var(--muted);">状态</label>
                <select class="input wx-ev-status-sel" style="width:120px;padding:4px 8px;font-size:12px;" data-eid="${esc(ev.event_id)}">${statusOptions}</select>
                <button class="btn btn-sm wx-ev-note-btn" data-eid="${esc(ev.event_id)}">+ 记一条跟进</button>
                ${ev.group_id ? `<button class="btn btn-sm wx-drill-btn" data-gid="${esc(ev.group_id)}">看该群总结</button>` : ""}
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                <select class="input wx-ev-target" style="width:165px;padding:4px 8px;font-size:12px;" data-eid="${esc(ev.event_id)}">${targetOptions}</select>
                <button class="btn btn-primary btn-sm wx-ev-promote-btn" data-eid="${esc(ev.event_id)}">转为项目任务</button>
              </div>
            </div>
          </article>`;
        })
        .join("")
    : `<div class="empty">当前筛选条件下暂无已整理的追踪事件。可切换「全部」或查看「近期群聊总结与相关性」。</div>`;

  const overviewCardsHtml = filteredOverviewGroups.length
    ? filteredOverviewGroups
        .map((gp) => {
          const rel = relOf(gp);
          const dg = gp.digest || {};
          const discussionText = dg.discussion_summary || gp.summary || `近 ${sig.window_days || 7} 天共 ${gp.message_count || 0} 条群消息。`;
          const kpList = Array.isArray(dg.key_points) && dg.key_points.length
            ? `<ul class="wx-kp-list">${dg.key_points.map((pt) => `<li>${esc(pt)}</li>`).join("")}</ul>`
            : "";
          const insightHtml =
            dg.relevance_note || dg.my_next_step
              ? `<div class="wx-insight-grid">
                  ${dg.relevance_note ? `<div class="wx-insight-box rel"><div class="wx-insight-label">与我相关性分析</div><div>${esc(dg.relevance_note)}</div></div>` : ""}
                  ${dg.my_next_step ? `<div class="wx-insight-box next"><div class="wx-insight-label">建议我的下一步</div><div>${esc(dg.my_next_step)}</div></div>` : ""}
                </div>`
              : "";
          const gpEvents = (gp.events && gp.events.length ? gp.events : allEvents.filter((e) => e.group_id === gp.group_id));
          const gpEventsHtml = gpEvents.length
            ? `<div class="wx-gp-events">
                <span class="wx-gp-events-lbl">关联追踪事件：</span>
                ${gpEvents
                  .map((ev) => {
                    const sm = EVENT_STATUS_META[ev.status || "tracking"] || EVENT_STATUS_META.tracking;
                    return `<button class="wx-gp-event-pill" data-gid="${esc(gp.group_id)}"><span class="pill prio-${sm.cls}" style="padding:1px 6px;font-size:10.5px;">${esc(sm.label)}</span> ${esc(ev.title)}</button>`;
                  })
                  .join("")}
              </div>`
            : "";
          const topicsHtml = (gp.topics || []).length
            ? `<div class="wx-topic-row">${gp.topics.map((t) => `<span class="tag-chip"># ${esc(t)}</span>`).join("")}</div>`
            : "";
          const speakersHtml = (gp.top_speakers || []).length
            ? `<div class="wx-speaker-row">高频发言：${gp.top_speakers
                .map((s) => `<span class="wx-speaker-pill ${s.is_self ? "is-self" : ""}">${esc(s.sender)} (${s.count})</span>`)
                .join("")}</div>`
            : "";
          const recentHtml = (gp.recent_messages || []).length
            ? `<details class="wx-recent-details" ${state.wxScopeType === "group" ? "open" : ""}>
                <summary>查看近期原始聊天气泡 (${gp.recent_messages.length} 条片段)</summary>
                <div class="wx-recent-box">${gp.recent_messages
                  .slice(0, state.wxScopeType === "group" ? 8 : 4)
                  .map(
                    (m) => `<div class="wx-recent-line">
                      <span class="wx-recent-who ${m.is_self ? "is-self" : m.mentions_me ? "is-mention" : ""}">${esc(m.sender)}${m.is_self ? " (我)" : m.mentions_me ? " (@我)" : ""}</span>
                      <span class="wx-recent-txt">${esc(m.text)}</span>
                      <span class="wx-recent-ts">${esc((m.sent_at_text || "").slice(5, 16))}</span>
                    </div>`
                  )
                  .join("")}</div>
              </details>`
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
            <div class="wx-ov-summary">${esc(discussionText)}</div>
            ${kpList}
            ${insightHtml}
            ${gpEventsHtml}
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
      <button class="wx-subtab ${state.wxTab === "events" ? "active" : ""}" data-tab="events">事件整理追踪 (${scopedEvents.length})</button>
      <button class="wx-subtab ${state.wxTab === "overview" ? "active" : ""}" data-tab="overview">近期群聊总结与相关性 (${scopedGroups.length})</button>
      <button class="wx-subtab ${state.wxTab === "interactions" ? "active" : ""}" data-tab="interactions">我的互动 (${allInteractions.length})</button>
      <button class="wx-subtab ${state.wxTab === "signals" ? "active" : ""}" data-tab="signals">原始信号明细 (${scopedItems.length})</button>
    </div>
  `;

  let mainPanelHtml = "";
  if (state.wxTab === "events") {
    const evChips = [
      ["open", `进行中 (${scopedEvents.filter((e) => !["resolved", "ignored"].includes(e.status || "tracking")).length})`],
      ["action_needed", `待我处理 (${scopedEvents.filter((e) => (e.status || "tracking") === "action_needed").length})`],
      ["tracking", `持续跟进 (${scopedEvents.filter((e) => (e.status || "tracking") === "tracking").length})`],
      ["waiting", `等待反馈 (${scopedEvents.filter((e) => (e.status || "tracking") === "waiting").length})`],
      ["resolved", `已完结 (${scopedEvents.filter((e) => (e.status || "tracking") === "resolved").length})`],
      ["all", `全部 (${scopedEvents.length})`],
    ];
    mainPanelHtml = `
      <div class="wx-toolbar">
        <div class="wx-chips">${evChips.map(([k, lbl]) => `<button class="wx-ev-chip ${state.wxEventFilter === k ? "active" : ""}" data-evf="${k}">${esc(lbl)}</button>`).join("")}</div>
        <input id="wx-search-input" class="input" style="width:230px;" type="search" value="${esc(state.wxQuery)}" placeholder="筛选事件标题、群名或结论" />
      </div>
      <div class="wx-events-list">${eventsCardsHtml}</div>
    `;
  } else if (state.wxTab === "overview") {
    const relChips = [
      ["all", `全部群 (${scopedGroups.length})`],
      ["high", `高相关 (${scopedGroups.filter((g) => relOf(g).tier === "high").length})`],
      ["mine", `有我互动 (${scopedGroups.filter((g) => (g.self_message_count || 0) > 0 || (g.mentions_me_count || 0) > 0).length})`],
      ["active", `有新消息 (${scopedGroups.filter((g) => (g.message_count || 0) > 0).length})`],
    ];
    mainPanelHtml = `
      <div class="wx-toolbar">
        <div class="wx-chips">${relChips.map(([k, lbl]) => `<button class="wx-rel-chip ${state.wxRelFilter === k ? "active" : ""}" data-rel="${k}">${esc(lbl)}</button>`).join("")}</div>
        <input id="wx-search-input" class="input" style="width:230px;" type="search" value="${esc(state.wxQuery)}" placeholder="筛选群名、讨论要点或发言人" />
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
      <div class="stat-card"><div class="stat-label">追踪事件 / 待我处理</div><div class="stat-val">${openEvents.length} / ${actionNeededCount}</div><div class="stat-sub">共整理 ${allEvents.length} 件 · 原始候选 ${pendingCount} 条待复核</div></div>
      <div class="stat-card"><div class="stat-label">追踪群 / 高相关</div><div class="stat-val">${wxProjects.length} / ${highRelCount}</div><div class="stat-sub">最近 ${sig.window_days || 7} 天 · ${myActiveGroupCount} 个群有我互动</div></div>
      <div class="stat-card"><div class="stat-label">窗口期群消息</div><div class="stat-val">${totalMessages}</div><div class="stat-sub">本轮新增 ${sig.messages_new || 0} 条 · 最新 ${esc(sig.latest_message_text || "无")}</div></div>
      <div class="stat-card"><div class="stat-label">我的互动 (发/@我)</div><div class="stat-val">${totalSelfMessages} / ${totalMentionsMe}</div><div class="stat-sub">我发送 ${totalSelfMessages} 条 · @我/全体 ${totalMentionsMe} 条</div></div>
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
  el.querySelectorAll(".wx-ev-chip").forEach((b) =>
    b.addEventListener("click", () => {
      state.wxEventFilter = b.dataset.evf;
      renderSignals();
    })
  );
  el.querySelectorAll(".wx-gp-event-pill").forEach((b) =>
    b.addEventListener("click", () => {
      state.wxScopeType = "group";
      state.wxScopeValue = b.dataset.gid;
      state.wxTab = "events";
      state.wxEventFilter = "all";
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
  el.querySelectorAll(".wx-ev-status-sel").forEach((sel) =>
    sel.addEventListener("change", async () => {
      try {
        await api(`/api/wechat/events/${encodeURIComponent(sel.dataset.eid)}`, {
          method: "PATCH",
          body: JSON.stringify({ status: sel.value }),
        });
        showToast("已更新事件追踪状态");
        await loadDashboard();
      } catch (err) {
        showToast(`更新状态失败：${err.message}`);
      }
    })
  );
  el.querySelectorAll(".wx-ev-note-btn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const note = window.prompt("输入最新跟进进展（会追加到该事件时间线）：");
      if (!note || !note.trim()) return;
      try {
        await api(`/api/wechat/events/${encodeURIComponent(btn.dataset.eid)}`, {
          method: "PATCH",
          body: JSON.stringify({ note: note.trim() }),
        });
        showToast("已记录跟进进展");
        await loadDashboard();
      } catch (err) {
        showToast(`记录进展失败：${err.message}`);
      }
    })
  );
  el.querySelectorAll(".wx-ev-promote-btn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const eid = btn.dataset.eid;
      const sel = el.querySelector(`.wx-ev-target[data-eid="${CSS.escape(eid)}"]`);
      if (!sel || !sel.value) return showToast("请先创建一个项目");
      try {
        await api("/api/wechat/events/promote", {
          method: "POST",
          body: JSON.stringify({ event_id: eid, project_id: sel.value }),
        });
        showToast("已将追踪事件转为项目任务");
        await loadDashboard();
      } catch (err) {
        showToast(`转任务失败：${err.message}`);
      }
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
  else if (state.view === "todos") renderTodos();
  else if (state.view === "recent") renderRecent();
  else if (state.view === "signals") renderSignals();
  else renderKanban();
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
  const dg = p.chat_digest || {};
  const sessions = Array.isArray(dg.sessions) ? dg.sessions : [];
  const touchedFiles = Array.isArray(dg.touched_files) ? dg.touched_files : [];
  const recentCommits = Array.isArray(dg.recent_commits) ? dg.recent_commits : [];
  const dirtyFiles = Array.isArray(dg.dirty_files) ? dg.dirty_files : [];
  const tasks = p.tasks || [];
  const openTasks = tasks.filter((t) => t.status !== "done");
  const doneTasks = tasks.filter((t) => t.status === "done");
  const totalT = tasks.length;
  const pct = totalT ? Math.round((doneTasks.length / totalT) * 100) : p.status === "done" ? 100 : 0;

  const matchedEvents = (state.data.signals?.events || []).filter((ev) => {
    const hay = `${ev.project || ""} ${ev.group || ""} ${ev.title || ""}`.toLowerCase();
    return p.name && hay.includes(p.name.toLowerCase());
  });

  const statusLabels = [
    ["active", "正在推进"],
    ["backlog", "待继续做"],
    ["blocked", "阻塞中"],
    ["done", "已完成"],
  ];

  const overviewHtml = `
    <section class="section-card drawer-hero">
      <div class="section-title">
        <span>最近在做什么</span>
        <span class="muted">${esc(p.claude_last_active || (recentCommits[0]?.time ? `最近提交 ${recentCommits[0].time}` : "暂无活动时间"))}</span>
      </div>
      <div class="drawer-badges">
        ${p.claude_sessions ? `<span class="badge accent">Claude ${p.claude_sessions} 次对话</span>` : `<span class="badge neutral">本地仓库</span>`}
        ${p.git_branch ? `<span class="badge neutral">分支 ${esc(p.git_branch)}</span>` : ""}
        ${p.git_dirty ? `<span class="badge warn">未提交改动 ${p.git_dirty} 项</span>` : ""}
        ${totalT ? `<span class="badge ${openTasks.length ? "warn" : "ok"}">任务 ${doneTasks.length}/${totalT} (${pct}%)</span>` : ""}
      </div>
      ${
        dg.latest_topic || dg.latest_ask
          ? `<div class="drawer-qa-box">
              <div class="drawer-qa-label">最近关注的问题 / 目标</div>
              <div class="drawer-qa-ask">${esc(dg.latest_ask || dg.latest_topic)}</div>
              ${dg.latest_reply ? `<div class="drawer-qa-label" style="margin-top:8px;">上次 Claude 阶段结论</div><div class="drawer-qa-reply">${esc(dg.latest_reply)}</div>` : ""}
            </div>`
          : p.notes
          ? `<div class="drawer-qa-box"><div class="drawer-qa-label">项目备注</div><div class="drawer-qa-ask">${esc(p.notes)}</div></div>`
          : `<div class="muted">暂无 Claude 对话记录，可查看下方代码提交或点「生成继续对话 Prompt」开启追踪。</div>`
      }
      ${
        touchedFiles.length
          ? `<div>
              <div class="drawer-qa-label" style="margin-bottom:6px;">最近修改/涉及的文件 (${touchedFiles.length})</div>
              <div class="drawer-file-chips">${touchedFiles.map((f) => `<code class="file-chip">${esc(f)}</code>`).join("")}</div>
            </div>`
          : ""
      }
    </section>
  `;

  const sessionsHtml = sessions.length
    ? `<section class="section-card">
        <div class="section-title">
          <span>最近 Claude 对话脉络 (${sessions.length} 场)</span>
          <span class="muted">按时间倒序</span>
        </div>
        <div class="drawer-session-list">
          ${sessions
            .map((s, idx) => {
              const exchanges = Array.isArray(s.exchanges) ? s.exchanges : [];
              const asks = Array.isArray(s.recent_asks) ? s.recent_asks : [];
              const files = Array.isArray(s.touched_files) ? s.touched_files : [];
              const turnsDetail = exchanges.length
                ? `<div class="session-exchanges">${exchanges
                    .map(
                      (ex) => `<div class="session-ex-row">
                        <div class="session-ex-ask"><strong>你：</strong>${esc(ex.ask)}</div>
                        <div class="session-ex-reply"><strong>Claude：</strong>${esc(ex.reply)}</div>
                      </div>`
                    )
                    .join("")}</div>`
                : asks.length
                ? `<ul class="wx-kp-list" style="margin-top:6px;">${asks.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>`
                : "";
              return `<details class="drawer-session-item" ${idx === 0 ? "open" : ""}>
                <summary>
                  <div class="session-sum-main">
                    <span class="session-sum-title">${esc(s.topic || "会话记录")}</span>
                    <span class="session-sum-meta">${esc(s.time || "")} · ${s.turns || 0} 轮对话${files.length ? ` · 改 ${files.length} 文件` : ""}</span>
                  </div>
                </summary>
                <div class="session-body">
                  ${turnsDetail || (s.latest_reply ? `<div class="drawer-qa-reply">${esc(s.latest_reply)}</div>` : "")}
                  ${files.length ? `<div class="drawer-file-chips" style="margin-top:8px;">${files.slice(0, 6).map((f) => `<code class="file-chip">${esc(f)}</code>`).join("")}</div>` : ""}
                </div>
              </details>`;
            })
            .join("")}
        </div>
      </section>`
    : "";

  const gitHtml =
    recentCommits.length || dirtyFiles.length
      ? `<section class="section-card">
          <div class="section-title">
            <span>代码仓库动态</span>
            <span class="muted">${esc(p.git_branch || "HEAD")}</span>
          </div>
          ${
            recentCommits.length
              ? `<div class="drawer-commit-list">${recentCommits
                  .map(
                    (c) => `<div class="commit-row">
                      <code class="commit-hash">${esc(c.hash)}</code>
                      <span class="commit-msg">${esc(c.message)}</span>
                      <span class="commit-time">${esc(c.time)}</span>
                    </div>`
                  )
                  .join("")}</div>`
              : ""
          }
          ${
            dirtyFiles.length
              ? `<details class="wx-recent-details" style="margin-top:6px;">
                  <summary>查看未提交的工作区改动 (${p.git_dirty} 项，展示前 ${dirtyFiles.length} 项)</summary>
                  <div class="drawer-file-chips" style="margin-top:6px;">${dirtyFiles.map((f) => `<code class="file-chip">${esc(f)}</code>`).join("")}</div>
                </details>`
              : ""
          }
        </section>`
      : "";

  const renderTaskRow = (t) => `<div class="todo-row ${t.status === "done" ? "done" : ""}">
    <label class="todo-left">
      <input type="checkbox" class="drawer-task-check" data-tid="${esc(t.id)}" ${t.status === "done" ? "checked" : ""} />
      <div>
        <div class="todo-title">${esc(t.title)}</div>
        <div class="todo-meta">
          <span class="pill prio-${esc(t.priority || "medium")}">${esc(t.priority || "medium")}</span>
          ${t.due_date ? `<span>截止 ${esc(t.due_date)}</span>` : ""}
        </div>
      </div>
    </label>
    <button class="btn btn-sm btn-ghost del-task" data-tid="${esc(t.id)}" title="删除">✕</button>
  </div>`;

  const tasksHtml = `
    <section class="section-card">
      <div class="section-title">
        <span>待继续事项 (${openTasks.length} 未完成 · ${doneTasks.length} 已完成)</span>
      </div>
      <form id="add-task-form" class="add-task-bar">
        <input name="title" class="field" required placeholder="记录下一步要做的事项..." />
        <button class="btn btn-primary btn-sm" type="submit" style="flex-shrink:0;">+ 添加</button>
      </form>
      <div class="todo-list">
        ${openTasks.length ? openTasks.map(renderTaskRow).join("") : `<div class="muted" style="padding:4px 2px;">当前没有未完成待办。</div>`}
      </div>
      ${
        doneTasks.length
          ? `<details class="wx-recent-details">
              <summary>展开已完成事项 (${doneTasks.length} 条)</summary>
              <div class="todo-list" style="margin-top:8px;">${doneTasks.map(renderTaskRow).join("")}</div>
            </details>`
          : ""
      }
    </section>
  `;

  const eventsLinkHtml = matchedEvents.length
    ? `<section class="section-card">
        <div class="section-title"><span>关联微信群事件 (${matchedEvents.length})</span></div>
        <div class="todo-list">
          ${matchedEvents
            .map(
              (ev) => `<div class="todo-row">
                <div>
                  <div class="todo-title">${esc(ev.title)}</div>
                  <div class="todo-meta"><span>${esc(ev.group)}</span>${ev.due_text ? `<span>· 节点 ${esc(ev.due_text)}</span>` : ""}</div>
                </div>
              </div>`
            )
            .join("")}
        </div>
      </section>`
    : "";

  body.innerHTML = `
    ${overviewHtml}
    ${sessionsHtml}
    ${tasksHtml}
    ${gitHtml}
    ${eventsLinkHtml}

    <section class="section-card">
      <div class="section-title">
        <span>继续推进 & 项目设置</span>
        <button type="button" class="btn btn-primary btn-sm" id="btn-gen-prompt">生成继续对话 Prompt</button>
      </div>
      <div id="prompt-area" class="hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span class="muted">直接粘给 Claude 即可从上次断点继续</span>
          <button type="button" class="btn btn-sm" id="btn-copy-prompt">复制 Prompt</button>
        </div>
        <textarea class="prompt-box" id="prompt-text" readonly></textarea>
      </div>
      <div class="status-pills">
        ${statusLabels
          .map(
            ([k, lbl]) => `<button type="button" class="status-pill ${p.status === k ? "active" : ""}" data-quick-status="${k}">${esc(lbl)}</button>`
          )
          .join("")}
      </div>
      <details class="wx-recent-details">
        <summary>编辑项目属性（优先级 / 截止日期 / 标签 / 备注）</summary>
        <form id="edit-project-form" class="form" style="padding:10px 0 0;">
          <div class="form-grid">
            <label>状态
              <select name="status" class="field">
                ${["active", "backlog", "blocked", "done", "archived"].map((s) => `<option value="${s}" ${p.status === s ? "selected" : ""}>${s}</option>`).join("")}
              </select>
            </label>
            <label>优先级
              <select name="priority" class="field">
                ${["urgent", "high", "medium", "low"].map((s) => `<option value="${s}" ${p.priority === s ? "selected" : ""}>${s}</option>`).join("")}
              </select>
            </label>
          </div>
          <div class="form-grid">
            <label>截止日期<input name="due_date" type="date" class="field" value="${esc(p.due_date || "")}" /></label>
            <label>标签（逗号分隔）<input name="tags" class="field" value="${esc((p.tags || []).join(", "))}" /></label>
          </div>
          <label>备注<textarea name="notes" class="field" rows="3">${esc(p.notes || "")}</textarea></label>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <button type="submit" class="btn btn-primary btn-sm">保存更改</button>
            <button type="button" class="btn btn-danger btn-sm" id="btn-del-project">删除项目</button>
          </div>
        </form>
      </details>
    </section>
  `;

  document.getElementById("project-drawer").classList.remove("hidden");

  body.querySelectorAll("[data-quick-status]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      await api(`/api/projects/${encodeURIComponent(p.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status: btn.dataset.quickStatus }),
      });
      showToast("已更新项目阶段");
      await loadDashboard();
    })
  );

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
    const pt = body.querySelector("#prompt-text");
    pt.value = res.prompt;
    pt.textContent = res.prompt;
    body.querySelector("#prompt-area").classList.remove("hidden");
  });

  body.querySelector("#btn-copy-prompt").addEventListener("click", async () => {
    const pt = body.querySelector("#prompt-text");
    const text = pt.value || pt.textContent;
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

  body.querySelectorAll(".drawer-task-check").forEach((cb) =>
    cb.addEventListener("change", async () => {
      await api(`/api/tasks/${encodeURIComponent(cb.dataset.tid)}`, {
        method: "PATCH",
        body: JSON.stringify({ status: cb.checked ? "done" : "todo" }),
      });
      showToast(cb.checked ? "已标记完成" : "已恢复待办");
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

document.querySelectorAll(".nav-btn").forEach((item) =>
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((x) => x.classList.remove("active"));
    item.classList.add("active");
    state.view = item.dataset.view;
    render();
  })
);

document.querySelectorAll("#quick-filters .chip").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelectorAll("#quick-filters .chip").forEach((x) => x.classList.remove("active"));
    btn.classList.add("active");
    state.quickFilter = btn.dataset.qf;
    if (!["kanban", "todos", "recent"].includes(state.view)) {
      state.view = "kanban";
      document.querySelectorAll(".nav-btn").forEach((x) => x.classList.toggle("active", x.dataset.view === "kanban"));
    }
    render();
  })
);

document.getElementById("search-input").addEventListener("input", (e) => {
  state.query = e.target.value;
  render();
});

const triggerRescan = async () => {
  await api("/api/rescan", { method: "POST" });
  showToast(state.offline ? "当前为离线模式，请运行 claude-board 实时扫描" : "已重新扫描本地数据源");
  await loadDashboard();
};
document.getElementById("btn-rescan").addEventListener("click", triggerRescan);
document.getElementById("btn-top-refresh")?.addEventListener("click", triggerRescan);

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
  else if (!document.getElementById("project-drawer").classList.contains("hidden")) closeDrawer();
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
document.querySelectorAll(".nav-btn").forEach((x) => x.classList.toggle("active", x.dataset.view === state.view));
loadDashboard();
