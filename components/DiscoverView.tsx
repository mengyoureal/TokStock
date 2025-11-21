
import React from 'react';
import { Creator, TokenData } from '../types';
import { TrendingUp, TrendingDown, Flame, ArrowUpRight, UserPlus } from 'lucide-react';

interface DiscoverViewProps {
  creators: Creator[];
  tokens: Record<string, TokenData>;
  onNavigateToFeed: () => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({ creators, tokens, onNavigateToFeed }) => {
  
  const sortedByPriceChange = [...creators].sort((a, b) => {
    return (tokens[b.id]?.priceChange24h || 0) - (tokens[a.id]?.priceChange24h || 0);
  });

  const topGainers = sortedByPriceChange.slice(0, 3);
  const others = sortedByPriceChange.slice(3);

  return (
    <div className="h-full bg-black overflow-y-auto pb-20 text-white">
      
      {/* Header */}
      <div className="sticky top-0 bg-black/90 backdrop-blur-md z-10 p-4 border-b border-gray-800">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Flame className="text-red-500 fill-red-500" /> 
          创作者股市大盘
        </h1>
      </div>

      {/* Market Sentiment Banner */}
      <div className="p-4">
        <div className="bg-gradient-to-r from-indigo-900 to-purple-900 rounded-2xl p-5 shadow-lg border border-indigo-500/30">
          <div className="flex justify-between items-start">
             <div>
               <div className="text-indigo-300 text-xs font-bold uppercase tracking-wider mb-1">市场情绪</div>
               <div className="text-2xl font-bold text-white">极度贪婪 (85)</div>
               <p className="text-xs text-gray-300 mt-2 max-w-[80%]">
                 今日流量池溢出，舞蹈板块全线飘红，建议关注新人IPO。
               </p>
             </div>
             <div className="h-12 w-12 bg-white/10 rounded-full flex items-center justify-center">
               <TrendingUp className="w-6 h-6 text-indigo-300" />
             </div>
          </div>
        </div>
      </div>

      {/* Top Gainers */}
      <div className="px-4 py-2">
        <h2 className="text-sm font-bold text-gray-400 mb-3 uppercase">今日涨幅榜 (Top Gainers)</h2>
        <div className="grid grid-cols-3 gap-3">
           {topGainers.map((creator, idx) => {
             const token = tokens[creator.id];
             return (
               <div key={creator.id} className="bg-gray-900 rounded-xl p-3 border border-gray-800 flex flex-col items-center relative overflow-hidden" onClick={onNavigateToFeed}>
                 {idx === 0 && <div className="absolute top-0 right-0 bg-red-600 text-[8px] px-1.5 py-0.5 rounded-bl-lg font-bold">TOP 1</div>}
                 <img src={creator.avatarUrl} className="w-12 h-12 rounded-full mb-2 border-2 border-gray-800" />
                 <div className="font-bold text-sm truncate w-full text-center">{creator.username}</div>
                 <div className="text-xs text-gray-500 mb-1">{creator.stockSymbol}</div>
                 <div className="text-red-500 font-bold text-sm flex items-center">
                   <ArrowUpRight className="w-3 h-3 mr-0.5" />
                   {token.priceChange24h.toFixed(1)}%
                 </div>
               </div>
             )
           })}
        </div>
      </div>

      {/* All Listings */}
      <div className="px-4 mt-6">
        <h2 className="text-sm font-bold text-gray-400 mb-3 uppercase">全板个股</h2>
        <div className="space-y-2">
          {others.map((creator, i) => {
             const token = tokens[creator.id];
             const isUp = token.priceChange24h >= 0;
             return (
               <div key={creator.id} className="flex items-center justify-between py-4 border-b border-gray-800 last:border-0 active:bg-gray-900" onClick={onNavigateToFeed}>
                  <div className="flex items-center gap-3">
                    <div className="text-gray-600 font-mono text-xs w-4">{i + 4}</div>
                    <img src={creator.avatarUrl} className="w-10 h-10 rounded-full bg-gray-800" />
                    <div>
                      <div className="font-bold text-sm">{creator.stockSymbol}</div>
                      <div className="text-xs text-gray-500">{creator.username}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                     <div className="text-right">
                       <div className="font-mono font-bold text-sm">${token.currentPrice.toFixed(2)}</div>
                       <div className="text-[10px] text-gray-500">Mkt Cap ${(token.marketCap / 1000000).toFixed(1)}M</div>
                     </div>
                     <div className={`w-16 py-1 rounded text-center text-xs font-bold ${isUp ? 'bg-red-900/30 text-red-500' : 'bg-green-900/30 text-green-500'}`}>
                       {isUp ? '+' : ''}{token.priceChange24h.toFixed(2)}%
                     </div>
                  </div>
               </div>
             )
          })}
        </div>
      </div>
      
      <div className="p-8 text-center text-gray-600 text-xs">
        TokStock Exchange &copy; 2025 <br/>
        风险提示：投资有风险，入市需谨慎
      </div>
    </div>
  );
};
