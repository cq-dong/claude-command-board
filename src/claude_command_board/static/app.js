const state = {
  data: null,
  view: "kanban",
  query: "",
  activeProjectId: null,
};

const STATUS_COLUMNS = [
  { key: "backlog", label: "规划中 (Backlog)" },
  { key: "active", label: "进行中 (Active)" },
  { key: "blocked", label: "阻塞中 (Blocked)" },
  { key: "done", label: "已完成 (Done)" },
];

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
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2200);
}

async function api(url, opts = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    ...opts,
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
  return body;
}

async function loadDashboard() {
  state.data = await api("/api/dashboard");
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
    if (!q) return true;
    const hay = `${p.name} ${p.repo_path} ${p.git_branch} ${p.notes} ${(p.tags || []).join(" ")} ${(p.tasks || []).map((t) => t.title).join(" ")}`.toLowerCase();
    return hay.includes(q);
  });
}

function renderStats() {
  const s = state.data.stats;
  const modeText =
    state.data.mode === "demo"
      ? "当前为脱敏演示模式 (--demo) · 可随时体验完整看板与信号流转"
      : `本地实时模式 · 微信信号源：${state.data.signals.health}`;
  document.getElementById("mode-subtitle").textContent = modeText;
  document.getElementById("badge-signals").textContent = s.pending_signals;
  document.getElementById("badge-plans").textContent = s.plans_count;

  const cards = [
    ["追踪项目", s.total_projects],
    ["进行中 / 阻塞", `${s.active_projects} / ${s.blocked_projects}`],
    ["待办任务", s.open_tasks],
    ["有未提交变更仓库", s.dirty_repos],
    ["待处理微信信号", s.pending_signals],
  ];
  document.getElementById("stats-grid").innerHTML = cards
    .map(([k, v]) => `<div class="stat-card"><div class="stat-label">${esc(k)}</div><div class="stat-val">${esc(v)}</div></div>`)
    .join("");
}

function renderKanban() {
  const projects = filteredProjects();
  const colsHtml = STATUS_COLUMNS.map((col) => {
    const list = projects.filter((p) => p.status === col.key);
    const cards = list.length
      ? list
          .map(
            (p) => `<article class="p-card" data-pid="${esc(p.id)}">
              <div class="p-head">
                <div class="p-title">${esc(p.name)}</div>
                <span class="pill prio-${esc(p.priority)}">${esc(p.priority)}</span>
              </div>
              <div class="p-meta">
                ${p.git_branch ? `<span>⎇ ${esc(p.git_branch)}${p.git_dirty ? ` (+${p.git_dirty})` : ""}</span>` : ""}
                <span>Claude 会话 ${p.claude_sessions}</span>
                <span>待办 ${p.open_tasks}</span>
              </div>
              ${p.notes ? `<p class="p-notes">${esc(p.notes)}</p>` : ""}
              <div class="card-foot">
                <div>${(p.tags || []).slice(0, 3).map((t) => `<span class="tag-chip">${esc(t)}</span>`).join(" ")}</div>
                <span>${p.due_date ? `DDL ${esc(p.due_date)}` : esc(p.claude_last_active || "")}</span>
              </div>
            </article>`
          )
          .join("")
      : `<div class="empty" style="padding:18px;font-size:12px;">暂无项目</div>`;
    return `<section class="column">
      <div class="col-head"><span>${esc(col.label)}</span><span>${list.length}</span></div>
      <div class="card-stack">${cards}</div>
    </section>`;
  }).join("");
  const el = document.getElementById("view-container");
  el.innerHTML = `<div class="kanban">${colsHtml}</div>`;
  el.querySelectorAll(".p-card").forEach((c) => c.addEventListener("click", () => openDrawer(c.dataset.pid)));
}

