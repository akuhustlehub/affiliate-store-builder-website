# PortfolioPro SaaS — Setup Guide

Turn the PortfolioPro template into a live, revenue-generating SaaS in 3 steps. The app runs immediately in **demo mode** (no keys needed) and switches to **live mode** the moment you paste your API keys into `config.js`.

---

## How It Works

The app has one config file: **`config.js`**. It checks which keys are present and automatically runs in the right mode:

| Keys added | What activates |
|-----------|----------------|
| (none) | **Demo mode** — fake auth (localStorage), demo prices, simulated upgrades. Great for testing. |
| Supabase keys | **Real auth** — signup/login/email confirm, real user accounts |
| Finnhub key | **Live market data** — real-time stock & crypto prices |
| Stripe keys + links | **Real payments** — users pay via Stripe Checkout, you get paid |

You can add them one at a time. Add Supabase first (so users have real accounts), then Finnhub (real prices), then Stripe (real money).

---

## Step 1: Supabase (Auth + Database) — FREE

Supabase gives you user authentication and a database. The free tier covers 50,000 monthly active users.

1. Go to **https://supabase.com** → sign up (free)
2. Click **New Project** → name it "portfoliopro" → choose a strong database password → pick a region near you → **Create**
3. Wait ~2 min for the project to provision
4. Go to **Project Settings** (gear icon, bottom left) → **API**
5. Copy two values:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon public** key (a long string starting with `eyJ...`)
6. Paste them into `config.js`:
   ```js
   supabaseUrl: "https://abcdefgh.supabase.co",
   supabaseAnonKey: "eyJhbGciOi...your-key...",
   ```

**That's it for auth.** The signup/login pages now create real accounts. Users get email confirmation links automatically.

### (Optional) Add a database for persistent portfolios
To store each user's holdings in the cloud (instead of localStorage), create a table in Supabase:

1. Go to **SQL Editor** → paste this:
   ```sql
   create table holdings (
     id uuid default gen_random_uuid() primary key,
     user_id uuid references auth.users not null,
     ticker text not null,
     name text,
     type text,
     account text,
     shares numeric,
     avg_cost numeric,
     notes text,
     created_at timestamptz default now()
   );
   alter table holdings enable row level security;
   create policy "Users can CRUD own holdings" on holdings
     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
   ```
2. Click **Run**. Done — you now have a per-user holdings table.

> Note: the frontend currently uses localStorage for holdings. Wiring it to this Supabase table is a small code change in `index.html` and `add-investment.html` (replace `getHoldings()`/`saveHoldings()` with Supabase queries). The structure is already set up for this.

---

## Step 2: Finnhub (Live Market Data) — FREE

Finnhub provides real-time stock and crypto prices. The free tier allows 60 API calls/minute — plenty for a personal portfolio app.

1. Go to **https://finnhub.io** → sign up (free)
2. On your dashboard, copy your **API key** (a string like `abcd1234efgh...`)
3. Paste it into `config.js`:
   ```js
   finnhubApiKey: "your-finnhub-key",
   ```

**Done.** All prices across the dashboard, stock-detail, and analytics pages now show real-time market data. The sidebar badge changes from "Demo Mode" to "Live".

---

## Step 3: Stripe (Payments) — FREE to start

Stripe processes subscription payments. You pay only when you make a sale (~2.9% + 30¢ per transaction). No monthly fee.

### Create your products and payment links
1. Go to **https://stripe.com** → sign up (free to start)
2. Complete account verification (they'll ask for business details — you can start as an individual)
3. Go to **Products** (in the left menu) → **Add product**:
   - **Product 1:** Name "PortfolioPro Pro", pricing **$12.00 / month** (recurring)
   - **Product 2:** Name "PortfolioPro Premium", pricing **$29.00 / month** (recurring)
4. For each product, click it → **Payment links** → **Create payment link**
5. Copy each payment link URL (looks like `https://buy.stripe.com/...`)
6. Paste them into `config.js`:
   ```js
   stripePublishableKey: "pk_live_...",        // or pk_test_... for testing
   stripeProLink: "https://buy.stripe.com/...",
   stripePremiumLink: "https://buy.stripe.com/...",
   appUrl: "https://your-deployed-url.com",    // for Stripe to redirect back after payment
   ```

### Set up the success redirect
In each Stripe Payment Link's settings, set the **After payment → "Don't show confirmation page" → Redirect to**:
```
https://your-deployed-url.com/pricing.html?status=success&tier=pro
```
(for the Premium link, use `tier=premium`)

This tells the app to upgrade the user's tier when they return from Stripe. The `StripeCheckout.handleReturn()` function in `stripe.js` handles this automatically.

### Test before going live
- Use `pk_test_...` keys and Stripe's test card `4242 4242 4242 4242` (any future expiry, any CVC)
- Once tested, swap to `pk_live_...` keys and your live payment links

**Done.** Users can now subscribe. You get paid monthly. Stripe handles billing, retries, dunning, and cancellations automatically.

---

## Deploying the SaaS

Once your keys are in `config.js`, deploy the entire `portfoliopro-saas/` folder to any static host:

- **Netlify** (easiest): drag the folder into https://app.netlify.com/drop → instant URL → connect a custom domain
- **Vercel**: `vercel deploy` in the folder
- **Cloudflare Pages**: connect your GitHub repo
- **S3 + CloudFront**: upload the folder

Then set `appUrl` in `config.js` to your final URL (used for Stripe redirects).

---

## How the Monetization Loop Works

1. User lands on your site → sees the dashboard demo
2. Clicks "Add Position" → **auth gate** → must sign up (free)
3. Free user: can track up to **5 holdings** (configurable in `config.js` → `freeTierLimit`)
4. Free user tries Analytics → **paywall** ("This is a Pro feature")
5. Free user hits the 5-holding limit → **upgrade banner**
6. User clicks Upgrade → **Pricing page** → chooses Pro ($12/mo) or Premium ($29/mo)
7. **Stripe Checkout** → payment → redirect back → tier upgraded → features unlocked
8. You get paid monthly, automatically, via Stripe

---

## Customizing

| Want to change... | Edit this |
|-------------------|-----------|
| Prices | `config.js` → `PRICING_TIERS` + Stripe products |
| Free-tier holding limit | `config.js` → `freeTierLimit` |
| App name | `config.js` → `appName` |
| Which features are paywalled | each page's `gate:` param in its `<script>` (e.g., `gate: "pro"`) |
| Theme colors | `styles.css` → `:root` variables |

---

## Troubleshooting

**"Demo Mode" badge won't go away after adding keys:**
- Make sure you redeployed after editing `config.js`
- Check there are no typos/extra quotes in the keys
- Open browser console (F12) for errors

**Supabase signup says "Email not confirmed":**
- By default Supabase sends a confirmation email. To disable for testing: Supabase Dashboard → Authentication → Providers → Email → turn off "Confirm email"
- Or check the user's spam folder

**Finnhub returns errors / fallback to demo:**
- Free tier = 60 calls/min. If you exceed this, it falls back to demo data gracefully
- Verify your API key has no trailing spaces

**Stripe checkout doesn't upgrade the user:**
- Make sure `appUrl` in `config.js` matches your deployed URL exactly
- Verify the Stripe Payment Link redirect URL includes `?status=success&tier=pro` (or premium)

---

You now have a complete, monetizable SaaS. The moment you paste your keys and deploy, you can start accepting real users and real payments. 🚀
