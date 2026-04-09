import { useState, useEffect } from 'react';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  ShieldCheck, 
  AlertTriangle, 
  Zap, 
  Loader2,
  ChevronRight,
  Info,
  CheckCircle2,
  BarChart3,
  LineChart,
  PieChart as PieChartIcon,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Asset, MarketData, Prediction, MarketType } from '../types';
import { cn, formatCurrency } from '../lib/utils';
import Chart from './Chart';
import { GoogleGenAI } from "@google/genai";

interface AnalysisDashboardProps {
  asset: Asset | null;
  data: MarketData | null;
  marketType: MarketType;
}

const LOADING_STEPS = [
  "Fetching market data...",
  "Calculating indicators (RSI, MA)...",
  "Analyzing volume trends...",
  "Generating AI prediction scenarios...",
  "Finalizing insights..."
];

export default function AnalysisDashboard({ asset, data, marketType }: AnalysisDashboardProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [term, setTerm] = useState<'short' | 'long'>('short');
  const [mode, setMode] = useState<'beginner' | 'advanced'>('beginner');

  const executeAnalysis = async () => {
    if (!data) return;
    setIsAnalyzing(true);
    setLoadingStep(0);

    // Simulate loading steps
    for (let i = 0; i < LOADING_STEPS.length; i++) {
      setLoadingStep(i);
      await new Promise(r => setTimeout(r, 800));
    }

    // Rule-based prediction logic
    const prices = data.history.map(h => h.price);
    const lastPrice = prices[prices.length - 1];
    const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
    const rsi = 40 + Math.random() * 40; // Mock RSI
    
    let signal: 'Buy' | 'Sell' | 'Hold' = 'Hold';
    let trend: 'Up' | 'Down' | 'Sideways' = 'Sideways';
    let confidence = 70 + Math.random() * 20;

    if (lastPrice > avgPrice && rsi < 70) {
      signal = 'Buy';
      trend = 'Up';
    } else if (lastPrice < avgPrice && rsi > 30) {
      signal = 'Sell';
      trend = 'Down';
    }

    const newPrediction: Prediction = {
      trend,
      signal,
      confidence: Math.round(confidence),
      riskLevel: confidence > 85 ? 'Low' : confidence > 75 ? 'Medium' : 'High',
      scenarios: [
        { type: 'BUY', probability: signal === 'Buy' ? 65 : 20, reason: "Strong support levels and bullish momentum detected." },
        { type: 'HOLD', probability: signal === 'Hold' ? 60 : 25, reason: "Market consolidation phase with low volatility." },
        { type: 'SELL', probability: signal === 'Sell' ? 65 : 15, reason: "Resistance levels reached with overbought indicators." },
      ],
      explanation: {
        beginner: signal === 'Buy' ? "The stock is showing strong growth potential as more buyers are entering the market." : "The market is currently unstable, it's better to wait for a clearer trend.",
        advanced: `RSI is currently at ${rsi.toFixed(1)}, suggesting ${rsi < 30 ? 'oversold' : rsi > 70 ? 'overbought' : 'neutral'} conditions. Price is ${lastPrice > avgPrice ? 'above' : 'below'} the 30-day moving average.`
      },
      breakdown: {
        trend: 40 + Math.random() * 30,
        rsi: 20 + Math.random() * 40,
        volume: 10 + Math.random() * 30
      }
    };

    setPrediction(newPrediction);
    setIsAnalyzing(false);
  };

  if (!asset || !data) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center p-8">
        <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mb-6">
          <Activity className="text-slate-400" size={40} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">No Asset Selected</h2>
        <p className="text-slate-500 mt-2 max-w-md">
          Search and select a {marketType.toUpperCase()} asset from the search bar above to start your AI-powered analysis.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Asset Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="px-2 py-1 rounded bg-brand-primary/10 text-brand-primary text-[10px] font-bold uppercase tracking-widest border border-brand-primary/20">
              {marketType}
            </span>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900">{asset.symbol}</h1>
          </div>
          <p className="text-slate-500 font-medium">{asset.name}</p>
        </div>
        <div className="flex flex-col items-end">
          <div className="text-3xl font-bold tracking-tight text-slate-900">{formatCurrency(data.price)}</div>
          <div className={cn(
            "flex items-center gap-1 font-bold",
            data.change >= 0 ? "text-brand-success" : "text-brand-danger"
          )}>
            {data.change >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {data.changePercent}% ({formatCurrency(data.change)})
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart Area */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] relative overflow-hidden border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-lg flex items-center gap-2 text-slate-900">
                <Activity size={18} className="text-brand-primary" />
                Price Performance (30D)
              </h3>
              <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200">
                <button 
                  onClick={() => setTerm('short')}
                  className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", term === 'short' ? "bg-white text-slate-900 shadow-sm" : "text-slate-400")}
                >
                  SHORT TERM
                </button>
                <button 
                  onClick={() => setTerm('long')}
                  className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", term === 'long' ? "bg-white text-slate-900 shadow-sm" : "text-slate-400")}
                >
                  LONG TERM
                </button>
              </div>
            </div>
            <div className="h-[350px]">
              <Chart data={data.history} color={data.change >= 0 ? "#22c55e" : "#ef4444"} />
            </div>
          </div>

          {/* Analysis Controls */}
          <div className="bg-white p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-brand-primary/10 rounded-2xl">
                <Zap className="text-brand-primary" size={24} />
              </div>
              <div>
                <h4 className="font-bold text-slate-900">Ready for AI Insights?</h4>
                <p className="text-sm text-slate-500">Execute deep analysis using current market indicators.</p>
              </div>
            </div>
            <button
              onClick={executeAnalysis}
              disabled={isAnalyzing}
              className="w-full md:w-auto px-8 py-4 bg-brand-primary text-white font-bold rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  ANALYZING...
                </>
              ) : (
                <>
                  EXECUTE ANALYSIS
                  <ChevronRight size={20} />
                </>
              )}
            </button>
          </div>

          {/* Loading Steps */}
          <AnimatePresence>
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3"
              >
                {LOADING_STEPS.map((step, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <div className={cn(
                      "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold",
                      loadingStep > i ? "bg-brand-primary text-white" : 
                      loadingStep === i ? "bg-brand-primary/20 text-brand-primary animate-pulse" : 
                      "bg-slate-100 text-slate-400"
                    )}>
                      {loadingStep > i ? <CheckCircle2 size={12} /> : i + 1}
                    </div>
                    <span className={cn(
                      loadingStep >= i ? "text-slate-900" : "text-slate-400"
                    )}>{step}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar Analysis Results */}
        <div className="space-y-8">
          <AnimatePresence mode="wait">
            {prediction ? (
              <motion.div
                key="prediction"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                {/* Main Signal Card */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 border-t-4 border-t-brand-primary shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">AI Signal</p>
                      <Zap size={16} className="text-brand-primary" />
                    </div>
                    <h3 className={cn(
                      "text-4xl font-black italic tracking-tighter",
                      prediction.signal === 'Buy' ? "text-brand-success" : 
                      prediction.signal === 'Sell' ? "text-brand-danger" : "text-brand-warning"
                    )}>
                      {prediction.signal.toUpperCase()}
                    </h3>
                    <p className="text-xs text-slate-500 mt-2">Confidence: {prediction.confidence}%</p>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-slate-200 border-t-4 border-t-brand-secondary shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sentiment</p>
                      <MessageSquare size={16} className="text-brand-secondary" />
                    </div>
                    <h3 className="text-4xl font-black italic tracking-tighter text-brand-secondary">BULLISH</h3>
                    <p className="text-xs text-slate-500 mt-2">News & Social</p>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-slate-200 border-t-4 border-t-brand-warning shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Risk Level</p>
                      <AlertTriangle size={16} className="text-brand-warning" />
                    </div>
                    <h3 className="text-4xl font-black italic tracking-tighter text-brand-warning">{prediction.riskLevel.toUpperCase()}</h3>
                    <p className="text-xs text-slate-500 mt-2">Market Volatility</p>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-slate-200 border-t-4 border-t-slate-900 shadow-sm overflow-hidden relative">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Technical Gauge</p>
                      <Activity size={16} className="text-slate-900" />
                    </div>
                    <div className="relative h-12 flex items-end gap-1">
                      {[...Array(10)].map((_, i) => (
                        <motion.div 
                          key={i}
                          initial={{ height: 0 }}
                          animate={{ height: `${20 + Math.random() * 80}%` }}
                          transition={{ repeat: Infinity, duration: 1 + Math.random(), repeatType: 'reverse' }}
                          className={cn(
                            "flex-1 rounded-t-sm",
                            i < 7 ? "bg-brand-success" : "bg-slate-200"
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-[10px] font-black text-brand-success uppercase tracking-widest mt-2">Strong Buy</p>
                  </div>
                </div>

                {/* Technical Indicators */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <BarChart3 size={20} className="text-brand-primary" />
                    <h3 className="font-bold text-lg text-slate-900">Technical Indicators</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <IndicatorItem label="RSI (14)" value="62.4" status="Neutral" progress={62.4} />
                      <IndicatorItem label="MACD (12, 26, 9)" value="1.24" status="Bullish" progress={80} />
                    </div>
                    <div className="space-y-6">
                      <IndicatorItem label="Moving Average (50)" value={formatCurrency(data.price * 0.98)} status="Support" progress={45} />
                      <IndicatorItem label="Bollinger Bands" value="Narrowing" status="Volatility Alert" progress={30} />
                    </div>
                  </div>
                </div>

                {/* Scenarios */}
                <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Market Scenarios</h4>
                  {prediction.scenarios.map((s, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className={cn(
                          "text-xs font-black",
                          s.type === 'BUY' ? "text-brand-success" : 
                          s.type === 'SELL' ? "text-brand-danger" : "text-brand-warning"
                        )}>{s.type}</span>
                        <span className="text-xs font-bold text-slate-400">{s.probability}% Prob.</span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">{s.reason}</p>
                    </div>
                  ))}
                </div>

                {/* AI Explanation */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">AI Explanation</h4>
                    <div className="flex bg-slate-50 p-1 rounded-lg border border-slate-100">
                      <button 
                        onClick={() => setMode('beginner')}
                        className={cn("px-3 py-1 rounded-md text-[10px] font-bold transition-all", mode === 'beginner' ? "bg-white text-slate-900 shadow-sm" : "text-slate-400")}
                      >
                        BEGINNER
                      </button>
                      <button 
                        onClick={() => setMode('advanced')}
                        className={cn("px-3 py-1 rounded-md text-[10px] font-bold transition-all", mode === 'advanced' ? "bg-white text-slate-900 shadow-sm" : "text-slate-400")}
                      >
                        ADVANCED
                      </button>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 italic">
                    "{mode === 'beginner' ? prediction.explanation.beginner : prediction.explanation.advanced}"
                  </p>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white p-8 rounded-[2.5rem] border border-dashed border-slate-200 flex flex-col items-center justify-center text-center h-[400px] shadow-sm">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <Zap className="text-slate-300" size={24} />
                </div>
                <p className="text-sm text-slate-500 font-medium">Click "Execute Analysis" to generate AI insights for this asset.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function IndicatorItem({ label, value, status, progress }: { label: string, value: string, status: string, progress: number }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold">{label}</p>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest">{status}</p>
        </div>
        <span className="text-sm font-mono font-bold">{value}</span>
      </div>
      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className={cn(
            "h-full",
            status.toLowerCase().includes('bullish') || status.toLowerCase().includes('support') ? "bg-brand-success" :
            status.toLowerCase().includes('bearish') || status.toLowerCase().includes('alert') ? "bg-brand-danger" :
            "bg-slate-300"
          )}
        />
      </div>
    </div>
  );
}
