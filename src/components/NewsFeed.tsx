import { useState, useEffect } from 'react';
import { Newspaper, TrendingUp, TrendingDown, Minus, ExternalLink } from 'lucide-react';
import axios from 'axios';
import { MarketType } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface NewsFeedProps {
  marketType: MarketType;
}

export default function NewsFeed({ marketType }: NewsFeedProps) {
  const [news, setNews] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(`/api/news`, { params: { type: marketType } });
        setNews(response.data);
      } catch (error) {
        console.error("Failed to fetch news", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchNews();
  }, [marketType]);

  return (
    <div className="bg-white rounded-[2.5rem] overflow-hidden flex flex-col h-full border border-slate-200 shadow-sm">
      <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-primary/10 rounded-lg">
            <Newspaper className="text-brand-primary" size={20} />
          </div>
          <h3 className="font-bold text-lg tracking-tight text-slate-900">Market News</h3>
        </div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live Updates</span>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse flex flex-col gap-2">
              <div className="h-4 bg-slate-100 rounded w-3/4" />
              <div className="h-3 bg-slate-100 rounded w-1/2" />
            </div>
          ))
        ) : news.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <p className="text-sm">No recent news found for this market.</p>
          </div>
        ) : (
          news.map((item, idx) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-all group cursor-pointer"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {item.impact && (
                      <span className={cn(
                        "text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter",
                        item.sentiment === 'positive' ? "bg-brand-success text-white shadow-sm" : "bg-brand-danger text-white shadow-sm"
                      )}>
                        Impact {item.impact}
                      </span>
                    )}
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.source}</span>
                  </div>
                  <h4 className="text-sm font-bold leading-snug group-hover:text-brand-primary transition-colors text-slate-900">
                    {item.title}
                  </h4>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-[10px] text-slate-400">{item.time}</span>
                  </div>
                </div>
                <div className={cn(
                  "p-2 rounded-lg shrink-0",
                  item.sentiment === 'positive' ? "bg-brand-success/10 text-brand-success" :
                  item.sentiment === 'negative' ? "bg-brand-danger/10 text-brand-danger" :
                  "bg-slate-100 text-slate-400"
                )}>
                  {item.sentiment === 'positive' ? <TrendingUp size={14} /> :
                   item.sentiment === 'negative' ? <TrendingDown size={14} /> :
                   <Minus size={14} />}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
      
      <div className="p-4 bg-slate-50 border-t border-slate-100">
        <button className="w-full py-2 flex items-center justify-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-brand-primary transition-colors">
          View All News
          <ExternalLink size={12} />
        </button>
      </div>
    </div>
  );
}
