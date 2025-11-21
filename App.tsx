
import React, { useState, useEffect } from 'react';
import { CREATORS, VIDEOS, TOKENS } from './constants';
import { AppState, Creator, TokenData, Video, ViewType } from './types';
import { VideoFeed } from './components/VideoFeed';
import { DiscoverView } from './components/DiscoverView';
import { ProfileView } from './components/ProfileView';
import { TradeModal } from './components/TradeModal';
import { PortfolioOverlay } from './components/PortfolioOverlay';
import { PublishModal } from './components/PublishModal';
import { Wallet, Home, Search, PlusSquare, User, Bell, Zap, ShieldAlert } from 'lucide-react';

const INITIAL_BALANCE = 1000.00;
const MAX_ENERGY = 100;
const ENERGY_COST_PER_PUMP = 10;
const ENERGY_REGEN_RATE = 5; // per 3 seconds

// Notification Component
const NotificationToast = ({ message, type = 'info', visible }: { message: string, type?: 'info' | 'error', visible: boolean }) => (
  <div className={`fixed top-16 left-1/2 -translate-x-1/2 ${type === 'error' ? 'bg-red-900/95 border-red-500' : 'bg-gray-800/95 border-purple-500/30'} backdrop-blur-md border text-white px-6 py-3 rounded-full shadow-2xl z-[100] flex items-center gap-3 transition-all duration-500 ${visible ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0'}`}>
    {type === 'error' ? <ShieldAlert className="w-4 h-4 text-red-400" /> : <Bell className="w-4 h-4 text-purple-400" />}
    <span className="text-sm font-medium whitespace-nowrap">{message}</span>
  </div>
);

