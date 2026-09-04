/* ============================================================
   PortfolioPro SaaS — Market Data Service
   ============================================================
   - LIVE: fetches real-time quotes from Finnhub
   - DEMO: returns cached sample prices with small random walk

   Public API:
     MarketData.getQuote(ticker)        → { price, change, changePct }
     MarketData.getQuotes(tickers[])    → { TICKER: {price,change,...} }
     MarketData.getHistory(ticker, range) → [{t, price}, ...]
   ============================================================ */

const MarketData = (function () {
  // ── Demo price cache (sample portfolio tickers) ─────────
  const DEMO_PRICES = {
    AAPL: 229.31, MSFT: 417.92, NVDA: 138.25, GOOGL: 167.50, AMZN: 186.40,
    META: 563.80, TSLA: 248.50, JPM: 215.30, V: 276.50, JNJ: 161.20,
    WMT: 82.15, XOM: 118.60, UNH: 588.90, HD: 395.40, PG: 168.30,
    BTC: 67250.00, ETH: 3280.50, SPY: 565.20, VOO: 515.80, QQQ: 485.60,
    AGG: 97.80, SCHD: 78.40,
  };

  // Finnhub uses different symbols for crypto (BINANCE:BTCUSDT etc.)
  const CRYPTO_MAP = {
    BTC: "BINANCE:BTCUSDT",
    ETH: "BINANCE:ETHUSDT",
    SOL: "BINANCE:SOLUSDT",
    DOGE: "BINANCE:DOGEUSDT",
    ADA: "BINANCE:ADAUSDT",
    XRP: "BINANCE:XRPUSDT",
  };
  const CRYPTO_TICKERS = new Set(Object.keys(CRYPTO_MAP));

  // small random walk for demo "live-ish" feel
  function demoQuote(ticker) {
    const base = DEMO_PRICES[ticker] || 100;
    const drift = (Math.random() - 0.48) * base * 0.015;
    const price = +(base + drift).toFixed(2);
    const change = +(drift).toFixed(2);
    const changePct = +((change / base) * 100).toFixed(2);
    return { price, change, changePct, source: "demo" };
  }

  async function liveQuote(ticker) {
    // Map crypto tickers to Finnhub's exchange:pair format
    const symbol = CRYPTO_TICKERS.has(ticker) ? CRYPTO_MAP[ticker] : ticker;
    const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${SAAS_CONFIG.finnhubApiKey}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Finnhub request failed");
    const d = await res.json();
    if (!d || d.c === 0) return { price: DEMO_PRICES[ticker] || 0, change: 0, changePct: 0, source: "fallback" };
    return {
      price: d.c,
      change: +(d.c - d.pc).toFixed(2),
      changePct: +(((d.c - d.pc) / d.pc) * 100).toFixed(2),
      source: "live",
    };
  }

  async function demoHistory(ticker, range) {
    const base = DEMO_PRICES[ticker] || 100;
    const points = range === "1M" ? 22 : range === "3M" ? 65 : range === "1Y" ? 52 : 120;
    const vol = range === "1M" ? 0.02 : range === "3M" ? 0.03 : 0.04;
    const out = [];
    let p = base * (0.7 + Math.random() * 0.2);
    for (let i = points; i > 0; i--) {
      p = p * (1 + (Math.random() - 0.48) * vol);
      out.push({ t: i, price: +p.toFixed(2) });
    }
    // end near current price
    out[out.length - 1].price = base;
    return out;
  }

  return {
    async getQuote(ticker) {
      if (!HAS_LIVE_DATA) return demoQuote(ticker);
      try { return await liveQuote(ticker); }
      catch (e) { return demoQuote(ticker); }
    },

    async getQuotes(tickers) {
      const out = {};
      await Promise.all(tickers.map(async (t) => { out[t] = await this.getQuote(t); }));
      return out;
    },

    async getHistory(ticker, range = "1Y") {
      if (!HAS_LIVE_DATA) return demoHistory(ticker, range);
      // Finnhub free candle endpoint (daily, past year max)
      try {
        const symbol = CRYPTO_TICKERS.has(ticker) ? CRYPTO_MAP[ticker] : ticker;
        const endpoint = CRYPTO_TICKERS.has(ticker) ? "crypto/candle" : "stock/candle";
        const to = Math.floor(Date.now() / 1000);
        const from = to - (range === "1M" ? 2592000 : range === "3M" ? 7776000 : 31536000);
        const res = await fetch(
          `https://finnhub.io/api/v1/${endpoint}?symbol=${encodeURIComponent(symbol)}&resolution=D&from=${from}&to=${to}&token=${SAAS_CONFIG.finnhubApiKey}`
        );
        const d = await res.json();
        if (d.s === "ok" && d.c) return d.c.map((price, i) => ({ t: i, price }));
        return demoHistory(ticker, range);
      } catch (e) { return demoHistory(ticker, range); }
    },

    isLive() { return HAS_LIVE_DATA; },
  };
})();

if (typeof window !== "undefined") window.MarketData = MarketData;
