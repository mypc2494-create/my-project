import { useState, useEffect } from 'react';
import React from 'react';
import { 
  Plus, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  PieChart as PieChartIcon,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  CheckCircle2,
  Info,
  X
} from 'lucide-react';
import { PortfolioItem, MarketType } from '../types';
import { cn, formatCurrency } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function PortfolioTracker() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newItem, setNewItem] = useState({ symbol: '', quantity: 0, avgPrice: 0, type: 'crypto' as MarketType });

  useEffect(() => {
    const saved = localStorage.getItem('smarttrade_portfolio');
    if (saved) setPortfolio(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('smarttrade_portfolio', JSON.stringify(portfolio));
  }, [portfolio]);

  const addItem = () => {
    if (!newItem.symbol || newItem.quantity <= 0) return;
    const item: PortfolioItem = {
      ...newItem,
      name: newItem.symbol, // Simplified
      symbol: newItem.symbol.toUpperCase()
    };
    setPortfolio([...portfolio, item]);
    setNewItem({ symbol: '', quantity: 0, avgPrice: 0, type: 'crypto' });
    setIsAdding(false);
  };

  const removeItem = (idx: number) => {
    setPortfolio(portfolio.filter((_, i) => i !== idx));
  };

  const totalValue = portfolio.reduce((acc, item) => acc + (item.quantity * item.avgPrice), 0);
  const totalProfit = totalValue * 0.05; // Mock profit for demo

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">My Portfolio</h1>
          <p className="text-slate-500 mt-1">Track your holdings across International and Crypto markets.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="px-6 py-3 bg-brand-primary text-white font-bold rounded-2xl shadow-lg hover:scale-105 transition-all flex items-center gap-2"
        >
          <Plus size={20} />
          ADD ASSET
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[2rem] relative overflow-hidden group border border-slate-200 shadow-sm">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Wallet size={80} className="text-slate-900" />
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Value</p>
          <h3 className="text-4xl font-black mt-2 tracking-tighter text-slate-900">${totalValue.toLocaleString()}</h3>
          <div className="mt-4 flex items-center gap-2 text-brand-success font-bold text-sm">
            <ArrowUpRight size={16} />
            +12.5% this month
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2rem] relative overflow-hidden group border border-slate-200 shadow-sm">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingUp size={80} className="text-slate-900" />
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Profit/Loss</p>
          <h3 className="text-4xl font-black mt-2 tracking-tighter text-brand-success">+${totalProfit.toLocaleString()}</h3>
          <div className="mt-4 flex items-center gap-2 text-brand-success font-bold text-sm">
            <CheckCircle2 size={16} />
            Outperforming market
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2rem] relative overflow-hidden group border border-slate-200 shadow-sm">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <PieChartIcon size={80} className="text-slate-900" />
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Diversification</p>
          <h3 className="text-4xl font-black mt-2 tracking-tighter text-slate-900">{portfolio.length} Assets</h3>
          <div className="mt-4 flex items-center gap-2 text-slate-400 font-bold text-sm">
            <Info size={16} />
            2 Market Categories
          </div>
        </div>
      </div>

      {/* Portfolio List */}
      <div className="bg-white rounded-[2.5rem] overflow-hidden border border-slate-200 shadow-sm">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="font-bold text-lg text-slate-900">Your Holdings</h3>
          <div className="flex gap-2">
            {['international', 'crypto'].map(t => (
              <span key={t} className="px-2 py-1 rounded bg-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                <th className="px-8 py-4">Asset</th>
                <th className="px-8 py-4">Market</th>
                <th className="px-8 py-4">Quantity</th>
                <th className="px-8 py-4">Avg. Price</th>
                <th className="px-8 py-4">Total Value</th>
                <th className="px-8 py-4">P/L</th>
                <th className="px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {portfolio.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-8 py-20 text-center text-slate-400">
                    <div className="flex flex-col items-center">
                      <Plus className="mb-4 opacity-20" size={48} />
                      <p>Your portfolio is empty. Add your first asset to start tracking.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                portfolio.map((item, idx) => (
                  <tr key={idx} className="group hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-sm text-brand-primary">
                          {item.symbol.slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-slate-900">{item.symbol}</p>
                          <p className="text-xs text-slate-500">{item.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs font-bold text-slate-400 uppercase">{item.type}</span>
                    </td>
                    <td className="px-8 py-6 font-mono text-sm text-slate-900">{item.quantity}</td>
                    <td className="px-8 py-6 font-mono text-sm text-slate-900">{formatCurrency(item.avgPrice)}</td>
                    <td className="px-8 py-6 font-mono text-sm font-bold text-slate-900">{formatCurrency(item.quantity * item.avgPrice)}</td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-1 text-brand-success font-bold text-sm">
                        <ArrowUpRight size={14} />
                        +5.2%
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button 
                        onClick={() => removeItem(idx)}
                        className="p-2 text-slate-400 hover:text-brand-danger hover:bg-brand-danger/10 rounded-lg transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-slate-900/60" 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] p-8 relative z-10 border border-slate-200 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold tracking-tight text-slate-900">Add New Asset</h3>
                <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                  <X size={20} className="text-slate-400" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Market Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['international', 'crypto'].map(t => (
                      <button
                        key={t}
                        onClick={() => setNewItem({...newItem, type: t as MarketType})}
                        className={cn(
                          "py-2 rounded-xl text-xs font-bold border transition-all",
                          newItem.type === t ? "bg-brand-primary text-white border-brand-primary shadow-sm shadow-brand-primary/20" : "bg-slate-50 text-slate-400 border-slate-200"
                        )}
                      >
                        {t.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Symbol</label>
                  <input 
                    type="text" 
                    value={newItem.symbol}
                    onChange={e => setNewItem({...newItem, symbol: e.target.value})}
                    placeholder="e.g. AAPL, BTC"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm focus:outline-none focus:border-brand-primary/50 text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Quantity</label>
                    <input 
                      type="number" 
                      value={newItem.quantity || ''}
                      onChange={e => setNewItem({...newItem, quantity: Number(e.target.value)})}
                      placeholder="0.00"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm focus:outline-none focus:border-brand-primary/50 text-slate-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Avg. Price</label>
                    <input 
                      type="number" 
                      value={newItem.avgPrice || ''}
                      onChange={e => setNewItem({...newItem, avgPrice: Number(e.target.value)})}
                      placeholder="0.00"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm focus:outline-none focus:border-brand-primary/50 text-slate-900"
                    />
                  </div>
                </div>

                <button 
                  onClick={addItem}
                  className="w-full py-4 bg-brand-primary text-white font-bold rounded-2xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all mt-4"
                >
                  ADD TO PORTFOLIO
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
