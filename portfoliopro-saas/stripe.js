/* ============================================================
   PortfolioPro SaaS — Stripe Checkout Service
   ============================================================
   - LIVE: redirects to Stripe Payment Links (configured in config.js)
   - DEMO: simulates upgrade by setting the tier directly

   Public API:
     StripeCheckout.upgrade(tier)        → redirects or simulates
     StripeCheckout.getPricingLink(tier) → URL | null
   ============================================================ */

const StripeCheckout = (function () {
  const LINKS = {
    pro: SAAS_CONFIG.stripeProLink,
    premium: SAAS_CONFIG.stripePremiumLink,
  };

  return {
    getPricingLink(tier) {
      return LINKS[tier] || null;
    },

    upgrade(tier) {
      if (tier === "free") { Auth.setUserTier("free"); showToast("Downgraded to Free", "info"); return; }

      const link = LINKS[tier];
      if (HAS_STRIPE && link) {
        // Redirect to Stripe Checkout
        const user = Auth.getCurrentUser();
        const emailParam = user ? `?prefilled_email=${encodeURIComponent(user.email)}` : "";
        window.location.href = link + emailParam;
      } else {
        // DEMO MODE: simulate successful upgrade
        Auth.setUserTier(tier);
        showToast(`✅ Upgraded to ${PRICING_TIERS[tier].name}! (demo mode — add Stripe keys to go live)`, "success");
        setTimeout(() => location.reload(), 1500);
      }
    },

    // Called after Stripe redirect back (e.g., ?status=success&tier=pro)
    handleReturn() {
      const params = new URLSearchParams(location.search);
      const status = params.get("status");
      const tier = params.get("tier");
      if (status === "success" && tier) {
        Auth.setUserTier(tier);
        showToast(`✅ Payment successful! Welcome to ${PRICING_TIERS[tier]?.name || tier}`, "success");
        // clean URL
        history.replaceState({}, "", location.pathname);
      }
    },

    isLive() { return HAS_STRIPE; },
  };
})();

if (typeof window !== "undefined") window.StripeCheckout = StripeCheckout;
