export function renderDashboardHtml(): string {
  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>IntentScout Dashboard | Akshat Singh</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..700&display=swap" rel="stylesheet" />
  <script>
    (function () {
      try {
        var saved = localStorage.getItem("theme");
        var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.setAttribute("data-theme", saved || (prefersDark ? "dark" : "light"));
      } catch (_) {}
    })();
  </script>
  <style>
    :root {
      --bg: #eef5fc;
      --surface: rgba(255, 255, 255, 0.72);
      --surface-elevated: rgba(241, 246, 252, 0.8);
      --border: rgba(15, 23, 42, 0.1);
      --glass-highlight: rgba(255, 255, 255, 0.85);
      --glass-shadow: 0 8px 30px rgba(15, 23, 42, 0.06);
      --text: #111827;
      --text-muted: #4b5563;
      --text-dim: #64748b;
      --accent: #1d4ed8;
      --accent-soft: rgba(29, 78, 216, 0.1);
      --green: #166534;
      --green-bg: rgba(22, 163, 74, 0.12);
      --blue-text: #1d4ed8;
      --blue-bg: rgba(29, 78, 216, 0.11);
      --amber: #92400e;
      --amber-bg: rgba(217, 119, 6, 0.13);
      --red: #991b1b;
      --red-bg: rgba(220, 38, 38, 0.1);
      --serif: "Newsreader", Georgia, serif;
      --sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --radius: 12px;
    }

    [data-theme="dark"] {
      --bg: #050814;
      --surface: rgba(15, 23, 42, 0.62);
      --surface-elevated: rgba(30, 41, 59, 0.56);
      --border: rgba(148, 163, 184, 0.2);
      --glass-highlight: rgba(255, 255, 255, 0.08);
      --glass-shadow: 0 10px 32px rgba(0, 0, 0, 0.45);
      --text: #f1f5f9;
      --text-muted: #94a3b8;
      --text-dim: #94a3b8;
      --accent: #60a5fa;
      --accent-soft: rgba(96, 165, 250, 0.16);
      --green: #86efac;
      --green-bg: rgba(74, 222, 128, 0.15);
      --blue-text: #93c5fd;
      --blue-bg: rgba(96, 165, 250, 0.18);
      --amber: #fcd34d;
      --amber-bg: rgba(251, 191, 36, 0.16);
      --red: #fca5a5;
      --red-bg: rgba(248, 113, 113, 0.16);
    }

    * { box-sizing: border-box; }

    html {
      background-color: var(--bg);
    }

    body {
      position: relative;
      margin: 0;
      min-height: 100vh;
      background-color: var(--bg);
      color: var(--text);
      font-family: var(--sans);
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
    }

    body::before {
      content: "";
      position: fixed;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      background-color: var(--bg);
      background-image:
        radial-gradient(ellipse 80% 50% at 15% 10%, rgba(255, 255, 255, 0.92), transparent 65%),
        radial-gradient(ellipse 65% 45% at 85% 18%, rgba(186, 220, 255, 0.55), transparent 60%),
        radial-gradient(ellipse 70% 55% at 50% 90%, rgba(254, 243, 199, 0.38), transparent 65%),
        linear-gradient(180deg, #dcebfa 0%, #f1f7fd 45%, #f8fbff 100%);
    }

    [data-theme="dark"] body::before {
      background-color: #050814;
      background-image:
        radial-gradient(1.5px 1.5px at 8% 14%, rgba(255, 255, 255, 0.85), transparent),
        radial-gradient(1px 1px at 18% 42%, rgba(255, 255, 255, 0.6), transparent),
        radial-gradient(1.5px 1.5px at 27% 19%, rgba(191, 219, 254, 0.8), transparent),
        radial-gradient(1px 1px at 36% 74%, rgba(255, 255, 255, 0.55), transparent),
        radial-gradient(1.5px 1.5px at 48% 12%, rgba(255, 255, 255, 0.8), transparent),
        radial-gradient(1px 1px at 56% 58%, rgba(191, 219, 254, 0.65), transparent),
        radial-gradient(1.5px 1.5px at 66% 26%, rgba(255, 255, 255, 0.75), transparent),
        radial-gradient(1px 1px at 74% 82%, rgba(255, 255, 255, 0.55), transparent),
        radial-gradient(1.5px 1.5px at 84% 16%, rgba(191, 219, 254, 0.85), transparent),
        radial-gradient(ellipse 75% 50% at 20% 0%, rgba(30, 58, 138, 0.34), transparent 65%),
        radial-gradient(ellipse 60% 45% at 82% 15%, rgba(49, 46, 129, 0.28), transparent 60%),
        linear-gradient(180deg, #040712 0%, #090f22 52%, #050814 100%);
    }

    :focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    .hidden { display: none !important; }

    /* Top bar matching portfolio sticky header */
    .site-header {
      position: sticky;
      top: 0;
      z-index: 40;
      background: color-mix(in srgb, var(--bg) 92%, transparent);
      backdrop-filter: blur(16px) saturate(145%);
      -webkit-backdrop-filter: blur(16px) saturate(145%);
      border-bottom: 1px solid var(--border);
      box-shadow: inset 0 -1px 0 var(--glass-highlight);
    }

    .nav-inner {
      max-width: 1060px;
      margin: 0 auto;
      padding: 0 24px;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .site-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: var(--serif);
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--text);
      letter-spacing: -0.02em;
      text-decoration: none;
    }

    .site-brand:hover { text-decoration: none; color: var(--accent); }

    .site-nav-right {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 0.88rem;
      font-weight: 500;
    }

    .nav-back {
      color: var(--text-muted);
      text-decoration: none;
      white-space: nowrap;
    }

    .nav-back:hover { color: var(--text); text-decoration: none; }

    .theme-btn {
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      border-radius: 999px;
      width: 38px;
      height: 38px;
      padding: 0;
      cursor: pointer;
      font-size: 1rem;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: inset 0 1px 0 var(--glass-highlight), var(--glass-shadow);
    }

    .container {
      max-width: 1060px;
      margin: 0 auto;
      padding: 36px 24px 64px;
    }

    /* Unlock screen */
    .unlock-wrap {
      min-height: calc(100vh - 64px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 28px 20px;
    }

    .unlock-card {
      width: 100%;
      max-width: 420px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 32px;
      backdrop-filter: blur(14px) saturate(140%);
      -webkit-backdrop-filter: blur(14px) saturate(140%);
      box-shadow: inset 0 1px 0 var(--glass-highlight), var(--glass-shadow);
    }

    .eyebrow {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--accent);
      margin-bottom: 10px;
    }

    .unlock-card h1 {
      margin: 0 0 8px;
      font-family: var(--serif);
      font-size: 2rem;
      line-height: 1.15;
      letter-spacing: -0.025em;
    }

    .unlock-card p {
      margin: 0 0 22px;
      color: var(--text-muted);
      font-size: 0.94rem;
    }

    .unlock-card code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.85em;
      padding: 1px 5px;
      border-radius: 5px;
      background: var(--surface-elevated);
      border: 1px solid var(--border);
      color: var(--text);
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 16px;
    }

    label {
      font-size: 0.74rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    input, select {
      background: var(--surface-elevated);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
      min-height: 42px;
      font-size: 0.9rem;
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
      padding: 9px 15px;
      min-height: 40px;
      font-size: 0.86rem;
      font-weight: 600;
      font-family: inherit;
      transition: border-color 0.15s ease, opacity 0.15s ease, transform 0.15s ease;
    }

    button:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .btn-primary {
      background: var(--text);
      color: var(--bg);
      border-color: var(--text);
    }

    .btn-primary:hover:not(:disabled) {
      opacity: 0.88;
    }

    .btn-secondary {
      background: var(--surface);
      color: var(--text);
      border-color: var(--border);
      box-shadow: inset 0 1px 0 var(--glass-highlight), var(--glass-shadow);
    }

    .btn-secondary:hover:not(:disabled) {
      border-color: var(--accent);
      color: var(--accent);
    }

    .btn-danger {
      background: var(--red-bg);
      color: var(--red);
      border-color: rgba(220, 38, 38, 0.25);
    }

    .btn-danger:hover:not(:disabled) {
      background: rgba(220, 38, 38, 0.18);
    }

    .btn-sm {
      padding: 6px 11px;
      min-height: 34px;
      font-size: 0.78rem;
    }

    .full-width { width: 100%; }

    .error-text {
      color: var(--red);
      font-size: 0.84rem;
      margin: 12px 0 0;
    }

    /* Dashboard Hero Header */
    .dash-head {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 18px;
      padding-bottom: 24px;
      margin-bottom: 28px;
      border-bottom: 1px solid var(--border);
    }

    .brand h1 {
      margin: 0;
      font-family: var(--serif);
      font-size: clamp(1.9rem, 3.6vw, 2.5rem);
      line-height: 1.12;
      letter-spacing: -0.025em;
      display: flex;
      align-items: center;
      gap: 11px;
    }

    .dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: #16a34a;
      box-shadow: 0 0 0 4px var(--green-bg);
      display: inline-block;
      flex-shrink: 0;
    }

    .brand p {
      margin: 6px 0 0;
      font-size: 0.94rem;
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
      padding: 12px 15px;
      border-radius: var(--radius);
      border: 1px solid var(--border);
      background: var(--surface);
      font-size: 0.86rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      box-shadow: var(--glass-shadow);
    }

    .toast.ok {
      border-color: rgba(22, 163, 74, 0.35);
      background: var(--green-bg);
      color: var(--green);
    }

    .toast.err {
      border-color: rgba(220, 38, 38, 0.35);
      background: var(--red-bg);
      color: var(--red);
    }

    .toast-close {
      background: transparent;
      color: inherit;
      padding: 2px 6px;
      min-height: auto;
      font-size: 16px;
    }

    /* Sections */
    .section {
      margin-bottom: 40px;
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
      font-family: var(--serif);
      font-size: 1.5rem;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .count-pill {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-muted);
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 3px 11px;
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
      padding: 20px;
      backdrop-filter: blur(14px) saturate(140%);
      -webkit-backdrop-filter: blur(14px) saturate(140%);
      box-shadow: inset 0 1px 0 var(--glass-highlight), var(--glass-shadow);
      transition: transform 0.15s ease, border-color 0.15s ease;
    }

    .lead-card:hover {
      border-color: var(--accent);
      transform: translateY(-1px);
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
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .score-high { background: var(--green-bg); color: var(--green); }
    .score-mid  { background: var(--blue-bg); color: var(--blue-text); }
    .score-base { background: var(--amber-bg); color: var(--amber); }

    .source-pill {
      font-size: 0.71rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      background: var(--surface-elevated);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 3px 9px;
    }

    .notified-pill {
      font-size: 0.75rem;
      color: var(--text-dim);
      margin-left: auto;
    }

    .lead-title {
      margin: 0 0 8px;
      font-family: var(--serif);
      font-size: 1.2rem;
      line-height: 1.32;
      font-weight: 700;
    }

    .lead-title a {
      color: var(--text);
      text-decoration: none;
    }

    .lead-title a:hover {
      color: var(--accent);
      text-decoration: underline;
    }

    .lead-snippet {
      margin: 0 0 10px;
      font-size: 0.88rem;
      color: var(--text-muted);
    }

    .lead-reason {
      margin: 0 0 12px;
      font-size: 0.88rem;
      color: var(--text);
    }

    .reply-box {
      background: var(--surface-elevated);
      border: 1px solid var(--border);
      border-left: 3px solid var(--accent);
      border-radius: 8px;
      padding: 13px 14px;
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
      font-size: 0.71rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent);
    }

    .reply-text {
      margin: 0;
      font-size: 0.88rem;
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
      box-shadow: inset 0 1px 0 var(--glass-highlight), var(--glass-shadow);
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
      padding: 13px 16px;
      box-shadow: inset 0 1px 0 var(--glass-highlight), var(--glass-shadow);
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
      font-size: 0.92rem;
    }

    .monitor-keywords {
      font-size: 0.8rem;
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
      padding: 32px 24px;
      text-align: center;
      color: var(--text-muted);
      font-size: 0.92rem;
    }

    @media (max-width: 720px) {
      .monitor-form {
        grid-template-columns: 1fr;
      }
      .notified-pill {
        margin-left: 0;
      }
      .nav-inner {
        padding: 0 16px;
      }
      .container {
        padding: 24px 16px 48px;
      }
    }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="nav-inner">
      <a class="site-brand" href="https://infamous-lucifer.github.io/systems/">Akshat Singh</a>
      <div class="site-nav-right">
        <a class="nav-back" href="https://infamous-lucifer.github.io/systems/">&larr; Portfolio</a>
        <button id="theme-toggle" class="theme-btn" type="button" aria-label="Toggle dark mode" aria-pressed="false">&#9680;</button>
      </div>
    </div>
  </header>

  <!-- Unlock screen -->
  <div id="unlock-view" class="unlock-wrap hidden">
    <form id="unlock-form" class="unlock-card">
      <span class="eyebrow">Side Project &bull; Cloudflare Workers + D1</span>
      <h1>IntentScout</h1>
      <p>Enter your <code>ADMIN_TOKEN</code> to unlock the buying-intent dashboard.</p>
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
    <div class="dash-head">
      <div class="brand">
        <span class="eyebrow">Live Monitor &bull; Cloudflare Workers + D1 + Gemini</span>
        <h1><span class="dot"></span>IntentScout</h1>
        <p>Automated buying-intent lead scoring across Hacker News and Reddit.</p>
      </div>
      <div class="actions">
        <button id="btn-scrape" class="btn-primary" type="button">Run Scrape Now</button>
        <button id="btn-digest" class="btn-secondary" type="button">Send Digest Now</button>
        <button id="btn-lock" class="btn-secondary" type="button">Lock</button>
      </div>
    </div>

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

    (function () {
      const themeBtn = document.getElementById("theme-toggle");
      function syncThemeBtn() {
        if (!themeBtn) return;
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        themeBtn.setAttribute("aria-pressed", String(isDark));
        themeBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      }
      syncThemeBtn();
      if (themeBtn) {
        themeBtn.addEventListener("click", () => {
          const cur = document.documentElement.getAttribute("data-theme") || "light";
          const next = cur === "dark" ? "light" : "dark";
          document.documentElement.setAttribute("data-theme", next);
          try { localStorage.setItem("theme", next); } catch (_) {}
          syncThemeBtn();
        });
      }
    })();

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
