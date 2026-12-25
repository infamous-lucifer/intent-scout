export function renderDashboardHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>IntentScout Dashboard</title>
  <style>
    :root {
      --bg: #0b0f17;
      --surface: #121826;
      --surface-elevated: #171f30;
      --border: #232e42;
      --text: #e6edf7;
      --text-muted: #93a1b8;
      --text-dim: #64748b;
      --accent: #3b82f6;
      --accent-hover: #2563eb;
      --green: #22c55e;
      --green-bg: rgba(34, 197, 94, 0.14);
      --blue-bg: rgba(59, 130, 246, 0.16);
      --amber: #f59e0b;
      --amber-bg: rgba(245, 158, 11, 0.14);
      --red: #ef4444;
      --red-bg: rgba(239, 68, 68, 0.14);
      --radius: 10px;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    .container {
      max-width: 1080px;
      margin: 0 auto;
      padding: 24px 20px 64px;
    }

    .hidden { display: none !important; }

    /* Unlock screen */
    .unlock-wrap {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }

    .unlock-card {
      width: 100%;
      max-width: 400px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 28px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
    }

    .unlock-card h1 {
      margin: 0 0 6px;
      font-size: 22px;
      letter-spacing: -0.02em;
    }

    .unlock-card p {
      margin: 0 0 20px;
      color: var(--text-muted);
      font-size: 14px;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 14px;
    }

    label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    input, select {
      background: var(--bg);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 14px;
      font-family: inherit;
      outline: none;
      transition: border-color 0.15s ease;
    }

    input:focus, select:focus {
      border-color: var(--accent);
    }

    button {
      cursor: pointer;
      border: 1px solid transparent;
      border-radius: 8px;
      padding: 9px 14px;
      font-size: 13px;
      font-weight: 600;
      font-family: inherit;
      transition: background 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
    }

    button:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .btn-primary {
      background: var(--accent);
      color: #fff;
    }

    .btn-primary:hover:not(:disabled) {
      background: var(--accent-hover);
    }

    .btn-secondary {
      background: var(--surface-elevated);
      color: var(--text);
      border-color: var(--border);
    }

    .btn-secondary:hover:not(:disabled) {
      border-color: #3a4b68;
    }

    .btn-danger {
      background: var(--red-bg);
      color: #fca5a5;
      border-color: rgba(239, 68, 68, 0.28);
    }

    .btn-danger:hover:not(:disabled) {
      background: rgba(239, 68, 68, 0.24);
    }

    .btn-sm {
      padding: 6px 10px;
      font-size: 12px;
    }

    .full-width { width: 100%; }

    .error-text {
      color: #fca5a5;
      font-size: 13px;
      margin: 10px 0 0;
    }

    /* Header */
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 20px;
      margin-bottom: 24px;
      border-bottom: 1px solid var(--border);
    }

    .brand h1 {
      margin: 0;
      font-size: 22px;
      letter-spacing: -0.02em;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .dot {
      width: 9px;
      height: 9px;
      border-radius: 999px;
      background: var(--green);
      box-shadow: 0 0 10px rgba(34, 197, 94, 0.7);
      display: inline-block;
    }

    .brand p {
      margin: 3px 0 0;
      font-size: 13px;
      color: var(--text-muted);
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    /* Toast */
    .toast {
      margin-bottom: 20px;
      padding: 12px 14px;
      border-radius: var(--radius);
      border: 1px solid var(--border);
      background: var(--surface-elevated);
      font-size: 13px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .toast.ok {
      border-color: rgba(34, 197, 94, 0.35);
      background: rgba(34, 197, 94, 0.08);
    }

    .toast.err {
      border-color: rgba(239, 68, 68, 0.35);
      background: rgba(239, 68, 68, 0.08);
    }

    .toast-close {
      background: transparent;
      color: var(--text-muted);
      padding: 2px 6px;
      font-size: 14px;
    }

    /* Sections */
    .section {
      margin-bottom: 36px;
    }

    .section-header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 14px;
    }

    .section-header h2 {
      margin: 0;
      font-size: 16px;
      font-weight: 650;
      letter-spacing: -0.01em;
    }

    .count-pill {
      font-size: 12px;
      color: var(--text-muted);
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 2px 10px;
      font-variant-numeric: tabular-nums;
    }

    /* Leads */
    .lead-grid {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .lead-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 18px;
      transition: border-color 0.15s ease;
    }

    .lead-card:hover {
      border-color: #32425e;
    }

    .lead-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 10px;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .score-high { background: var(--green-bg); color: #86efac; }
    .score-mid  { background: var(--blue-bg); color: #93c5fd; }
    .score-base { background: var(--amber-bg); color: #fcd34d; }

    .source-pill {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-muted);
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 2px 7px;
    }

    .notified-pill {
      font-size: 11px;
      color: var(--text-dim);
      margin-left: auto;
    }

    .lead-title {
      margin: 0 0 8px;
      font-size: 16px;
      line-height: 1.4;
    }

    .lead-title a {
      color: var(--text);
      text-decoration: none;
    }

    .lead-title a:hover {
      color: #93c5fd;
      text-decoration: underline;
    }

    .lead-snippet {
      margin: 0 0 10px;
      font-size: 13px;
      color: var(--text-muted);
    }

    .lead-reason {
      margin: 0 0 12px;
      font-size: 13px;
      color: #cbd5e1;
    }

    .lead-reason strong {
      color: var(--text);
    }

    .reply-box {
      background: var(--bg);
      border: 1px solid var(--border);
      border-left: 3px solid var(--accent);
      border-radius: 8px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .reply-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .reply-header span {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-muted);
    }

    .reply-text {
      margin: 0;
      font-size: 13px;
      color: var(--text);
      white-space: pre-wrap;
    }

    /* Monitors */
    .monitor-form {
      display: grid;
      grid-template-columns: 120px 1fr 1fr auto;
      gap: 10px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 14px;
      margin-bottom: 14px;
    }

    .monitor-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .monitor-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 12px 16px;
    }

    .monitor-row.paused {
      opacity: 0.65;
    }

    .monitor-info {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .monitor-target {
      font-weight: 600;
      font-size: 14px;
    }

    .monitor-keywords {
      font-size: 12px;
      color: var(--text-muted);
    }

    .monitor-controls {
      display: flex;
      gap: 8px;
    }

    .empty {
      background: var(--surface);
      border: 1px dashed var(--border);
      border-radius: var(--radius);
      padding: 28px;
      text-align: center;
      color: var(--text-muted);
      font-size: 14px;
    }

    @media (max-width: 720px) {
      .monitor-form {
        grid-template-columns: 1fr;
      }
      .notified-pill {
        margin-left: 0;
      }
    }
  </style>
</head>
<body>
  <!-- Unlock screen -->
  <div id="unlock-view" class="unlock-wrap hidden">
    <form id="unlock-form" class="unlock-card">
      <h1>IntentScout</h1>
      <p>Enter your <code>ADMIN_TOKEN</code> to unlock the dashboard.</p>
      <div class="field">
        <label for="token-input">Admin Token</label>
        <input id="token-input" type="password" placeholder="Bearer token..." autocomplete="current-password" required />
      </div>
      <button id="unlock-btn" class="btn-primary full-width" type="submit">Unlock Dashboard</button>
      <p id="unlock-error" class="error-text hidden"></p>
    </form>
  </div>

  <!-- Main dashboard -->
  <div id="app-view" class="container hidden">
    <header>
      <div class="brand">
        <h1><span class="dot"></span>IntentScout</h1>
        <p>Automated buying-intent monitor &middot; Cloudflare Workers + D1 + Gemini</p>
      </div>
      <div class="actions">
        <button id="btn-scrape" class="btn-primary" type="button">Run Scrape Now</button>
        <button id="btn-digest" class="btn-secondary" type="button">Send Digest Now</button>
        <button id="btn-lock" class="btn-secondary" type="button">Lock</button>
      </div>
    </header>

    <div id="toast" class="toast hidden" role="status" aria-live="polite">
      <span id="toast-text"></span>
      <button id="toast-close" class="toast-close" type="button" aria-label="Dismiss">&times;</button>
    </div>

    <section class="section">
      <div class="section-header">
        <h2>High-Intent Leads</h2>
        <span id="leads-count" class="count-pill">0</span>
      </div>
      <div id="leads-container" class="lead-grid"></div>
    </section>

    <section class="section">
      <div class="section-header">
        <h2>Monitors</h2>
        <span id="monitors-count" class="count-pill">0</span>
      </div>

      <form id="monitor-form" class="monitor-form">
        <select id="monitor-source" aria-label="Source type">
          <option value="hn">HN</option>
          <option value="reddit">Reddit</option>
        </select>
        <input id="monitor-target" type="text" placeholder="Target (e.g. Ask HN recommend or SaaS)" required />
        <input id="monitor-keywords" type="text" placeholder="Optional keywords (comma-separated)" />
        <button class="btn-primary" type="submit">Add Monitor</button>
      </form>

      <div id="monitors-container" class="monitor-list"></div>
    </section>
  </div>

  <script>
    const TOKEN_KEY = "admin_token";
    let replyMap = new Map();

    const unlockView = document.getElementById("unlock-view");
    const appView = document.getElementById("app-view");
    const unlockForm = document.getElementById("unlock-form");
    const tokenInput = document.getElementById("token-input");
    const unlockBtn = document.getElementById("unlock-btn");
    const unlockError = document.getElementById("unlock-error");

    const toastEl = document.getElementById("toast");
    const toastText = document.getElementById("toast-text");
    const toastClose = document.getElementById("toast-close");

    const btnScrape = document.getElementById("btn-scrape");
    const btnDigest = document.getElementById("btn-digest");
    const btnLock = document.getElementById("btn-lock");

    const leadsContainer = document.getElementById("leads-container");
    const leadsCount = document.getElementById("leads-count");

    const monitorForm = document.getElementById("monitor-form");
    const monitorSource = document.getElementById("monitor-source");
    const monitorTarget = document.getElementById("monitor-target");
    const monitorKeywords = document.getElementById("monitor-keywords");
    const monitorsContainer = document.getElementById("monitors-container");
    const monitorsCount = document.getElementById("monitors-count");

    function getToken() {
      return sessionStorage.getItem(TOKEN_KEY) || "";
    }

    function escapeHtml(value) {
      return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    }

    function showToast(message, kind = "ok") {
      toastText.textContent = message;
      toastEl.className = "toast " + (kind === "err" ? "err" : "ok");
    }

    function hideToast() {
      toastEl.className = "toast hidden";
    }

    function showUnlock(message) {
      appView.classList.add("hidden");
      unlockView.classList.remove("hidden");
      if (message) {
        unlockError.textContent = message;
        unlockError.classList.remove("hidden");
      } else {
        unlockError.classList.add("hidden");
      }
      tokenInput.focus();
    }

    function showApp() {
      unlockView.classList.add("hidden");
      appView.classList.remove("hidden");
    }

    async function api(path, options = {}) {
      const token = getToken();
      const headers = Object.assign(
        { Authorization: "Bearer " + token },
        options.body ? { "Content-Type": "application/json" } : {},
        options.headers || {}
      );

      const res = await fetch(path, Object.assign({}, options, { headers }));
      if (res.status === 401) {
        sessionStorage.removeItem(TOKEN_KEY);
        showUnlock("Invalid or expired ADMIN_TOKEN. Please unlock again.");
        throw new Error("Unauthorized");
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || ("Request failed (" + res.status + ")"));
      }
      return data;
    }

    function scoreClass(score) {
      if (score >= 9) return "score-high";
      if (score >= 8) return "score-mid";
      return "score-base";
    }

    function renderLeads(leads) {
      replyMap = new Map();
      leadsCount.textContent = String(leads.length);

      if (!leads.length) {
        leadsContainer.innerHTML = '<div class="empty">No high-intent leads saved yet (score 7+). Click <strong>Run Scrape Now</strong> to fetch and score new posts.</div>';
        return;
      }

      leadsContainer.innerHTML = leads.map((lead) => {
        const sourceLabel = lead.source === "hn" ? "Hacker News" : "Reddit";
        const statusText = lead.notified ? "Emailed" : "Pending digest";
        const hasReply = Boolean(lead.suggested_reply && lead.suggested_reply.trim());
        if (hasReply) {
          replyMap.set(String(lead.id), lead.suggested_reply);
        }

        return (
          '<article class="lead-card">' +
            '<div class="lead-meta">' +
              '<span class="badge ' + scoreClass(lead.intent_score) + '">Score ' + escapeHtml(lead.intent_score) + '/10</span>' +
              '<span class="source-pill">' + escapeHtml(sourceLabel) + '</span>' +
              '<span class="notified-pill">' + escapeHtml(statusText) + '</span>' +
            '</div>' +
            '<h3 class="lead-title"><a href="' + escapeHtml(lead.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(lead.title) + '</a></h3>' +
            (lead.snippet ? '<p class="lead-snippet">' + escapeHtml(lead.snippet) + '</p>' : '') +
            (lead.reason ? '<p class="lead-reason"><strong>Why it&rsquo;s a lead:</strong> ' + escapeHtml(lead.reason) + '</p>' : '') +
            (hasReply
              ? '<div class="reply-box">' +
                  '<div class="reply-header">' +
                    '<span>Suggested Reply</span>' +
                    '<button class="btn-secondary btn-sm" type="button" data-copy-id="' + escapeHtml(lead.id) + '">Copy Reply</button>' +
                  '</div>' +
                  '<p class="reply-text">' + escapeHtml(lead.suggested_reply) + '</p>' +
                '</div>'
              : '') +
          '</article>'
        );
      }).join("");
    }

    function renderMonitors(monitors) {
      monitorsCount.textContent = String(monitors.length);

      if (!monitors.length) {
        monitorsContainer.innerHTML = '<div class="empty">No monitors configured yet. Add one above to start tracking.</div>';
        return;
      }

      monitorsContainer.innerHTML = monitors.map((m) => {
        const isActive = Number(m.active) === 1;
        const sourceLabel = m.source_type === "hn" ? "HN" : "Reddit";
        return (
          '<div class="monitor-row ' + (isActive ? "" : "paused") + '">' +
            '<div class="monitor-info">' +
              '<span class="source-pill">' + escapeHtml(sourceLabel) + '</span>' +
              '<span class="monitor-target">' + escapeHtml(m.target) + '</span>' +
              (m.keywords ? '<span class="monitor-keywords">Keywords: ' + escapeHtml(m.keywords) + '</span>' : '') +
            '</div>' +
            '<div class="monitor-controls">' +
              '<button class="btn-secondary btn-sm" type="button" data-toggle-id="' + escapeHtml(m.id) + '" data-next-active="' + (isActive ? "0" : "1") + '">' +
                (isActive ? "Active (Pause)" : "Paused (Enable)") +
              '</button>' +
              '<button class="btn-danger btn-sm" type="button" data-delete-id="' + escapeHtml(m.id) + '">Delete</button>' +
            '</div>' +
          '</div>'
        );
      }).join("");
    }

    async function loadAll() {
      const [leadsData, monitorsData] = await Promise.all([
        api("/leads"),
        api("/monitors"),
      ]);
      renderLeads(leadsData.leads || []);
      renderMonitors(monitorsData.monitors || []);
    }

    unlockForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const val = tokenInput.value.trim();
      if (!val) return;
      unlockBtn.disabled = true;
      unlockError.classList.add("hidden");
      sessionStorage.setItem(TOKEN_KEY, val);
      try {
        await loadAll();
        tokenInput.value = "";
        showApp();
      } catch (err) {
        if (err.message !== "Unauthorized") {
          showUnlock(err.message);
        }
      } finally {
        unlockBtn.disabled = false;
      }
    });

    btnLock.addEventListener("click", () => {
      sessionStorage.removeItem(TOKEN_KEY);
      hideToast();
      showUnlock("");
    });

    toastClose.addEventListener("click", hideToast);

    btnScrape.addEventListener("click", async () => {
      btnScrape.disabled = true;
      btnScrape.textContent = "Scraping...";
      try {
        const res = await api("/trigger-scrape", { method: "POST" });
        const errSuffix = res.errors && res.errors.length ? " (" + res.errors.length + " error(s))" : "";
        showToast(
          "Scrape done — fetched: " + res.fetched + ", unseen: " + res.unseen + ", scored: " + res.scored + ", saved: " + res.saved + errSuffix,
          res.errors && res.errors.length ? "err" : "ok"
        );
        await loadAll();
      } catch (err) {
        if (err.message !== "Unauthorized") {
          showToast("Scrape failed: " + err.message, "err");
        }
      } finally {
        btnScrape.disabled = false;
        btnScrape.textContent = "Run Scrape Now";
      }
    });

    btnDigest.addEventListener("click", async () => {
      btnDigest.disabled = true;
      btnDigest.textContent = "Sending...";
      try {
        const res = await api("/trigger-digest", { method: "POST" });
        if (res.sent) {
          showToast("Digest emailed — " + res.count + " lead(s) sent.", "ok");
        } else {
          showToast("No unnotified high-intent leads to send.", "ok");
        }
        await loadAll();
      } catch (err) {
        if (err.message !== "Unauthorized") {
          showToast("Digest failed: " + err.message, "err");
        }
      } finally {
        btnDigest.disabled = false;
        btnDigest.textContent = "Send Digest Now";
      }
    });

    leadsContainer.addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-copy-id]");
      if (!btn) return;
      const text = replyMap.get(btn.getAttribute("data-copy-id")) || "";
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        const prev = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => { btn.textContent = prev; }, 1400);
      } catch {
        showToast("Could not access clipboard. Select and copy manually.", "err");
      }
    });

    monitorForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const target = monitorTarget.value.trim();
      const keywords = monitorKeywords.value.trim();
      if (!target) return;

      try {
        await api("/monitors", {
          method: "POST",
          body: JSON.stringify({
            source_type: monitorSource.value,
            target,
            keywords: keywords || null,
          }),
        });
        monitorTarget.value = "";
        monitorKeywords.value = "";
        showToast("Monitor added.", "ok");
        const data = await api("/monitors");
        renderMonitors(data.monitors || []);
      } catch (err) {
        if (err.message !== "Unauthorized") {
          showToast("Failed to add monitor: " + err.message, "err");
        }
      }
    });

    monitorsContainer.addEventListener("click", async (e) => {
      const toggleBtn = e.target.closest("button[data-toggle-id]");
      if (toggleBtn) {
        const id = toggleBtn.getAttribute("data-toggle-id");
        const nextActive = Number(toggleBtn.getAttribute("data-next-active"));
        toggleBtn.disabled = true;
        try {
          await api("/monitors/" + encodeURIComponent(id), {
            method: "PATCH",
            body: JSON.stringify({ active: nextActive }),
          });
          showToast(nextActive === 1 ? "Monitor enabled." : "Monitor paused.", "ok");
          const data = await api("/monitors");
          renderMonitors(data.monitors || []);
        } catch (err) {
          if (err.message !== "Unauthorized") {
            showToast("Failed to update monitor: " + err.message, "err");
          }
        }
        return;
      }

      const deleteBtn = e.target.closest("button[data-delete-id]");
      if (deleteBtn) {
        const id = deleteBtn.getAttribute("data-delete-id");
        deleteBtn.disabled = true;
        try {
          await api("/monitors/" + encodeURIComponent(id), { method: "DELETE" });
          showToast("Monitor deleted.", "ok");
          const data = await api("/monitors");
          renderMonitors(data.monitors || []);
        } catch (err) {
          if (err.message !== "Unauthorized") {
            showToast("Failed to delete monitor: " + err.message, "err");
          }
        }
      }
    });

    (async () => {
      if (!getToken()) {
        showUnlock("");
        return;
      }
      try {
        await loadAll();
        showApp();
      } catch (err) {
        if (err.message !== "Unauthorized") {
          showUnlock(err.message);
        }
      }
    })();
  </script>
</body>
</html>`;
}
