
import React, { useEffect, useRef, useState } from 'react';
import { Video, Creator, TokenData } from '../types';
import { Heart, MessageCircle, Share2, TrendingUp, TrendingDown, BrainCircuit, Zap, ShieldAlert, ArrowDown } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';
import { analyzeCreatorStock, InvestmentAdvice } from '../services/geminiService';

interface VideoCardProps {
  video: Video;
  creator: Creator;
  token: TokenData;
  isActive: boolean;
  currentEnergy: number;
  onTrade: (creatorId: string, action: 'BUY' | 'SELL') => void;
  onPump: (creatorId: string) => void; // New prop for "Like = Pump"
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, creator, token, isActive, currentEnergy, onTrade, onPump }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysis, setAnalysis] = useState<InvestmentAdvice | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [pumpEffect, setPumpEffect] = useState<{id: number, x: number, y: number, type: 'success' | 'fail'}[]>([]);
  const lastClickTime = useRef(0);

  const ENERGY_COST = 10;

  // Handle video playback
  useEffect(() => {
    if (videoRef.current) {
      if (isActive) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(e => console.log("Autoplay prevented", e));
      } else {
        videoRef.current.pause();
        setShowAnalysis(false);
      }
    }
  }, [isActive]);

  const handleAnalysis = async () => {
    setShowAnalysis(!showAnalysis);
    if (!analysis && !loadingAnalysis) {
      setLoadingAnalysis(true);
      const result = await analyzeCreatorStock(creator, video, token);
      setAnalysis(result);
      setLoadingAnalysis(false);
    }
  };

  // The "Innovative" Interaction: Double tap or Heart Click pumps price
  const triggerPump = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    
    // Check rules locally for visual feedback
    const isSelf = creator.isUser;
    const hasEnergy = currentEnergy >= ENERGY_COST;
    
    // Always call parent to handle the toast notification and logic
    onPump(creator.id);
    
    // Visual Effect
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      // @ts-ignore
      clientX = e.clientX;
      // @ts-ignore
      clientY = e.clientY;
    }

    // Determine animation type
    const type = (!hasEnergy || isSelf) ? 'fail' : 'success';

    const newEffect = { id: Date.now(), x: clientX, y: clientY, type: type as 'success' | 'fail' };
    setPumpEffect(prev => [...prev, newEffect]);
    setTimeout(() => {
      setPumpEffect(prev => prev.filter(eff => eff.id !== newEffect.id));
    }, 1000);
  };

  const handleDoubleTap = (e: React.TouchEvent) => {
     const now = Date.now();
     if (now - lastClickTime.current < 300) {
        triggerPump(e);
     }
     lastClickTime.current = now;
  };

  // Chinese Stock Color: Red = Up, Green = Down
  const isPositive = token.priceChange24h >= 0;
  const chartColor = isPositive ? '#EF4444' : '#10B981';
  const textColor = isPositive ? 'text-red-500' : 'text-green-500';

  return (
    <div 
      className="relative w-full h-full bg-gray-900 overflow-hidden"
      onTouchStart={handleDoubleTap}
    >
      <video
        ref={videoRef}
        src={video.videoUrl}
        poster={video.thumbnailUrl}
        className="absolute top-0 left-0 w-full h-full object-cover"
        playsInline
        loop
        muted={false} 
      />
      
      <div className={`absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/90 pointer-events-none`} />
      
      {/* Pump Effects (Floating Text) */}
      {pumpEffect.map(eff => (
        <div 
          key={eff.id}
          className={`absolute pointer-events-none animate-float-up font-bold text-2xl shadow-black drop-shadow-md z-50 flex items-center ${eff.type === 'success' ? 'text-red-500' : 'text-gray-400'}`}
          style={{ left: eff.x - 20, top: eff.y - 50 }}
        >
          {eff.type === 'success' ? (
             <><TrendingUp className="w-6 h-6 mr-1" /> +0.1%</>
          ) : (
             <><ShieldAlert className="w-6 h-6 mr-1" /> 🚫</>
          )}
        </div>
      ))}

      {/* Right Side Controls */}
      <div className="absolute right-2 bottom-32 flex flex-col items-center gap-6 z-20">
        <div className="flex flex-col items-center gap-1">
          <div className="relative">
            <button 
              onClick={triggerPump}
              className={`p-3 rounded-full backdrop-blur-sm active:scale-90 transition-transform border ${
                currentEnergy < ENERGY_COST ? 'bg-gray-800/40 border-gray-600 grayscale' : 'bg-gray-800/60 border-white/10 hover:bg-red-500/20 hover:border-red-500'
              }`}
            >
              <Heart className={`w-8 h-8 transition-colors ${currentEnergy < ENERGY_COST ? 'text-gray-500' : 'text-white hover:text-red-500'}`} />
            </button>
            <div className={`absolute -top-2 -right-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${currentEnergy < ENERGY_COST ? 'bg-gray-700 text-gray-400' : 'bg-red-500 text-white animate-pulse'}`}>
              {currentEnergy < ENERGY_COST ? '空' : '-10'}
            </div>
          </div>
          <span className="text-xs font-bold shadow-black drop-shadow-md">
            {(video.likes / 1000).toFixed(1)}k 助力
          </span>
        </div>
        
        <div className="flex flex-col items-center gap-1">
          <div className="bg-gray-800/60 p-3 rounded-full backdrop-blur-sm cursor-pointer">
            <MessageCircle className="w-7 h-7 text-white" />
          </div>
          <span className="text-xs font-bold shadow-black drop-shadow-md">{video.comments}</span>
        </div>

        <div className="bg-gray-800/60 p-3 rounded-full backdrop-blur-sm cursor-pointer">
          <Share2 className="w-7 h-7 text-white" />
        </div>

        <button 
          onClick={handleAnalysis}
          className="bg-gradient-to-br from-purple-600 to-blue-600 p-3 rounded-full backdrop-blur-sm animate-pulse border-2 border-white/20 cursor-pointer shadow-lg shadow-purple-900/50"
        >
          <BrainCircuit className="w-7 h-7 text-white" />
        </button>
      </div>

      {/* Info Area */}
      <div className="absolute left-4 bottom-28 max-w-[75%] z-10 pointer-events-none">
        <h3 className="text-lg font-bold drop-shadow-md flex items-center gap-2 mb-1">
          @{creator.username} 
          <span className="bg-gray-800/80 px-2 py-0.5 rounded text-xs text-gray-300 font-mono border border-gray-600">
            {creator.stockSymbol}
          </span>
        </h3>
        <p className="text-sm text-gray-100 line-clamp-2 drop-shadow-md mb-2 leading-relaxed font-medium shadow-black">
          {video.description}
        </p>
        <div className="flex gap-2">
          {video.tags.map(t => (
            <span key={t} className="text-xs font-bold text-blue-400 bg-blue-900/30 px-1.5 py-0.5 rounded">#{t}</span>
          ))}
        </div>
      </div>

      {/* Live Stock Bar */}
      <div className="absolute bottom-0 left-0 w-full bg-gray-950/90 backdrop-blur-xl border-t border-gray-800 z-30 pb-safe">
        <div className="flex items-center justify-between p-3">
          {/* Price */}
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-bold font-mono tracking-tight ${textColor}`}>
                ${token.currentPrice.toFixed(2)}
              </span>
              <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${isPositive ? 'bg-red-900/50 text-red-400' : 'bg-green-900/50 text-green-400'}`}>
                {isPositive ? '+' : ''}{token.priceChange24h.toFixed(2)}%
              </span>
            </div>
            <div className="text-[10px] text-gray-500 font-mono uppercase truncate">
              MCap: ${(token.marketCap / 1000000).toFixed(2)}M • Vol: High
            </div>
          </div>

          {/* Mini Chart */}
          <div className="w-20 h-10 mx-2 opacity-80">
             <ResponsiveContainer width="100%" height="100%">
                <LineChart data={token.history}>
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke={chartColor} 
                    strokeWidth={2} 
                    dot={false} 
                    isAnimationActive={false}
                  />
                  <YAxis domain={['dataMin', 'dataMax']} hide />
                </LineChart>
             </ResponsiveContainer>
          </div>

          {/* Trade Buttons */}
          <div className="flex items-center gap-2">
            <button 
              onClick={() => onTrade(creator.id, 'SELL')}
              className="bg-green-600/20 hover:bg-green-600/40 text-green-500 border border-green-600/50 px-4 py-2.5 rounded-lg font-bold text-sm active:scale-95 transition-all"
            >
              卖出
            </button>
            <button 
              onClick={() => onTrade(creator.id, 'BUY')}
              className="bg-red-600 hover:bg-red-500 text-white px-5 py-2.5 rounded-lg font-bold text-sm shadow-lg shadow-red-900/40 active:scale-95 transition-all flex items-center gap-1"
            >
              <Zap className="w-4 h-4 fill-current" />
              买入
            </button>
          </div>
        </div>
      </div>

      {/* AI Modal (Simplified for brevity) */}
      {showAnalysis && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-40 flex items-center justify-center p-6 animate-in fade-in duration-200" onClick={() => setShowAnalysis(false)}>
          <div className="bg-gray-900 border border-purple-500/30 rounded-2xl p-6 max-w-sm w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-purple-400 flex items-center gap-2">
                <BrainCircuit className="w-6 h-6" />
                Gemini 毒舌财报
              </h3>
            </div>
            {loadingAnalysis ? (
              <p className="text-gray-400 text-sm animate-pulse text-center py-8">AI正在内幕交易...</p>
            ) : analysis ? (
              <div className="space-y-4">
                 <div className="text-3xl font-bold text-center text-white mb-2">{analysis.rating}</div>
                 <p className="text-gray-300 italic text-center">"{analysis.reasoning}"</p>
                 <div className="grid grid-cols-2 gap-2 text-center text-xs mt-4">
                    <div className="bg-gray-800 p-2 rounded">趋势: {analysis.predictedTrend}</div>
                    <div className="bg-gray-800 p-2 rounded">风险: {analysis.riskLevel}</div>
                 </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      <style>{`
        @keyframes float-up {
          0% { transform: translateY(0) scale(1); opacity: 1; }
          100% { transform: translateY(-100px) scale(1.2); opacity: 0; }
        }
        .animate-float-up {
          animation: float-up 0.8s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
    