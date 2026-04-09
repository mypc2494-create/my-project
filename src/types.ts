export type MarketType = 'international' | 'crypto';

export interface Asset {
  symbol: string;
  name: string;
  type: MarketType;
  id?: string; // For crypto (CoinGecko ID)
  thumb?: string;
}

export interface MarketData {
  symbol: string;
  name?: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  image?: string;
  history: { date: string; price: number }[];
}

export interface Prediction {
  trend: 'Up' | 'Down' | 'Sideways';
  signal: 'Buy' | 'Sell' | 'Hold';
  confidence: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  scenarios: {
    type: 'BUY' | 'HOLD' | 'SELL';
    probability: number;
    reason: string;
  }[];
  explanation: {
    beginner: string;
    advanced: string;
  };
  breakdown: {
    trend: number;
    rsi: number;
    volume: number;
  };
}

export interface PortfolioItem extends Asset {
  quantity: number;
  avgPrice: number;
  type: MarketType;
}
