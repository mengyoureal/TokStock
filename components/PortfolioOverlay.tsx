import React from 'react';
import { AppState, Creator, TokenData } from '../types';
import { X, TrendingUp, TrendingDown, Rocket } from 'lucide-react';

interface PortfolioOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  state: AppState;
  tokens: Record<string, TokenData>;
  creators: Creator[];
}

export const PortfolioOverlay: React.FC<PortfolioOverlayProps> = ({ isOpen, onClose, state, tokens, creators }) => {
  if (!isOpen) return null;

  const totalInvested = state.portfolio.reduce((acc, item) => {
    const currentPrice = tokens[item.creatorId]?.currentPrice || 0;
    return acc + (currentPrice * item.amount);
  }, 0);

  const netWorth = state.balance + totalInvested;
  
  // Check if user is a creator
  const userIsCreator = state.userParams?.isCreator;
  const userTokenData = userIsCreator ? tokens['user_me'] : null;

  return (
    <div className="absolute inset-0 z-30 bg-gray-950 flex flex-col animate-in slide-in-from-bottom duration-300">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-800">
        <h2 className="text-2xl font-bold">我的资产</h2>
        <button onClick={onClose} className="p-2 bg-gray-900 rounded-full hover:bg-gray-800">
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* Net Worth Card */}
        <div className="bg-gradient-to-r from-blue-900 to-purple-900 p-6 rounded-2xl shadow-lg relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-16 -mt-16"></div>
          <p className="text-blue-200 text-sm uppercase font-bold mb-1">总净值</p>
          <h1 className="text-4xl font-mono font-bold text-white">${netWorth.toFixed(2)}</h1>
          <div className="mt-4 flex gap-4">
            <div className="bg-black/30 px-3 py-1 rounded-lg">
              <span className="text-xs text-gray-300 block">现金余额</span>
              <span className="font-mono font-bold">${state.balance.toFixed(2)}</span>
            </div>
             <div className="bg-black/30 px-3 py-1 rounded-lg">
              <span className="text-xs text-gray-300 block">证券市值</span>
              <span className="font-mono font-bold">${totalInvested.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* My Issuer Status (Only visible if IPO'd) */}
        {userIsCreator && userTokenData && (
          <div className="bg-gradient-to-r from-red-900/50 to-orange-900/50 border border-red-500/30 p-6 rounded-2xl shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-red-500 p-2 rounded-full">
                <Rocket className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">我的发行数据</h3>
                <p className="text-xs text-red-200">{state.userParams?.stockSymbol}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
               <div>
                 <span className="text-xs text-gray-400 block">当前股价</span>
                 <span className="text-2xl font-mono font-bold text-white">${userTokenData.currentPrice.toFixed(2)}</span>
               </div>
               <div>
                 <span className="text-xs text-gray-400 block">今日涨跌</span>
                 <span className={`text-xl font-mono font-bold ${userTokenData.priceChange24h >= 0 ? 'text-red-400' : 'text-green-400'}`}>
                    {userTokenData.priceChange24h >= 0 ? '+' : ''}{userTokenData.priceChange24h.toFixed(2)}%
                 </span>
               </div>
               <div>
                 <span className="text-xs text-gray-400 block">市值</span>
                 <span className="text-lg font-mono text-white">${(userTokenData.marketCap / 1000000).toFixed(1)}M</span>
               </div>
               <div>
                 <span className="text-xs text-gray-400 block">股东人数</span>
                 <span className="text-lg font-mono text-white">1,204</span>
               </div>
            </div>
            <div className="mt-4 bg-black/20 p-3 rounded text-xs text-gray-300">
              投资者情绪高涨。建议发布新视频以维持股价。
            </div>
          </div>
        )}

        {/* Holdings List */}
        <div>
          <h3 className="text-lg font-bold mb-4 text-gray-400">持仓列表</h3>
          {state.portfolio.length === 0 ? (
            <div className="text-center text-gray-600 py-12 border border-dashed border-gray-800 rounded-xl">
              <p>暂无持仓</p>
              <p className="text-sm">快去视频流发现潜力股！</p>
            </div>
          ) : (
            <div className="space-y-3">
              {state.portfolio.map(item => {
                const creator = creators.find(c => c.id === item.creatorId);
                const token = tokens[item.creatorId];
                if(!creator || !token) return null;

                const currentValue = token.currentPrice * item.amount;
                const initialValue = item.avgBuyPrice * item.amount;
                const profit = currentValue - initialValue;
                const profitPercent = ((currentValue - initialValue) / initialValue) * 100;
                const isProfitable = profit >= 0;

                return (
                  <div key={item.creatorId} className="bg-gray-900 p-4 rounded-xl border border-gray-800 flex items-center justify-between active:bg-gray-800 transition-colors">
                    <div className="flex items-center gap-3">
                      <img src={creator.avatarUrl} className="w-10 h-10 rounded-full border border-gray-700" alt="" />
                      <div>
                        <div className="font-bold">{creator.stockSymbol}</div>
                        <div className="text-xs text-gray-400">{item.amount.toFixed(2)} 股</div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="font-mono font-bold">${currentValue.toFixed(2)}</div>
                      <div className={`text-xs font-bold flex items-center justify-end ${isProfitable ? 'text-red-400' : 'text-green-400'}`}>
                         {isProfitable ? '+' : ''}{profitPercent.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};