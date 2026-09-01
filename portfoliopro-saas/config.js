/* ============================================================
   PortfolioPro SaaS — Configuration
   ============================================================
   API keys are loaded from environment variables (.env.local).
   This keeps sensitive credentials out of version control.

   HOW TO GET YOUR KEYS (all free to start):
   ─────────────────────────────────────────────────────────
   1. SUPABASE (auth + database) — https://supabase.com
      → Sign up → New Project → Project Settings → API
      → Copy "Project URL" and "anon public" key

   2. FINNHUB (live stock prices) — https://finnhub.io
      → Sign up (free) → Dashboard → copy your API key
      (Free tier: 60 calls/min — plenty for a portfolio app)

   3. STRIPE (payments) — https://stripe.com
      → Sign up → Developers → API Keys
      → Copy "Publishable key" (starts with pk_live_ or pk_test_)
      → For checkout links: create Products in Stripe Dashboard,
        then paste the "Payment Links" URLs below.
   ─────────────────────────────────────────────────────────
*/

const SAAS_CONFIG = {
  // ── Supabase (auth + database) ──────────────────────────
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || "",
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || "",

  // ── Finnhub (live market data) ──────────────────────────
  finnhubApiKey: import.meta.env.VITE_FINNHUB_API_KEY || "",

  // ── Stripe (payments) ───────────────────────────────────
  stripePublishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "",
  stripeProLink: import.meta.env.VITE_STRIPE_PRO_LINK || "",
  stripePremiumLink: import.meta.env.VITE_STRIPE_PREMIUM_LINK || "",

  // ── App settings ────────────────────────────────────────
  appName: "PortfolioPro",
  appUrl: import.meta.env.VITE_APP_URL || "",
  freeTierLimit: 5, // max holdings a free user can track
};

// ── Derived: what mode are we in? ─────────────────────────
const IS_LIVE = !!(SAAS_CONFIG.supabaseUrl && SAAS_CONFIG.supabaseAnonKey);
const HAS_LIVE_DATA = !!SAAS_CONFIG.finnhubApiKey;
const HAS_STRIPE = !!SAAS_CONFIG.stripePublishableKey;

// ── Pricing tiers (display only — actual billing is Stripe) ─
const PRICING_TIERS = {
  free:    { name: "Free",    price: 0,  maxHoldings: 5,   features: ["1 portfolio", "Manual entry", "Basic charts", "Delayed prices"] },
  pro:     { name: "Pro",     price: 12, maxHoldings: 100, features: ["Unlimited portfolios", "Real-time prices", "Price alerts", "CSV export", "Advanced analytics"] },
  premium: { name: "Premium", price: 29, maxHoldings: Infinity, features: ["Everything in Pro", "Tax reporting", "Multi-account sync", "API access", "Priority support"] },
};

// ── Export for use across the app ──────────────────────────
if (typeof window !== "undefined") {
  window.SAAS_CONFIG = SAAS_CONFIG;
  window.IS_LIVE = IS_LIVE;
  window.HAS_LIVE_DATA = HAS_LIVE_DATA;
  window.HAS_STRIPE = HAS_STRIPE;
  window.PRICING_TIERS = PRICING_TIERS;
}

export { SAAS_CONFIG, IS_LIVE, HAS_LIVE_DATA, HAS_STRIPE, PRICING_TIERS };
