
export interface Creator {
  id: string;
  username: string;
  handle: string;
  avatarUrl: string;
  followers: number;
  isLive: boolean;
  stockSymbol: string;
  ipoDate: string;
  description?: string;
  isUser?: boolean;
}

export interface TokenData {
  creatorId: string;
  currentPrice: number;
  priceChange24h: number; // Percentage
  marketCap: number;
  holders: number;
  history: { time: string; price: number }[];
}

export interface Video {
  id: string;
  creatorId: string;
  videoUrl: string;
  thumbnailUrl: string;
  description: string;
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
}

export interface UserPortfolioItem {
  creatorId: string;
  amount: number;
  avgBuyPrice: number;
}

export interface AppState {
  balance: number;
  portfolio: UserPortfolioItem[];
  energy: number;    // 0-100, cost for pumping
  maxEnergy: number; 
  userParams?: {
    isCreator: boolean;
    stockSymbol: string;
    totalSharesIssued: number;
  }
}

export type ViewType = 'FEED' | 'DISCOVER' | 'PROFILE';