function App() {
  // --- STATE ---
  const [currentView, setCurrentView] = useState<ViewType>('FEED');
  
  const [appState, setAppState] = useState<AppState>({
    balance: INITIAL_BALANCE,
    portfolio: [],
    energy: MAX_ENERGY,
    maxEnergy: MAX_ENERGY
  });

  const [showPortfolio, setShowPortfolio] = useState(false);
  const [showPublish, setShowPublish] = useState(false);
  
  // Trade Modal
  const [tradeModalOpen, setTradeModalOpen] = useState(false);
  const [activeTradeCreatorId, setActiveTradeCreatorId] = useState<string | null>(null);
  const [tradeAction, setTradeAction] = useState<'BUY' | 'SELL'>('BUY');

  // Data
  const [liveTokens, setLiveTokens] = useState(TOKENS);
  const [liveCreators, setLiveCreators] = useState(CREATORS);
  const [liveVideos, setLiveVideos] = useState(VIDEOS);

  // Notification
  const [notification, setNotification] = useState({ msg: '', type: 'info' as 'info' | 'error' });
  const [showNotification, setShowNotification] = useState(false);

  // --- ENERGY REGENERATION ---
  useEffect(() => {
    const regenInterval = setInterval(() => {
      setAppState(prev => {
        if (prev.energy >= prev.maxEnergy) return prev;
        return { ...prev, energy: Math.min(prev.maxEnergy, prev.energy + ENERGY_REGEN_RATE) };
      });
    }, 3000);
    return () => clearInterval(regenInterval);
  }, []);

  // --- MARKET SIMULATION ---
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveTokens(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(key => {
          const token = next[key];
          // Random walk
          const change = (Math.random() - 0.5) * 0.3; // Lower volatility natural drift
          const newPrice = Math.max(0.1, token.currentPrice + change);
          
          const newHistory = [...token.history.slice(1), {
            time: new Date().toLocaleTimeString([], {minute: '2-digit', second: '2-digit'}),
            price: newPrice
          }];

          next[key] = {
            ...token,
            currentPrice: newPrice,
            priceChange24h: token.priceChange24h + (change * 0.05), 
            history: newHistory
          };
        });
        return next;
      });
    }, 1500); // Faster ticks
    return () => clearInterval(interval);
  }, []);

  const triggerNotification = (msg: string, type: 'info' | 'error' = 'info') => {
    setNotification({ msg, type });
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  // --- CORE LOGIC ---

  // The "Innovative" Interaction: Pump price on user interaction
  // ANTI-CHEAT: Energy Cost + No Self-Pumping
  const handlePump = (creatorId: string) => {
    // 1. Check Self-Pumping (Market Manipulation)
    if (creatorId === 'user_me') {
      triggerNotification("禁止内幕交易：无法拉升自己的股价！", 'error');
      return;
    }

    // 2. Check Energy
    if (appState.energy < ENERGY_COST_PER_PUMP) {
      triggerNotification("行动力耗尽！请等待恢复...", 'error');
      return;
    }

    // Deduct Energy
    setAppState(prev => ({ ...prev, energy: prev.energy - ENERGY_COST_PER_PUMP }));

    // Execute Pump
    setLiveTokens(prev => {
      const token = prev[creatorId];
      if(!token) return prev;

      // 0.1% Pump per interaction
      const pumpAmount = token.currentPrice * 0.001; 
      const newPrice = token.currentPrice + pumpAmount;
      
      // Add visual bump to the chart immediately
      const newHistory = [...token.history.slice(1), {
        time: 'Now',
        price: newPrice
      }];

      return {
        ...prev,
        [creatorId]: {
          ...token,
          currentPrice: newPrice,
          priceChange24h: token.priceChange24h + 0.1, // Visual pump
          history: newHistory
        }
      };
    });

    // Update video likes for display consistency
    setLiveVideos(prev => prev.map(v => {
      if(v.creatorId === creatorId) {
        return { ...v, likes: v.likes + 1 };
      }
      return v;
    }));
  };

  const handleTradeRequest = (creatorId: string, action: 'BUY' | 'SELL') => {
    setActiveTradeCreatorId(creatorId);
    setTradeAction(action);
    setTradeModalOpen(true);
  };

  const executeTrade = (amount: number) => {
    if (!activeTradeCreatorId) return;
    const token = liveTokens[activeTradeCreatorId];
    const cost = amount * token.currentPrice;

    setAppState(prev => {
      let newBalance = prev.balance;
      let newPortfolio = [...prev.portfolio];
      const existingItemIndex = newPortfolio.findIndex(p => p.creatorId === activeTradeCreatorId);

      if (tradeAction === 'BUY') {
        if (prev.balance < cost) return prev; 
        newBalance -= cost;
        if (existingItemIndex >= 0) {
           const item = newPortfolio[existingItemIndex];
           const totalShares = item.amount + amount;
           const totalCost = (item.amount * item.avgBuyPrice) + cost;
           newPortfolio[existingItemIndex] = { ...item, amount: totalShares, avgBuyPrice: totalCost / totalShares };
        } else {
          newPortfolio.push({ creatorId: activeTradeCreatorId, amount, avgBuyPrice: token.currentPrice });
        }
        triggerNotification(`成功买入 ${amount} 股 ${activeTradeCreatorId === 'user_me' ? '(回购)' : ''}`, 'info');
      } else {
        if (existingItemIndex < 0 || newPortfolio[existingItemIndex].amount < amount) return prev;
        newBalance += cost;
        const item = newPortfolio[existingItemIndex];
        const remaining = item.amount - amount;
        if (remaining <= 0.0001) {
          newPortfolio.splice(existingItemIndex, 1);
        } else {
          newPortfolio[existingItemIndex] = { ...item, amount: remaining };
        }
        triggerNotification(`成功卖出 ${amount} 股`, 'info');
      }
      return { ...prev, balance: newBalance, portfolio: newPortfolio };
    });
  };

  const handlePublish = (description: string) => {
    const isFirstTime = !appState.userParams?.isCreator;
    const symbol = isFirstTime ? `$USER${Math.floor(Math.random()*1000)}` : appState.userParams!.stockSymbol;
    const initialPrice = isFirstTime ? 10.00 : liveTokens['user_me'].currentPrice * 1.05; // 5% boost for new content

    if (isFirstTime) {
      setAppState(prev => ({
        ...prev,
        userParams: { isCreator: true, stockSymbol: symbol, totalSharesIssued: 1000000 }
      }));
      
      const myToken: TokenData = {
        creatorId: 'user_me',
        currentPrice: initialPrice,
        priceChange24h: 100, // Doubled on first day!
        marketCap: initialPrice * 1000000,
        holders: 1,
        history: Array(20).fill({ time: 'IPO', price: initialPrice })
      };
      setLiveTokens(prev => ({ ...prev, 'user_me': myToken }));
      
      const myCreator: Creator = {
        id: 'user_me',
        username: '我 (My IPO)',
        handle: '@me',
        avatarUrl: 'https://ui-avatars.com/api/?name=Me&background=random',
        followers: 0,
        isLive: false,
        stockSymbol: symbol,
        ipoDate: new Date().toISOString(),
        isUser: true
      };
      setLiveCreators(prev => [myCreator, ...prev]);
    } else {
       // Existing user logic: Pump the stock
       setLiveTokens(prev => ({
          ...prev,
          'user_me': {
             ...prev['user_me'],
             currentPrice: initialPrice,
             priceChange24h: prev['user_me'].priceChange24h + 5
          }
       }));
    }

    const myVideo: Video = {
      id: `v_me_${Date.now()}`,
      creatorId: 'user_me',
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4", 
      thumbnailUrl: "https://picsum.photos/400/800",
      description: description,
      tags: ['IPO', 'New'],
      likes: 0,
      comments: 0,
      shares: 0
    };

    setLiveVideos(prev => [myVideo, ...prev]);
    setShowPublish(false);
    setCurrentView('FEED'); // Go to feed to see video
    triggerNotification(isFirstTime ? `IPO成功! 代码 ${symbol} 已挂牌` : '发布成功！股价上涨 +5%', 'info');
  };

  const activeCreator = liveCreators.find(c => c.id === activeTradeCreatorId);
  const activeToken = activeTradeCreatorId ? liveTokens[activeTradeCreatorId] : null;
  const ownedAmount = activeTradeCreatorId ? appState.portfolio.find(p => p.creatorId === activeTradeCreatorId)?.amount || 0 : 0;

  return (
    <div className="h-screen w-screen bg-black text-white overflow-hidden flex flex-col font-sans select-none">
      <NotificationToast message={notification.msg} type={notification.type} visible={showNotification} />

      {/* Energy HUD */}
      <div className="absolute top-4 right-4 z-50 flex flex-col items-end gap-1 pointer-events-none">
        <div className="flex items-center gap-1 bg-black/40 backdrop-blur rounded-full px-3 py-1 border border-yellow-500/30">
           <Zap className={`w-3 h-3 ${appState.energy < 20 ? 'text-red-500 animate-pulse' : 'text-yellow-400'}`} fill="currentColor" />
           <span className="text-xs font-bold font-mono">{appState.energy}/{appState.maxEnergy}</span>
        </div>
        <div className="w-20 h-1 bg-gray-800 rounded-full overflow-hidden">
           <div 
             className={`h-full transition-all duration-500 ${appState.energy < 20 ? 'bg-red-500' : 'bg-yellow-400'}`} 
             style={{ width: `${(appState.energy / appState.maxEnergy) * 100}%` }}
           />
        </div>
      </div>

      {/* Main View Router */}
      <main className="flex-1 relative overflow-hidden">
         {currentView === 'FEED' && (
           <VideoFeed 
              videos={liveVideos}
              creators={liveCreators}
              tokens={liveTokens}
              energy={appState.energy}
              onTrade={handleTradeRequest}
              onPump={handlePump}
           />
         )}
         {currentView === 'DISCOVER' && (
           <DiscoverView 
             creators={liveCreators}
             tokens={liveTokens}
             onNavigateToFeed={() => setCurrentView('FEED')}
           />
         )}
         {currentView === 'PROFILE' && (
           <ProfileView 
             state={appState}
             tokens={liveTokens}
             creators={liveCreators}
             videos={liveVideos}
           />
         )}

         <PortfolioOverlay 
           isOpen={showPortfolio} 
           onClose={() => setShowPortfolio(false)}
           state={appState}
           tokens={liveTokens}
           creators={liveCreators}
         />

         <PublishModal 
            isOpen={showPublish}
            onClose={() => setShowPublish(false)}
            onPublish={handlePublish}
            isFirstTime={!appState.userParams?.isCreator}
         />
      </main>

      {/* Bottom Navigation */}
      <nav className="h-16 bg-black/95 border-t border-gray-800 grid grid-cols-5 items-center justify-items-center z-40 pb-safe">
        <button 
          className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'FEED' ? 'text-white' : 'text-gray-500'}`} 
          onClick={() => setCurrentView('FEED')}
        >
          <Home className="w-6 h-6" />
          <span className="text-[10px] font-bold">首页</span>
        </button>
        
        <button 
          className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'DISCOVER' ? 'text-white' : 'text-gray-500'}`}
          onClick={() => setCurrentView('DISCOVER')}
        >
          <Search className="w-6 h-6" />
          <span className="text-[10px] font-bold">发现</span>
        </button>

        <button 
          className="flex flex-col items-center justify-center -mt-4 active:scale-90 transition-transform"
          onClick={() => setShowPublish(true)}
        >
           <div className="bg-gradient-to-r from-red-500 to-purple-600 w-12 h-8 rounded-lg flex items-center justify-center shadow-lg shadow-red-900/50">
             <PlusSquare className="w-5 h-5 text-white" />
           </div>
        </button>

        <button 
          className={`flex flex-col items-center gap-1 transition-colors ${showPortfolio ? 'text-white' : 'text-gray-500'}`}
          onClick={() => setShowPortfolio(true)}
        >
          <Wallet className="w-6 h-6" />
          <span className="text-[10px] font-bold">钱包</span>
        </button>

        <button 
          className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'PROFILE' ? 'text-white' : 'text-gray-500'}`}
          onClick={() => setCurrentView('PROFILE')}
        >
          <User className="w-6 h-6" />
          <span className="text-[10px] font-bold">我</span>
        </button>
      </nav>

      {/* Trade Modal Layer */}
      {activeCreator && activeToken && (
        <TradeModal 
          isOpen={tradeModalOpen}
          onClose={() => setTradeModalOpen(false)}
          action={tradeAction}
          creator={activeCreator}
          token={activeToken}
          maxAfford={appState.balance}
          ownedAmount={ownedAmount}
          onExecute={executeTrade}
        />
      )}
    </div>
  );
}

export default App;
