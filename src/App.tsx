import { useState, useEffect } from 'react';
import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  PieChart, 
  Activity, 
  Bell, 
  Star, 
  History, 
  Image as ImageIcon,
  LayoutDashboard,
  Wallet,
  Settings,
  Menu,
  X,
  ChevronRight,
  AlertTriangle,
  Info,
  Clock,
  Newspaper,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { MarketType, Asset, MarketData, Prediction, PortfolioItem } from './types';
import axios from 'axios';

// Components
import SearchSystem from './components/SearchSystem';
import MarketOverview from './components/MarketOverview';
import AnalysisDashboard from './components/AnalysisDashboard';
import PortfolioTracker from './components/PortfolioTracker';
import ImageAnalyzer from './components/ImageAnalyzer';
import Watchlist from './components/Watchlist';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'portfolio' | 'analysis' | 'image' | 'watchlist'>('dashboard');
  const [marketType, setMarketType] = useState<MarketType>('crypto');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState<{id: number, text: string}[]>([]);
  const [marketStatus, setMarketStatus] = useState<any>(null);

  useEffect(() => {
    if (!selectedAsset) return;
    
    const fetchData = async () => {
      try {
        const response = await axios.get(`/api/data`, {
          params: { symbol: selectedAsset.symbol, type: marketType, id: selectedAsset.id }
        });
        setMarketData(response.data);
      } catch (error) {
        console.error("Failed to fetch asset data", error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [selectedAsset, marketType]);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await axios.get('/api/market-status');
        setMarketStatus(res.data);
      } catch (e) {
        console.error("Status fetch failed", e);
      }
    };
    fetchStatus();
    const interval = setInterval(fetchStatus, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const addNotification = (text: string) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, text }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const handleAssetSelect = (asset: Asset) => {
    setSelectedAsset(asset);
    if (activeTab === 'dashboard') setActiveTab('analysis');
  };

  return (
    <div className="flex h-screen overflow-hidden font-sans">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="bg-white border-r border-slate-200 flex flex-col z-50 shadow-sm"
      >
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2"
            >
              <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center shadow-md shadow-brand-primary/20">
                <Activity className="text-white w-5 h-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-brand-primary">SmartTrade AI</span>
            </motion.div>
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-50 rounded-lg transition-colors text-slate-500"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <NavItem 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')}
            collapsed={!isSidebarOpen}
          />
          <NavItem 
            icon={<Activity size={20} />} 
            label="AI Analysis" 
            active={activeTab === 'analysis'} 
            onClick={() => setActiveTab('analysis')}
            collapsed={!isSidebarOpen}
          />
          <NavItem 
            icon={<ImageIcon size={20} />} 
            label="Chart Vision" 
            active={activeTab === 'image'} 
            onClick={() => setActiveTab('image')}
            collapsed={!isSidebarOpen}
          />
          <NavItem 
            icon={<Wallet size={20} />} 
            label="Portfolio" 
            active={activeTab === 'portfolio'} 
            onClick={() => setActiveTab('portfolio')}
            collapsed={!isSidebarOpen}
          />
          <NavItem 
            icon={<Star size={20} />} 
            label="Watchlist" 
            active={activeTab === 'watchlist'} 
            onClick={() => setActiveTab('watchlist')}
            collapsed={!isSidebarOpen}
          />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button className={cn(
            "w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-all group",
            !isSidebarOpen && "justify-center"
          )}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-xs shadow-sm">
              TP
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0 text-left">
                <p className="text-sm font-bold truncate text-slate-900">Trader Pro</p>
                <p className="text-[10px] text-brand-primary font-black uppercase tracking-widest">Premium</p>
              </div>
            )}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative bg-slate-50">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-40 shadow-sm">
          <div className="flex items-center gap-6 flex-1 max-w-2xl">
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              {(['crypto', 'international'] as MarketType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setMarketType(type);
                    setSelectedAsset(null);
                    setMarketData(null);
                  }}
                  className={cn(
                    "px-6 py-1.5 rounded-lg text-sm font-bold transition-all uppercase tracking-widest",
                    marketType === type 
                      ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20" 
                      : "text-slate-500 hover:text-slate-900"
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
            <SearchSystem 
              marketType={marketType} 
              onSelect={handleAssetSelect} 
            />
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-brand-success/10 rounded-full border border-brand-success/20">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-success animate-pulse" />
              <span className="text-[10px] font-black text-brand-success uppercase tracking-widest">Live Feed</span>
            </div>
            <div className="hidden xl:flex items-center gap-4 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Sentiment</span>
              <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden flex">
                <div className="h-full bg-brand-danger w-[30%]" />
                <div className="h-full bg-brand-warning w-[20%]" />
                <div className="h-full bg-brand-success w-[50%]" />
              </div>
              <span className="text-[10px] font-black text-brand-success uppercase tracking-widest">Bullish</span>
            </div>
            {marketStatus && (
              <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-slate-400" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Market Status</span>
                </div>
                <div className="h-4 w-px bg-slate-200" />
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    marketStatus[marketType] === 'Open' ? "bg-brand-success shadow-[0_0_8px_rgba(16,185,129,0.4)]" : "bg-brand-danger shadow-[0_0_8px_rgba(239,68,68,0.4)]"
                  )} />
                  <span className={cn(
                    "text-xs font-bold uppercase tracking-wider",
                    marketStatus[marketType] === 'Open' ? "text-brand-success" : "text-brand-danger"
                  )}>
                    {marketStatus[marketType]}
                  </span>
                </div>
              </div>
            )}
            <button className="p-2.5 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 transition-all relative text-slate-600">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-brand-primary rounded-full shadow-sm" />
            </button>
            <button className="p-2.5 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 transition-all text-slate-600">
              <Settings size={20} />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <MarketOverview marketType={marketType} onSelect={handleAssetSelect} />
              </motion.div>
            )}

            {activeTab === 'analysis' && (
              <motion.div
                key="analysis"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <AnalysisDashboard 
                  asset={selectedAsset} 
                  data={marketData} 
                  marketType={marketType}
                />
              </motion.div>
            )}

            {activeTab === 'image' && (
              <motion.div
                key="image"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <ImageAnalyzer />
              </motion.div>
            )}

            {activeTab === 'portfolio' && (
              <motion.div
                key="portfolio"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <PortfolioTracker />
              </motion.div>
            )}

            {activeTab === 'watchlist' && (
              <motion.div
                key="watchlist"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Watchlist onSelect={handleAssetSelect} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notifications Overlay */}
        <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-3">
          <AnimatePresence>
            {notifications.map(n => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                className="bg-white p-4 rounded-2xl border border-slate-200 border-l-4 border-l-brand-primary flex items-center gap-3 shadow-xl min-w-[300px]"
              >
                <Info className="text-brand-primary" size={20} />
                <span className="text-sm font-medium text-slate-900">{n.text}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, onClick, collapsed }: { 
  icon: React.ReactNode, 
  label: string, 
  active: boolean, 
  onClick: () => void,
  collapsed: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group",
        active 
          ? "bg-brand-primary/10 text-brand-primary border border-brand-primary/20" 
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
      )}
    >
      <div className={cn("transition-transform duration-200", active && "scale-110")}>
        {icon}
      </div>
      {!collapsed && (
        <span className="font-bold text-sm">{label}</span>
      )}
      {active && !collapsed && (
        <motion.div 
          layoutId="active-pill"
          className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-primary shadow-[0_0_8px_rgba(37,99,235,0.4)]" 
        />
      )}
    </button>
  );
}