function renderList() {
  const projects = filteredProjects();
  const rows = projects
    .map(
      (p) => `<tr data-pid="${esc(p.id)}" style="cursor:pointer;">
        <td><strong>${esc(p.name)}</strong><div style="font-size:11px;color:var(--muted);">${esc(p.repo_path)}</div></td>
        <td>${esc(p.status)}</td>
        <td><span class="pill prio-${esc(p.priority)}">${esc(p.priority)}</span></td>
        <td>${esc(p.git_branch || "-")}${p.git_dirty ? ` (+${p.git_dirty})` : ""}</td>
        <td>${p.claude_sessions} (${esc(p.claude_last_active || "无")})</td>
        <td>${p.open_tasks}</td>
        <td>${esc(p.due_date || "-")}</td>
      </tr>`
    )
    .join("");
  const el = document.getElementById("view-container");
  el.innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>项目</th><th>状态</th><th>优先级</th><th>Git 分支</th><th>Claude 活跃</th><th>待办</th><th>截止日</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="7" style="text-align:center;color:var(--muted);">暂无匹配项目</td></tr>'}</tbody>
  </table></div>`;
  el.querySelectorAll("tr[data-pid]").forEach((tr) => tr.addEventListener("click", () => openDrawer(tr.dataset.pid)));
}

function renderSignals() {
  const sig = state.data.signals;
  const projects = state.data.projects.filter((p) => p.status !== "archived");
  const options = projects.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");
  const el = document.getElementById("view-container");
  if (!sig.enabled || !sig.items.length) {
    el.innerHTML = `<div class="empty">当前未接入微信信号源或暂无待处理信号（状态：${esc(sig.health)}）。<br/>启动时传入 <code>--wechat-signals /path/to/signals.json</code> 即可联动 <code>wechat-sync-kit</code>。</div>`;
    return;
  }
  el.innerHTML = `<div class="signal-list">${sig.items
    .map((item) => {
      const done = item.board_action !== "pending";
      return `<article class="signal-card ${done ? "done" : ""}">
        <div class="signal-bar">
          <div>
            <span class="pill prio-${item.kind.includes("风险") ? "urgent" : item.kind.includes("截止") ? "high" : "medium"}">${esc(item.kind)}</span>
            <strong style="margin-left:8px;">${esc(item.project)}</strong> · <span style="color:var(--muted);">${esc(item.group)}</span>
          </div>
          <span style="font-size:12px;color:var(--muted);">${esc(item.sender)} · ${esc(item.sent_at_text)}</span>
        </div>
        <div>${esc(item.excerpt)}</div>
        <div class="signal-actions">
          ${
            done
              ? `<span class="tag-chip">已处理：${esc(item.board_action)}</span>`
              : `<select class="input signal-target" style="width:220px;" data-uid="${esc(item.uid)}">${options}</select>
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
  el.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
    <div class="signal-card">
      <h3 style="margin:0 0 12px;">~/.claude/plans 文档 (${plans.length})</h3>
      ${plans.length ? plans.map((p) => `<div class="task-row" style="margin-bottom:8px;"><div><strong>${esc(p.title)}</strong><div style="font-size:11px;color:var(--muted);">${esc(p.file)}</div></div><span style="font-size:12px;color:var(--muted);">${esc(p.updated_at)}</span></div>`).join("") : '<div class="empty">暂无计划文件</div>'}
    </div>
    <div class="signal-card">
      <h3 style="margin:0 0 12px;">~/.claude/tasks 记录 (${ctasks.length})</h3>
      ${ctasks.length ? ctasks.map((t) => `<div class="task-row" style="margin-bottom:8px;"><div>${esc(t.title)}</div><span class="tag-chip">${esc(t.status)}</span></div>`).join("") : '<div class="empty">暂无独立任务文件</div>'}
    </div>
  </div>`;
}

function render() {
  if (!state.data) return;
  renderStats();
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
  const body = document.getElementById("drawer-body");
  body.innerHTML = `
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
        <label>截止日期<input name="due_date" type="date" class="input" value="${esc(p.due_date)}" /></label>
        <label>标签<input name="tags" class="input" value="${esc((p.tags || []).join(", "))}" /></label>
      </div>
      <label>备注<textarea name="notes" class="input" rows="3">${esc(p.notes)}</textarea></label>
      <div style="display:flex;gap:8px;justify-content:space-between;">
        <button type="submit" class="btn btn-primary btn-sm">保存项目信息</button>
        <button type="button" class="btn btn-sm" id="btn-gen-prompt">生成 Claude 启动 Prompt</button>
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
      <h4 style="margin:4px 0 8px;">项目任务 (${p.tasks.length})</h4>
      <form id="add-task-form" style="display:flex;gap:8px;margin-bottom:10px;">
        <input name="title" class="input" required placeholder="输入新任务标题..." />
        <button class="btn btn-primary btn-sm" type="submit" style="white-space:nowrap;">+ 添加</button>
      </form>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${
          p.tasks.length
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

document.querySelectorAll(".tab").forEach((tab) =>
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    state.view = tab.dataset.view;
    render();
  })
);

document.getElementById("search-input").addEventListener("input", (e) => {
  state.query = e.target.value;
  render();
});

document.getElementById("btn-rescan").addEventListener("click", async () => {
  await api("/api/rescan", { method: "POST" });
  showToast("已重新扫描本地数据源");
  await loadDashboard();
});

const modal = document.getElementById("project-modal");
document.getElementById("btn-new-project").addEventListener("click", () => modal.classList.remove("hidden"));
document.getElementById("modal-close").addEventListener("click", () => modal.classList.add("hidden"));
document.getElementById("modal-cancel").addEventListener("click", () => modal.classList.add("hidden"));
document.getElementById("drawer-close").addEventListener("click", closeDrawer);
document.getElementById("drawer-backdrop").addEventListener("click", closeDrawer);

document.getElementById("new-project-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = Object.fromEntries(fd.entries());
  payload.tags = String(payload.tags || "").split(",").map((s) => s.trim()).filter(Boolean);
  await api("/api/projects", { method: "POST", body: JSON.stringify(payload) });
  e.target.reset();
  modal.classList.add("hidden");
  showToast("项目已创建");
  await loadDashboard();
});

loadDashboard().catch((err) => showToast(err.message));
