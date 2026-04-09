import { useState, useEffect } from 'react';
import { Star, Trash2, TrendingUp, TrendingDown, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Asset } from '../types';
import { cn, formatCurrency } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface WatchlistProps {
  onSelect: (asset: Asset) => void;
}

export default function Watchlist({ onSelect }: WatchlistProps) {
  const [watchlist, setWatchlist] = useState<Asset[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('smarttrade_watchlist');
    if (saved) setWatchlist(JSON.parse(saved));
  }, []);

  const removeFromWatchlist = (symbol: string) => {
    const updated = watchlist.filter(a => a.symbol !== symbol);
    setWatchlist(updated);
    localStorage.setItem('smarttrade_watchlist', JSON.stringify(updated));
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Watchlist</h1>
          <p className="text-slate-500 mt-1">Quick access to your favorite assets and their real-time performance.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-brand-primary/10 rounded-xl border border-brand-primary/20">
          <Star size={16} className="text-brand-primary fill-brand-primary" />
          <span className="text-xs font-bold text-brand-primary uppercase tracking-widest">{watchlist.length} SAVED</span>
        </div>
      </div>

      {watchlist.length === 0 ? (
        <div className="bg-white p-20 rounded-[2.5rem] border border-dashed border-slate-200 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mb-6">
            <Star className="text-slate-300" size={40} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Your Watchlist is Empty</h2>
          <p className="text-slate-500 mt-2 max-w-md">
            Search for assets and click the star icon to add them here for quick monitoring.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {watchlist.map((asset, idx) => (
              <motion.div
                key={asset.symbol}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white p-6 rounded-3xl group relative border border-slate-200 shadow-sm hover:border-brand-primary/30 transition-all"
              >
                <button 
                  onClick={() => onSelect(asset)}
                  className="w-full text-left"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center font-bold text-lg text-brand-primary group-hover:bg-brand-primary/10 transition-colors">
                      {asset.symbol.slice(0, 2)}
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Price</p>
                      <p className="text-lg font-bold text-slate-900">{formatCurrency(452.10)}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-slate-900">{asset.symbol}</h3>
                    <p className="text-sm text-slate-500 truncate">{asset.name}</p>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-1 text-brand-success font-bold text-sm">
                      <ArrowUpRight size={16} />
                      +2.4%
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
                      <Activity size={14} />
                      Vol: 1.2M
                    </div>
                  </div>
                </button>

                <button 
                  onClick={() => removeFromWatchlist(asset.symbol)}
                  className="absolute top-4 right-4 p-2 text-slate-400 hover:text-brand-danger hover:bg-brand-danger/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
