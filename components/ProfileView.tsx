
import React from 'react';
import { AppState, Creator, TokenData, Video } from '../types';
import { Settings, Share, Wallet, Video as VideoIcon, BarChart3, Rocket } from 'lucide-react';

interface ProfileViewProps {
  state: AppState;
  tokens: Record<string, TokenData>;
  creators: Creator[];
  videos: Video[];
}

export const ProfileView: React.FC<ProfileViewProps> = ({ state, tokens, creators, videos }) => {
  const isCreator = state.userParams?.isCreator;
  const userToken = isCreator ? tokens['user_me'] : null;
  const userVideos = videos.filter(v => v.creatorId === 'user_me');
  const userCreator = creators.find(c => c.id === 'user_me');

  return (
    <div className="h-full bg-black overflow-y-auto pb-20 text-white">
      
      {/* Top Nav */}
      <div className="flex justify-between items-center p-4">
        <h1 className="font-bold text-lg">个人中心</h1>
        <div className="flex gap-4">
          <Share className="w-6 h-6 text-white" />
          <Settings className="w-6 h-6 text-white" />
        </div>
      </div>

      {/* User Header */}
      <div className="flex flex-col items-center pt-4 pb-8 border-b border-gray-800 bg-gray-900/50">
        <div className="w-24 h-24 rounded-full border-4 border-purple-600 p-1 mb-3 relative">
          <img 
            src={userCreator?.avatarUrl || "https://ui-avatars.com/api/?name=User&background=random"} 
            className="w-full h-full rounded-full object-cover"
          />
          {isCreator && (
            <div className="absolute bottom-0 right-0 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full border-2 border-black">
              上市企业
            </div>
          )}
        </div>
        <h2 className="text-2xl font-bold mb-1">{userCreator?.username || "匿名投资者"}</h2>
        <div className="flex gap-2 text-sm text-gray-400 mb-4">
          <span>{userCreator?.handle || "@investor_007"}</span>
          {isCreator && <span className="text-purple-400 font-mono font-bold">{userCreator?.stockSymbol}</span>}
        </div>

        <div className="flex gap-12 text-center">
           <div>
             <div className="font-bold text-lg">{userVideos.length || 0}</div>
             <div className="text-xs text-gray-500">作品</div>
           </div>
           <div>
             <div className="font-bold text-lg">{isCreator ? '12.5k' : '0'}</div>
             <div className="text-xs text-gray-500">股东/粉丝</div>
           </div>
           <div>
             <div className="font-bold text-lg">{state.portfolio.length}</div>
             <div className="text-xs text-gray-500">持仓</div>
           </div>
        </div>
      </div>

      {/* Wallet Section */}
      <div className="p-4">
        <div className="bg-gray-900 rounded-2xl p-5 flex justify-between items-center border border-gray-800">
           <div>
             <div className="text-gray-400 text-xs mb-1">可用现金余额</div>
             <div className="text-2xl font-mono font-bold">${state.balance.toFixed(2)}</div>
           </div>
           <div className="bg-blue-600 px-4 py-2 rounded-lg text-sm font-bold">
             充值
           </div>
        </div>
      </div>

      {/* Issuer Data (If Creator) */}
      {isCreator && userToken && (
        <div className="px-4 mb-6">
          <h3 className="text-sm font-bold text-gray-400 mb-3 flex items-center gap-2">
             <Rocket className="w-4 h-4" /> 我的发行数据
          </h3>
          <div className="bg-gradient-to-br from-red-900/40 to-gray-900 border border-red-500/30 rounded-2xl p-5">
             <div className="flex justify-between items-end mb-4">
                <div>
                   <div className="text-xs text-red-300 mb-1">当前股价</div>
                   <div className="text-3xl font-bold font-mono">${userToken.currentPrice.toFixed(2)}</div>
                </div>
                <div className={`text-lg font-bold ${userToken.priceChange24h >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                  {userToken.priceChange24h >= 0 ? '+' : ''}{userToken.priceChange24h.toFixed(2)}%
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-black/20 p-3 rounded">
                   <div className="text-gray-500 text-xs">总市值</div>
                   <div className="font-mono font-bold">${(userToken.marketCap / 1000000).toFixed(2)}M</div>
                </div>
                <div className="bg-black/20 p-3 rounded">
                   <div className="text-gray-500 text-xs">今日成交量</div>
                   <div className="font-mono font-bold">High</div>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-2 border-t border-gray-800">
        <div className="flex">
          <button className="flex-1 py-4 text-center text-white border-b-2 border-white font-bold flex justify-center items-center gap-2">
            <VideoIcon className="w-4 h-4" /> 作品 ({userVideos.length})
          </button>
          <button className="flex-1 py-4 text-center text-gray-500 font-bold flex justify-center items-center gap-2">
            <BarChart3 className="w-4 h-4" /> 财报/分析
          </button>
        </div>

        <div className="grid grid-cols-3 gap-0.5 mt-0.5">
           {userVideos.length > 0 ? userVideos.map(v => (
             <div key={v.id} className="aspect-[3/4] bg-gray-800 relative">
               <video src={v.videoUrl} className="w-full h-full object-cover" />
               <div className="absolute bottom-1 left-1 text-xs font-bold drop-shadow-md flex items-center gap-1">
                  <BarChart3 className="w-3 h-3" /> {v.likes}
               </div>
             </div>
           )) : (
             <div className="col-span-3 py-12 text-center text-gray-500 text-sm">
               暂无发布作品
             </div>
           )}
        </div>
      </div>

    </div>
  );
};
