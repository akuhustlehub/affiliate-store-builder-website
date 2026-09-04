/* ============================================================
   PortfolioPro SaaS — Configuration
   ============================================================
   This is the ONLY file you need to edit to go live.
   Paste your API keys below. Leave them empty ("") to run in
   DEMO MODE (uses sample data — perfect for testing & demos).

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
  supabaseUrl: "https://isegtuduisxotcxoaccv.supabase.co",  // live Supabase project
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzZWd0dWR1aXN4b3RjeG9hY2N2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgyNDEwNjEsImV4cCI6MjEwMzgxNzA2MX0.MKofyb70DoQK6YdxtW9jks5QrxIUd5_DB2Nr1V6Iazs",  // anon public key (frontend-safe)

  // ── Finnhub (live market data) ──────────────────────────
  finnhubApiKey: "dab6vt9r01qlf7h0ppkgdab6vt9r01qlf7h0ppl0",  // live Finnhub key

  // ── Stripe (payments) ───────────────────────────────────
  stripePublishableKey: "pk_test_51TjdMRHgCsTJtuuZmt76AiHoUWkZB4yhtYsuPLQEK2O6GXzkhz631J4sQtQ3llQsyNxtuegujZtcmg4tXLv1fIL400KBblCa7Q", // pk_test_ (test mode)
  // Stripe Payment Links (create these in Stripe Dashboard → Payment Links)
  stripeProLink: "",        // checkout URL for Pro tier ($12/mo)
  stripePremiumLink: "",    // checkout URL for Premium tier ($29/mo)

  // ── App settings ────────────────────────────────────────
  appName: "PortfolioPro",
  appUrl: "",               // your deployed SaaS URL (for Stripe redirects)
  freeTierLimit: 5,         // max holdings a free user can track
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
