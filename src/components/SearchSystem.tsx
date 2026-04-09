import { useState, useEffect, useRef } from 'react';
import React from 'react';
import { Search, Loader2, X, Command, TrendingUp, Zap, Globe, Activity } from 'lucide-react';
import axios from 'axios';
import { MarketType, Asset } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface SearchSystemProps {
  marketType: MarketType;
  onSelect: (asset: Asset) => void;
}

export default function SearchSystem({ marketType, onSelect }: SearchSystemProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const search = async () => {
      if (query.length < 1) {
        setResults([]);
        return;
      }
      setIsLoading(true);
      try {
        const response = await axios.get(`/api/search`, {
          params: { q: query, type: marketType }
        });
        setResults(response.data);
      } catch (error) {
        console.error("Search failed", error);
      } finally {
        setIsLoading(false);
      }
    };

    const timeoutId = setTimeout(search, 300);
    return () => clearTimeout(timeoutId);
  }, [query, marketType]);

  return (
    <div className="relative flex-1 max-w-md" ref={dropdownRef}>
      {/* Unique Search Trigger */}
      <button 
        onClick={() => setIsOpen(true)}
        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-2xl px-4 flex items-center justify-between group hover:bg-slate-100 hover:border-brand-primary/30 transition-all cursor-text"
      >
        <div className="flex items-center gap-3">
          <Search size={18} className="text-slate-400 group-hover:text-brand-primary transition-colors" />
          <span className="text-sm text-slate-500 font-medium">Search {marketType} assets...</span>
        </div>
        <div className="flex items-center gap-1 px-2 py-1 bg-white rounded-lg border border-slate-200 group-hover:border-brand-primary/20 transition-all shadow-sm">
          <Command size={10} className="text-slate-400" />
          <span className="text-[10px] font-bold text-slate-400">K</span>
        </div>
      </button>

      {/* Command Palette Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/60 z-[100]"
              onClick={() => setIsOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              className="fixed top-[15%] left-1/2 -translate-x-1/2 w-full max-w-2xl bg-white rounded-[2.5rem] border border-slate-200 shadow-[0_20px_50px_rgba(0,0,0,0.2)] z-[101] overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center gap-4">
                <Search className="text-brand-primary" size={24} />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${marketType.toUpperCase()} market...`}
                  className="flex-1 bg-transparent border-none text-xl font-bold focus:outline-none placeholder:text-slate-300 text-slate-900"
                />
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-slate-50 rounded-xl text-slate-400"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="max-h-[450px] overflow-y-auto custom-scrollbar p-4">
                {isLoading ? (
                  <div className="p-12 flex flex-col items-center justify-center gap-4">
                    <Loader2 className="animate-spin text-brand-primary" size={32} />
                    <p className="text-sm text-slate-400 font-medium">Scanning global markets...</p>
                  </div>
                ) : query.length === 0 ? (
                  <div className="p-8 space-y-6">
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Quick Filters</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <QuickFilter icon={<Zap size={14} />} label="Top Gainers" />
                        <QuickFilter icon={<TrendingUp size={14} />} label="High Volume" />
                        <QuickFilter icon={<Globe size={14} />} label="Global Stocks" />
                        <QuickFilter icon={<Activity size={14} />} label="Trending AI" />
                      </div>
                    </div>
                  </div>
                ) : results.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-slate-400">No assets found for "{query}"</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {results.map((asset, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          onSelect({ ...asset, type: marketType });
                          setQuery('');
                          setIsOpen(false);
                        }}
                        className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-all group text-left"
                      >
                        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 group-hover:border-brand-primary/30 transition-all">
                          {asset.thumb ? (
                            <img src={asset.thumb} alt={asset.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="font-bold text-sm text-brand-primary">{asset.symbol.slice(0, 2)}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-lg group-hover:text-brand-primary transition-colors text-slate-900">{asset.symbol}</p>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 uppercase tracking-wider">{marketType}</span>
                          </div>
                          <p className="text-xs text-slate-400 truncate uppercase tracking-widest">{asset.name}</p>
                        </div>
                        <ChevronRight size={18} className="text-slate-300 group-hover:text-brand-primary group-hover:translate-x-1 transition-all" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <kbd className="px-1.5 py-0.5 rounded bg-white text-[10px] font-bold text-slate-400 border border-slate-200 shadow-sm">ESC</kbd>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Close</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <kbd className="px-1.5 py-0.5 rounded bg-white text-[10px] font-bold text-slate-400 border border-slate-200 shadow-sm">↵</kbd>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Select</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Powered by SmartTrade AI</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function QuickFilter({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-brand-primary/20 transition-all text-left group">
      <div className="p-2 bg-white rounded-lg text-slate-400 group-hover:text-brand-primary transition-colors shadow-sm">
        {icon}
      </div>
      <span className="text-sm font-bold text-slate-600 group-hover:text-slate-900 transition-colors">{label}</span>
    </button>
  );
}

function ChevronRight(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
