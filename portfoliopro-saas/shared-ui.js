/* ============================================================
   PortfolioPro SaaS — Shared UI (sidebar, nav, auth gate, toasts)
   ============================================================
   Renders the app sidebar with auth-aware links, injects toast
   container, and gates pages behind login + tier limits.

   Usage (in each page's <body>):
     <div id="app-shell"></div>
     <script src="config.js"></script>
     <script src="auth.js"></script>
     <script src="market-data.js"></script>
     <script src="stripe.js"></script>
     <script src="shared-ui.js"></script>
     <script>AppShell.render("dashboard"); // page key</script>
   ============================================================ */

const AppShell = (function () {
  const ACCOUNTS = [
    { key: "all",       label: "All Accounts", icon: "💼" },
    { key: "brokerage", label: "Brokerage",    icon: "🏦" },
    { key: "roth",      label: "Roth IRA",     icon: "🌱" },
    { key: "401k",      label: "401(k)",       icon: "📅" },
    { key: "crypto",    label: "Crypto",       icon: "₿" },
  ];
  const TOOLS = [
    { key: "dashboard",      label: "Dashboard",      href: "index.html" },
    { key: "analytics",      label: "Analytics",      href: "analytics.html" },
    { key: "add-investment", label: "Add Investment", href: "add-investment.html" },
    { key: "settings",       label: "Settings",       href: "settings.html" },
  ];

  function modeBadge() {
    if (IS_LIVE && HAS_LIVE_DATA) return `<span class="mode-badge live">● Live</span>`;
    return `<span class="mode-badge demo">● Demo Mode</span>`;
  }

  function sidebar(activeKey) {
    const user = Auth.getCurrentUser();
    const tier = Auth.getUserTier();
    const initials = user ? user.email.slice(0, 2).toUpperCase() : "JC";
    const accountsHtml = ACCOUNTS.map((a) => `
      <div class="nav-item"><span class="nav-ic">${a.icon}</span> ${a.label}</div>`).join("");
    const toolsHtml = TOOLS.map((t) => `
      <a class="nav-item ${t.key === activeKey ? "active" : ""}" href="${t.href}">${t.label}</a>`).join("");

    return `
    <aside class="sidebar">
      <div class="sidebar-brand">${SAAS_CONFIG.appName} ${modeBadge()}</div>
      <div class="nav-section-label">ACCOUNTS</div>
      ${accountsHtml}
      <div class="nav-section-label">TOOLS</div>
      ${toolsHtml}
      <div class="sidebar-user">
        <div class="avatar">${initials}</div>
        <div class="user-meta">
          <div class="user-name">${user ? user.email.split("@")[0] : "Guest"}</div>
          <div class="user-plan">${tier === "free" ? "Free Plan" : tier === "pro" ? "Pro Plan" : "Premium Plan"}</div>
        </div>
      </div>
    </aside>`;
  }

  function topbar(title, subtitle) {
    const user = Auth.getCurrentUser();
    const tier = Auth.getUserTier();
    let upgradeBtn = "";
    if (tier === "free") {
      upgradeBtn = `<a class="btn btn-primary btn-sm" href="pricing.html">⬆ Upgrade</a>`;
    }
    const authLinks = user
      ? `<a class="topbar-link" href="settings.html">${user.email}</a>
         <button class="btn btn-ghost btn-sm" onclick="doSignOut()">Sign out</button>`
      : `<a class="btn btn-ghost btn-sm" href="login.html">Log in</a>
         <a class="btn btn-primary btn-sm" href="signup.html">Sign up</a>`;
    return `
    <header class="topbar">
      <div>
        <h1 class="page-title">${title}</h1>
        <p class="page-subtitle">${subtitle}</p>
      </div>
      <div class="topbar-actions">
        ${upgradeBtn}
        ${authLinks}
      </div>
    </header>`;
  }

  function toastContainer() {
    return `<div id="toast-container" class="toast-container"></div>`;
  }

  // ── Public ──────────────────────────────────────────────
  return {
    render(activeKey, { title = "Dashboard", subtitle = "", content = "", requireAuth = false, gate = null } = {}) {
      const user = Auth.getCurrentUser();
      const root = document.getElementById("app-shell");
      if (!root) return;

      // Auth gate
      if (requireAuth && !user) {
        root.innerHTML = `
          <div class="app-layout">
            ${sidebar(activeKey)}
            <main class="main-content">
              ${topbar(title, subtitle)}
              <div class="auth-gate">
                <div class="auth-gate-card">
                  <div class="auth-gate-icon">🔐</div>
                  <h2>Please sign in to continue</h2>
                  <p>You need an account to access this page.</p>
                  <div class="auth-gate-btns">
                    <a class="btn btn-primary" href="login.html">Log in</a>
                    <a class="btn btn-ghost" href="signup.html">Create account</a>
                  </div>
                </div>
              </div>
            </main>
          </div>${toastContainer()}`;
        return;
      }

      // Tier gate (e.g., gate = "pro" → free users see upgrade CTA)
      if (gate && Auth.getUserTier() === "free") {
        root.innerHTML = `
          <div class="app-layout">
            ${sidebar(activeKey)}
            <main class="main-content">
              ${topbar(title, subtitle)}
              <div class="auth-gate">
                <div class="auth-gate-card">
                  <div class="auth-gate-icon">⭐</div>
                  <h2>This is a ${gate === "premium" ? "Premium" : "Pro"} feature</h2>
                  <p>Upgrade your plan to unlock this and more.</p>
                  <a class="btn btn-primary" href="pricing.html">View plans →</a>
                </div>
              </div>
            </main>
          </div>${toastContainer()}`;
        return;
      }

      root.innerHTML = `
        <div class="app-layout">
          ${sidebar(activeKey)}
          <main class="main-content">
            ${topbar(title, subtitle)}
            <div class="page-content">${content}</div>
          </main>
        </div>${toastContainer()}`;
    },
  };
})();

// ── Helpers shared across pages ───────────────────────────
function showToast(message, type = "info") {
  let c = document.getElementById("toast-container");
  if (!c) return;
  const t = document.createElement("div");
  t.className = `toast toast-${type}`;
  t.textContent = message;
  c.appendChild(t);
  setTimeout(() => t.classList.add("show"), 10);
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 3500);
}

function doSignOut() {
  Auth.signOut().then(() => { window.location.href = "login.html"; });
}

// Handle Stripe return on every page load
if (typeof StripeCheckout !== "undefined") StripeCheckout.handleReturn();

if (typeof window !== "undefined") window.AppShell = AppShell;
