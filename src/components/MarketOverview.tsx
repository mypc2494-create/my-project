import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Activity, ArrowUpRight, ArrowDownRight, Globe, Zap, ShieldCheck } from 'lucide-react';
import axios from 'axios';
import { MarketType, Asset } from '../types';
import { cn, formatCurrency } from '../lib/utils';
import { motion } from 'motion/react';
import NewsFeed from './NewsFeed';

interface MarketOverviewProps {
  marketType: MarketType;
  onSelect: (asset: Asset) => void;
}

export default function MarketOverview({ marketType, onSelect }: MarketOverviewProps) {
  const [overview, setOverview] = useState<{ gainers: any[], losers: any[] } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const response = await axios.get('/api/market-overview', {
          params: { type: marketType }
        });
        setOverview(response.data);
        setLastUpdated(new Date().toLocaleTimeString());
      } catch (error) {
        console.error("Failed to fetch overview", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOverview();
    const interval = setInterval(fetchOverview, 10000);
    return () => clearInterval(interval);
  }, [marketType]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
        {[1, 2].map(i => (
          <div key={i} className="bg-white h-[400px] rounded-3xl border border-slate-200" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-brand-primary/10 flex items-center justify-center border border-brand-primary/20">
              {marketType === 'crypto' ? <Zap className="text-brand-primary" size={20} /> : <Globe className="text-brand-primary" size={20} />}
            </div>
            <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">{marketType} Market</h1>
          </div>
          <p className="text-slate-500 font-medium">SmartTrade AI Global Monitoring System</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-xl border border-slate-200 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-brand-success animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Live Engine Active</span>
            </div>
            {lastUpdated && <p className="text-[10px] text-slate-400 font-mono mt-1">Sync: {lastUpdated}</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Trending Ticker */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="flex items-center gap-4 animate-marquee whitespace-nowrap">
              <span className="text-[10px] font-black text-brand-primary uppercase tracking-widest bg-brand-primary/10 px-2 py-1 rounded">Trending Now</span>
              {['BTC', 'ETH', 'SOL', 'NVDA', 'AAPL', 'TSLA', 'XRP', 'DOGE'].map(t => (
                <div key={t} className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{t}</span>
                  <span className="text-[10px] font-bold text-brand-success">+{(Math.random() * 5).toFixed(2)}%</span>
                  <div className="w-1 h-1 rounded-full bg-slate-300 mx-2" />
                </div>
              ))}
            </div>
          </div>

          {/* Main Market Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MarketSection 
              title="Top Gainers" 
              data={overview?.gainers || []} 
              onSelect={onSelect}
              marketType={marketType}
              type="gainers"
            />
            <MarketSection 
              title="Top Losers" 
              data={overview?.losers || []} 
              onSelect={onSelect}
              marketType={marketType}
              type="losers"
            />
          </div>

          {/* Professional Stats Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatBox title="24h Volume" value="$84.2B" subValue="+12.4%" positive />
            <StatBox title="Market Cap" value="$2.8T" subValue="+0.5%" positive />
            <StatBox title="AI Sentiment" value="Bullish" subValue="82% Confidence" positive />
            <StatBox title="Risk Index" value="Low" subValue="Stable" positive />
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FeatureCard 
              icon={<ShieldCheck className="text-brand-primary" size={20} />} 
              title="Secure Analysis" 
              desc="End-to-end encrypted market data processing."
            />
            <FeatureCard 
              icon={<Zap className="text-brand-primary" size={20} />} 
              title="Instant Alerts" 
              desc="Real-time notifications on price breakouts."
            />
            <FeatureCard 
              icon={<Activity className="text-brand-primary" size={20} />} 
              title="AI Predictions" 
              desc="Advanced neural networks forecasting trends."
            />
          </div>
        </div>

        <div className="lg:col-span-4">
          <NewsFeed marketType={marketType} />
        </div>
      </div>
    </div>
  );
}

function MarketSection({ title, data, onSelect, marketType, type }: any) {
  return (
    <div className="bg-white rounded-[2rem] overflow-hidden border border-slate-200 flex flex-col shadow-sm">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <h2 className="font-black text-sm uppercase tracking-widest text-slate-500">{title}</h2>
        <div className={cn(
          "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-tighter",
          type === 'gainers' ? "bg-brand-success/10 text-brand-success" : "bg-brand-danger/10 text-brand-danger"
        )}>
          {type === 'gainers' ? 'Bullish' : 'Bearish'}
        </div>
      </div>
      <div className="flex-1 divide-y divide-slate-50">
        {data.map((item: any, idx: number) => (
          <button
            key={idx}
            onClick={() => onSelect({ symbol: item.symbol, name: item.name, type: marketType, id: item.id })}
            className="w-full flex items-center gap-4 p-5 hover:bg-slate-50 transition-all group relative overflow-hidden text-left"
          >
            <div className="absolute inset-y-0 left-0 w-1 bg-transparent group-hover:bg-brand-primary transition-all" />
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 group-hover:border-brand-primary/30 transition-all">
              {item.image ? (
                <img src={item.image} alt={item.name} className="w-8 h-8 object-contain" referrerPolicy="no-referrer" />
              ) : (
                <span className="font-bold text-sm text-brand-primary">{item.symbol.slice(0, 2)}</span>
              )}
            </div>
            <div className="flex-1">
              <p className="font-black text-lg group-hover:text-brand-primary transition-colors text-slate-900">{item.symbol}</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest truncate max-w-[120px]">{item.name}</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-sm font-mono text-slate-900">{formatCurrency(item.price)}</p>
              <div className={cn(
                "flex items-center justify-end gap-1 text-xs font-black font-mono",
                item.change.startsWith('+') ? "text-brand-success" : "text-brand-danger"
              )}>
                {item.change}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function StatBox({ title, value, subValue, positive }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-brand-primary/30 transition-all group shadow-sm">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{title}</p>
      <div className="flex items-end justify-between">
        <h3 className="text-xl font-black tracking-tight group-hover:text-brand-primary transition-colors text-slate-900">{value}</h3>
        <span className={cn(
          "text-[10px] font-bold px-1.5 py-0.5 rounded",
          positive ? "bg-brand-success/10 text-brand-success" : "bg-brand-danger/10 text-brand-danger"
        )}>
          {subValue}
        </span>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: any) {
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-100 hover:border-brand-primary/10 transition-all shadow-sm">
      <div className="mb-3">{icon}</div>
      <h4 className="font-bold text-sm mb-1 text-slate-900">{title}</h4>
      <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
    </div>
  );
}
