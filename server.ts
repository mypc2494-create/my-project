import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import yahooFinance from 'yahoo-finance2';
import axios from 'axios';

const getYf = () => {
  if ((yahooFinance as any).quote) return yahooFinance;
  if ((yahooFinance as any).default && (yahooFinance as any).default.quote) return (yahooFinance as any).default;
  try {
    return new (yahooFinance as any)();
  } catch (e) {
    return yahooFinance;
  }
};
const yf = getYf();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Simple in-memory cache
const cache: Record<string, { data: any, timestamp: number }> = {};
const CACHE_DURATION = 60 * 1000; // 1 minute default
const OVERVIEW_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes for overview

function getCachedData(key: string, duration = CACHE_DURATION) {
  const cached = cache[key];
  if (cached && Date.now() - cached.timestamp < duration) {
    return cached.data;
  }
  return null;
}

function getStaleData(key: string) {
  return cache[key]?.data || null;
}

function setCachedData(key: string, data: any) {
  cache[key] = { data, timestamp: Date.now() };
}

function getFallbackOverview(type: string) {
  if (type === 'crypto') {
    return {
      gainers: [
        { symbol: "BTC", name: "Bitcoin", price: "98,450.20", change: "+2.45%", image: "https://assets.coingecko.com/coins/images/1/small/bitcoin.png", id: "bitcoin" },
        { symbol: "ETH", name: "Ethereum", price: "3,240.15", change: "+1.82%", image: "https://assets.coingecko.com/coins/images/279/small/ethereum.png", id: "ethereum" },
        { symbol: "SOL", name: "Solana", price: "185.40", change: "+5.12%", image: "https://assets.coingecko.com/coins/images/4128/small/solana.png", id: "solana" },
        { symbol: "BNB", name: "BNB", price: "612.30", change: "+0.95%", image: "https://assets.coingecko.com/coins/images/825/small/bnb.png", id: "binancecoin" },
        { symbol: "XRP", name: "XRP", price: "1.12", change: "+3.20%", image: "https://assets.coingecko.com/coins/images/44/small/xrp.png", id: "ripple" }
      ],
      losers: [
        { symbol: "DOGE", name: "Dogecoin", price: "0.38", change: "-4.20%", image: "https://assets.coingecko.com/coins/images/5/small/dogecoin.png", id: "dogecoin" },
        { symbol: "ADA", name: "Cardano", price: "0.75", change: "-2.15%", image: "https://assets.coingecko.com/coins/images/975/small/cardano.png", id: "cardano" },
        { symbol: "DOT", name: "Polkadot", price: "8.40", change: "-1.80%", image: "https://assets.coingecko.com/coins/images/12171/small/polkadot.png", id: "polkadot" },
        { symbol: "LINK", name: "Chainlink", price: "18.20", change: "-0.90%", image: "https://assets.coingecko.com/coins/images/877/small/chainlink.png", id: "chainlink" },
        { symbol: "AVAX", name: "Avalanche", price: "42.15", change: "-3.45%", image: "https://assets.coingecko.com/coins/images/12559/small/avalanche.png", id: "avalanche" }
      ]
    };
  }
  return {
    gainers: [
      { symbol: "NVDA", name: "NVIDIA Corp", price: "145.20", change: "+3.45%" },
      { symbol: "AAPL", name: "Apple Inc", price: "228.15", change: "+1.20%" },
      { symbol: "TSLA", name: "Tesla Inc", price: "342.50", change: "+4.15%" },
      { symbol: "MSFT", name: "Microsoft", price: "415.80", change: "+0.85%" },
      { symbol: "AMZN", name: "Amazon.com", price: "198.40", change: "+2.10%" }
    ],
    losers: [
      { symbol: "GOOGL", name: "Alphabet Inc", price: "172.30", change: "-1.45%" },
      { symbol: "META", name: "Meta Platforms", price: "585.20", change: "-0.90%" },
      { symbol: "V", name: "Visa Inc", price: "312.40", change: "-0.55%" },
      { symbol: "JNJ", name: "Johnson & Johnson", price: "158.10", change: "-1.10%" },
      { symbol: "BRK-B", name: "Berkshire Hathaway", price: "465.20", change: "-0.35%" }
    ]
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/market-status", (req, res) => {
    const now = new Date();
    
    // International (NYSE - UTC-4/5)
    // Simplified: Mon-Fri, 14:30 - 21:00 UTC
    const utcDay = now.getUTCDay();
    const utcHour = now.getUTCHours();
    const utcMin = now.getUTCMinutes();
    const utcTotalMin = utcHour * 60 + utcMin;
    const isIntlOpen = utcDay >= 1 && utcDay <= 5 && utcTotalMin >= 14 * 60 + 30 && utcTotalMin <= 21 * 60;

    res.json({
      international: isIntlOpen ? 'Open' : 'Closed',
      crypto: 'Open'
    });
  });

  app.get("/api/news", async (req, res) => {
    const { type } = req.query;
    
    const mockNews = {
      international: [
        { id: 1, title: "Fed signals potential rate cuts in late 2026", source: "Bloomberg", time: "1h ago", sentiment: "positive" },
        { id: 2, title: "Tech giants report record earnings amid AI boom", source: "Reuters", time: "3h ago", sentiment: "positive" },
        { id: 3, title: "Oil prices stabilize as global demand softens", source: "CNBC", time: "6h ago", sentiment: "neutral" }
      ],
      crypto: [
        { id: 1, title: "Bitcoin breaks $100k resistance level", source: "CoinDesk", time: "30m ago", sentiment: "positive", impact: "+2.4%" },
        { id: 2, title: "Ethereum ETF inflows reach new highs", source: "CoinTelegraph", time: "4h ago", sentiment: "positive", impact: "+1.8%" },
        { id: 3, title: "Regulatory scrutiny increases for stablecoin issuers", source: "The Block", time: "8h ago", sentiment: "negative", impact: "-3.2%" },
        { id: 4, title: "Major exchange announces support for new DeFi protocols", source: "Decrypt", time: "12h ago", sentiment: "positive", impact: "+5.1%" }
      ]
    };

    res.json(mockNews[type as keyof typeof mockNews] || []);
  });

  app.get("/api/search", async (req, res) => {
    const { q, type } = req.query;
    const query = (q as string || "").toUpperCase();

    try {
      if (type === 'international') {
        const results = await yf.search(query);
        return res.json(results.quotes.map((q: any) => ({
          symbol: q.symbol,
          name: (q as any).shortname || (q as any).longname || q.symbol,
          type: q.quoteType
        })));
      }

      if (type === 'crypto') {
        const cacheKey = `search_crypto_${query}`;
        const cached = getCachedData(cacheKey);
        if (cached) return res.json(cached);

        const response = await axios.get(`https://api.coingecko.com/api/v3/search?query=${query}`);
        const data = response.data.coins.slice(0, 10).map((c: any) => ({
          symbol: c.symbol,
          name: c.name,
          id: c.id,
          thumb: c.thumb
        }));
        setCachedData(cacheKey, data);
        return res.json(data);
      }

      res.json([]);
    } catch (error: any) {
      console.error("Search error:", error.message);
      
      // Try to return stale data on error
      const cacheKey = `search_crypto_${query}`;
      const stale = getStaleData(cacheKey);
      if (stale) return res.json(stale);

      if (error.response?.status === 429) {
        return res.status(429).json({ error: "Too many requests. Please wait a moment." });
      }
      res.status(500).json({ error: "Failed to search" });
    }
  });

  app.get("/api/data", async (req, res) => {
    const { symbol, type, id } = req.query;
    const cacheKey = `data_${type}_${symbol || id}`;
    const cached = getCachedData(cacheKey);
    if (cached) return res.json(cached);

    try {
      if (type === 'international') {
        const quote = await yf.quote(symbol as string);
        const historyData = await yf.historical(symbol as string, {
          period1: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          period2: new Date(),
          interval: '1d'
        });
        const data = {
          symbol: quote.symbol,
          name: quote.shortName || quote.longName,
          price: quote.regularMarketPrice,
          change: quote.regularMarketChange,
          changePercent: quote.regularMarketChangePercent,
          volume: quote.regularMarketVolume,
          history: historyData.map(h => ({
            date: h.date.toISOString().split('T')[0],
            price: h.close
          }))
        };
        setCachedData(cacheKey, data);
        return res.json(data);
      }

      if (type === 'crypto') {
        const coinId = id as string;
        const response = await axios.get(`https://api.coingecko.com/api/v3/coins/${coinId}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=true`);
        const marketData = response.data.market_data;
        
        const historyResponse = await axios.get(`https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=30&interval=daily`);
        
        const data = {
          symbol: response.data.symbol.toUpperCase(),
          name: response.data.name,
          price: marketData.current_price.usd,
          change: marketData.price_change_24h,
          changePercent: marketData.price_change_percentage_24h,
          volume: marketData.total_volume.usd,
          image: response.data.image.small,
          history: historyResponse.data.prices.map((p: any) => ({
            date: new Date(p[0]).toISOString().split('T')[0],
            price: p[1]
          }))
        };
        setCachedData(cacheKey, data);
        return res.json(data);
      }

      res.status(400).json({ error: "Invalid type" });
    } catch (error: any) {
      console.error("Data fetch error:", error.message);

      // Return stale data if available
      const stale = getStaleData(cacheKey);
      if (stale) return res.json(stale);

      if (error.response?.status === 429) {
        return res.status(429).json({ error: "Rate limit exceeded. Try again later." });
      }
      res.status(500).json({ error: "Failed to fetch data" });
    }
  });

  app.get("/api/market-overview", async (req, res) => {
    const { type } = req.query;
    const cacheKey = `overview_${type}`;
    const cached = getCachedData(cacheKey, OVERVIEW_CACHE_DURATION);
    if (cached) return res.json(cached);

    try {
      if (type === 'crypto') {
        const response = await axios.get('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=false');
        const sorted = response.data.sort((a: any, b: any) => b.price_change_percentage_24h - a.price_change_percentage_24h);
        const gainers = sorted.slice(0, 5).map((c: any) => ({
          symbol: c.symbol.toUpperCase(),
          name: c.name,
          price: c.current_price.toLocaleString(),
          change: `+${c.price_change_percentage_24h.toFixed(2)}%`,
          image: c.image,
          id: c.id
        }));
        const losers = sorted.slice(-5).reverse().map((c: any) => ({
          symbol: c.symbol.toUpperCase(),
          name: c.name,
          price: c.current_price.toLocaleString(),
          change: `${c.price_change_percentage_24h.toFixed(2)}%`,
          image: c.image,
          id: c.id
        }));
        const data = { gainers, losers };
        setCachedData(cacheKey, data);
        return res.json(data);
      }

      if (type === 'international') {
        const symbols = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'NVDA', 'META', 'BRK-B', 'V', 'JNJ'];
        const quotes = await yf.quote(symbols);
        const sorted = quotes.sort((a: any, b: any) => b.regularMarketChangePercent - a.regularMarketChangePercent);
        
        const gainers = sorted.slice(0, 5).map((q: any) => ({
          symbol: q.symbol,
          name: q.shortName,
          price: q.regularMarketPrice.toFixed(2),
          change: `${q.regularMarketChangePercent >= 0 ? '+' : ''}${q.regularMarketChangePercent.toFixed(2)}%`
        }));
        const losers = sorted.slice(-5).reverse().map((q: any) => ({
          symbol: q.symbol,
          name: q.shortName,
          price: q.regularMarketPrice.toFixed(2),
          change: `${q.regularMarketChangePercent.toFixed(2)}%`
        }));
        const data = { gainers, losers };
        setCachedData(cacheKey, data);
        return res.json(data);
      }

      res.json({ gainers: [], losers: [] });
    } catch (error: any) {
      console.error("Overview error:", error.message);

      // Return stale data if available
      const stale = getStaleData(cacheKey);
      if (stale) return res.json(stale);

      // If no stale data, return fallback mock data to prevent 500
      console.log(`Returning fallback data for ${type} overview`);
      return res.json(getFallbackOverview(type as string));
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
