/* ============================================================
   PortfolioPro SaaS — Auth Service
   ============================================================
   Works in two modes:
   - LIVE: uses Supabase Auth (real signup/login/email confirm)
   - DEMO: uses localStorage (fake users for testing the flow)

   Public API:
     Auth.signUp(email, password)      → {user, error}
     Auth.signIn(email, password)      → {user, error}
     Auth.signOut()                    → void
     Auth.getCurrentUser()            → user | null
     Auth.onAuthChange(callback)       → unsubscribe fn
     Auth.getUserTier()                → 'free' | 'pro' | 'premium'
     Auth.setUserTier(tier)            → void
   ============================================================ */

const Auth = (function () {
  let supabaseClient = null;
  const listeners = new Set();

  // ── Load Supabase client if configured ──────────────────
  async function initSupabase() {
    if (!IS_LIVE) return null;
    if (supabaseClient) return supabaseClient;
    // Dynamically load Supabase JS from CDN
    await loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");
    if (window.supabase) {
      supabaseClient = window.supabase.createClient(
        SAAS_CONFIG.supabaseUrl,
        SAAS_CONFIG.supabaseAnonKey
      );
    }
    return supabaseClient;
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement("script");
      s.src = src; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function notify(user) {
    listeners.forEach((cb) => cb(user));
  }

  // ── DEMO MODE (localStorage) ────────────────────────────
  const DEMO_KEY = "pp_demo_user";

  function demoSignUp(email, password) {
    const existing = localStorage.getItem(DEMO_KEY);
    if (existing) {
      const u = JSON.parse(existing);
      if (u.email === email) return { user: null, error: "Email already registered (demo mode stores 1 user)" };
    }
    const user = {
      id: "demo-" + Date.now(),
      email,
      email_confirmed: true,
      tier: "free",
      created_at: new Date().toISOString(),
    };
    localStorage.setItem(DEMO_KEY, JSON.stringify({ ...user, password }));
    localStorage.setItem("pp_current_user", JSON.stringify(user));
    notify(user);
    return { user, error: null };
  }

  function demoSignIn(email, password) {
    const stored = localStorage.getItem(DEMO_KEY);
    if (!stored) return { user: null, error: "No account found. Sign up first." };
    const u = JSON.parse(stored);
    if (u.email !== email || u.password !== password) {
      return { user: null, error: "Invalid email or password" };
    }
    const user = { id: u.id, email: u.email, email_confirmed: true, tier: u.tier || "free", created_at: u.created_at };
    localStorage.setItem("pp_current_user", JSON.stringify(user));
    notify(user);
    return { user, error: null };
  }

  // ── PUBLIC API ──────────────────────────────────────────
  return {
    async signUp(email, password) {
      if (!IS_LIVE) return demoSignUp(email, password);
      const sb = await initSupabase();
      const { data, error } = await sb.auth.signUp({ email, password });
      if (error) return { user: null, error: error.message };
      // If session is null, email confirmation is required
      const needsConfirmation = !data.session;
      const user = data.user ? { id: data.user.id, email: data.user.email, tier: "free", email_confirmed: !!data.session, needsConfirmation } : null;
      if (user && data.session) { localStorage.setItem("pp_current_user", JSON.stringify(user)); notify(user); }
      return { user, error: null };
    },

    async signIn(email, password) {
      if (!IS_LIVE) return demoSignIn(email, password);
      const sb = await initSupabase();
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) return { user: null, error: error.message };
      const user = { id: data.user.id, email: data.user.email, tier: "free" };
      localStorage.setItem("pp_current_user", JSON.stringify(user));
      notify(user);
      return { user, error: null };
    },

    async signOut() {
      if (IS_LIVE && supabaseClient) await supabaseClient.auth.signOut();
      localStorage.removeItem("pp_current_user");
      notify(null);
    },

    getCurrentUser() {
      const raw = localStorage.getItem("pp_current_user");
      return raw ? JSON.parse(raw) : null;
    },

    getUserTier() {
      const u = this.getCurrentUser();
      return u ? u.tier || "free" : "free";
    },

    setUserTier(tier) {
      const u = this.getCurrentUser();
      if (!u) return;
      u.tier = tier;
      localStorage.setItem("pp_current_user", JSON.stringify(u));
      if (!IS_LIVE) {
        const demo = localStorage.getItem(DEMO_KEY);
        if (demo) { const d = JSON.parse(demo); d.tier = tier; localStorage.setItem(DEMO_KEY, JSON.stringify(d)); }
      }
      notify(u);
    },

    onAuthChange(callback) {
      listeners.add(callback);
      callback(this.getCurrentUser());
      return () => listeners.delete(callback);
    },

    isLive() { return IS_LIVE; },
  };
})();

if (typeof window !== "undefined") window.Auth = Auth;
