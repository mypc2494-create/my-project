import { useState, useRef } from 'react';
import React from 'react';
import { 
  Image as ImageIcon, 
  Upload, 
  Loader2, 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  CheckCircle2,
  AlertCircle,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { cn } from '../lib/utils';

export default function ImageAnalyzer() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const base64Data = image.split(',')[1];
      
      const prompt = `Analyze this financial chart image. Detect the current trend (Up, Down, or Sideways), identify any patterns (e.g., Head and Shoulders, Double Top, Support/Resistance), and provide a prediction with confidence percentage. Return the result in a structured format.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              { text: prompt },
              { inlineData: { mimeType: "image/jpeg", data: base64Data } }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              trend: { type: "string" },
              patterns: { type: "array", items: { type: "string" } },
              prediction: { type: "string" },
              confidence: { type: "number" },
              explanation: { type: "string" }
            },
            required: ["trend", "patterns", "prediction", "confidence", "explanation"]
          }
        }
      });

      const data = JSON.parse(response.text);
      setResult(data);
    } catch (err) {
      console.error("Image analysis failed", err);
      setError("Failed to analyze image. Please ensure it's a clear chart image.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Chart Vision AI</h1>
        <p className="text-slate-500 mt-1">Upload a chart image for instant AI pattern recognition and trend analysis.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Area */}
        <div className="space-y-6">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "bg-white h-[400px] rounded-[2.5rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:border-brand-primary/50 transition-all overflow-hidden relative group shadow-sm",
              image && "border-solid"
            )}
          >
            {image ? (
              <>
                <img src={image} alt="Chart to analyze" className="w-full h-full object-contain p-4" />
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <p className="text-white font-bold flex items-center gap-2">
                    <Upload size={20} />
                    CHANGE IMAGE
                  </p>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setImage(null);
                    setResult(null);
                  }}
                  className="absolute top-4 right-4 p-2 bg-slate-900/60 hover:bg-slate-900 rounded-full text-white transition-all"
                >
                  <X size={16} />
                </button>
              </>
            ) : (
              <div className="text-center p-8">
                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                  <Upload className="text-slate-400 group-hover:text-brand-primary" size={32} />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Upload Chart Image</h3>
                <p className="text-sm text-slate-500 mt-2 max-w-[250px]">Drag and drop or click to upload JPEG/PNG charts.</p>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          <button
            onClick={analyzeImage}
            disabled={!image || isAnalyzing}
            className="w-full py-4 bg-brand-primary text-white font-bold rounded-2xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                AI IS SCANNING...
              </>
            ) : (
              <>
                <Activity size={20} />
                ANALYZE CHART
              </>
            )}
          </button>
        </div>

        {/* Results Area */}
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {isAnalyzing ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white p-8 rounded-[2.5rem] flex flex-col items-center justify-center text-center h-[400px] border border-slate-200 shadow-sm"
              >
                <div className="relative mb-8">
                  <div className="w-24 h-24 border-4 border-brand-primary/20 rounded-full animate-ping absolute inset-0" />
                  <div className="w-24 h-24 border-4 border-brand-primary rounded-full flex items-center justify-center relative bg-white">
                    <Activity className="text-brand-primary animate-pulse" size={40} />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-900">Gemini Vision is Processing</h3>
                <p className="text-sm text-slate-500 mt-2 max-w-[300px]">Our AI is scanning pixels to detect trends, patterns, and indicators.</p>
              </motion.div>
            ) : result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 border-t-4 border-t-brand-primary shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">VISION ANALYSIS</span>
                    <div className="flex items-center gap-1 px-2 py-1 bg-brand-success/10 rounded-lg">
                      <CheckCircle2 size={14} className="text-brand-success" />
                      <span className="text-[10px] font-bold text-brand-success uppercase">Success</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h2 className={cn(
                        "text-5xl font-black italic tracking-tighter",
                        result.trend.toLowerCase() === 'up' ? "text-brand-success" : 
                        result.trend.toLowerCase() === 'down' ? "text-brand-danger" : "text-brand-warning"
                      )}>
                        {result.trend.toUpperCase()}
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">Confidence: {result.confidence}%</p>
                    </div>
                    <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center">
                      {result.trend.toLowerCase() === 'up' ? <TrendingUp size={32} className="text-brand-success" /> : 
                       result.trend.toLowerCase() === 'down' ? <TrendingDown size={32} className="text-brand-danger" /> : 
                       <Activity size={32} className="text-brand-warning" />}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Detected Patterns</h4>
                      <div className="flex flex-wrap gap-2">
                        {result.patterns.map((p: string, i: number) => (
                          <span key={i} className="px-3 py-1.5 bg-slate-50 rounded-xl text-xs font-medium border border-slate-100 text-slate-600">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">AI Prediction</h4>
                      <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100 italic">
                        "{result.prediction}"
                      </p>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Detailed Explanation</h4>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        {result.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : error ? (
              <div className="bg-white p-8 rounded-[2.5rem] border border-brand-danger/20 flex flex-col items-center justify-center text-center h-[400px] shadow-sm">
                <AlertCircle className="text-brand-danger mb-4" size={40} />
                <h3 className="text-lg font-bold text-slate-900">Analysis Failed</h3>
                <p className="text-sm text-slate-500 mt-2">{error}</p>
                <button 
                  onClick={analyzeImage}
                  className="mt-6 px-6 py-2 bg-slate-50 hover:bg-slate-100 rounded-xl text-sm font-bold transition-all text-slate-600"
                >
                  RETRY ANALYSIS
                </button>
              </div>
            ) : (
              <div className="bg-white p-8 rounded-[2.5rem] border border-dashed border-slate-200 flex flex-col items-center justify-center text-center h-[400px] shadow-sm">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <ImageIcon className="text-slate-300" size={24} />
                </div>
                <p className="text-sm text-slate-500 font-medium">Upload a chart image and click "Analyze" to see AI insights.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
