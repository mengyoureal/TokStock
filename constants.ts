
import { Creator, TokenData, Video } from './types';

// Public domain sample videos
const SAMPLE_VIDEOS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4"
];

export const CREATORS: Creator[] = [
  {
    id: 'c1',
    username: '舞王杰克',
    handle: '@dance_jack',
    avatarUrl: 'https://picsum.photos/id/64/100/100',
    followers: 1500000,
    isLive: true,
    stockSymbol: '$DANC',
    ipoDate: '2023-05-12',
    description: "用舞步丈量世界，每一跳都是涨停板。"
  },
  {
    id: 'c2',
    username: '极客莎拉',
    handle: '@sarah.tech',
    avatarUrl: 'https://picsum.photos/id/65/100/100',
    followers: 850000,
    isLive: false,
    stockSymbol: '$TECH',
    ipoDate: '2023-08-20',
    description: "硬核评测，在这个泡沫时代寻找真正的价值。"
  },
  {
    id: 'c3',
    username: '马里奥大厨',
    handle: '@mariocooks',
    avatarUrl: 'https://picsum.photos/id/22/100/100',
    followers: 2300000,
    isLive: false,
    stockSymbol: '$CHEF',
    ipoDate: '2022-11-01',
    description: "不仅要在厨房加点盐，还要在你的投资组合里加点甜。"
  },
  {
    id: 'c4',
    username: '流浪爱丽丝',
    handle: '@alicetravels',
    avatarUrl: 'https://picsum.photos/id/91/100/100',
    followers: 420000,
    isLive: true,
    stockSymbol: '$TRIP',
    ipoDate: '2024-01-15',
    description: "一直在路上。寻找下一个风口，就像寻找下一个景点。"
  }
];

// Generate mock history data
const generateHistory = (basePrice: number) => {
  const history = [];
  let current = basePrice;
  for (let i = 0; i < 40; i++) {
    current = current * (1 + (Math.random() * 0.1 - 0.04)); 
    history.push({ time: `${i}m`, price: parseFloat(current.toFixed(2)) });
  }
  return history;
};

export const TOKENS: Record<string, TokenData> = {
  'c1': {
    creatorId: 'c1',
    currentPrice: 42.50,
    priceChange24h: 5.2,
    marketCap: 42500000,
    holders: 12050,
    history: generateHistory(40)
  },
  'c2': {
    creatorId: 'c2',
    currentPrice: 12.80,
    priceChange24h: -2.1,
    marketCap: 10500000,
    holders: 3400,
    history: generateHistory(13)
  },
  'c3': {
    creatorId: 'c3',
    currentPrice: 156.20,
    priceChange24h: 12.5,
    marketCap: 156200000,
    holders: 45000,
    history: generateHistory(140)
  },
  'c4': {
    creatorId: 'c4',
    currentPrice: 8.45,
    priceChange24h: 0.8,
    marketCap: 845000,
    holders: 890,
    history: generateHistory(8.4)
  }
};

export const VIDEOS: Video[] = [
  {
    id: 'v1',
    creatorId: 'c1',
    videoUrl: SAMPLE_VIDEOS[0],
    thumbnailUrl: 'https://picsum.photos/id/100/400/800',
    description: "新动作首发！每一次点赞都在为股价注入燃料！🚀 #DANC #涨停",
    tags: ['舞蹈', '热门', '蓝筹股'],
    likes: 45200,
    comments: 1200,
    shares: 850
  },
  {
    id: 'v2',
    creatorId: 'c2',
    videoUrl: SAMPLE_VIDEOS[1],
    thumbnailUrl: 'https://picsum.photos/id/101/400/800',
    description: "显卡算力大比拼。科技股的价值回归？ #TECH #评测",
    tags: ['科技', '硬核', '价值投资'],
    likes: 12500,
    comments: 3400,
    shares: 2100
  },
  {
    id: 'v3',
    creatorId: 'c3',
    videoUrl: SAMPLE_VIDEOS[2],
    thumbnailUrl: 'https://picsum.photos/id/102/400/800',
    description: "独家秘方披露。这不仅是面，这是流动的黄金。🍝 #美食",
    tags: ['美食', '消费升级', '防御性资产'],
    likes: 89000,
    comments: 560,
    shares: 12000
  },
  {
    id: 'v4',
    creatorId: 'c4',
    videoUrl: SAMPLE_VIDEOS[3],
    thumbnailUrl: 'https://picsum.photos/id/103/400/800',
    description: "迷失深山。信号很弱，但$TRIP的K线很强。 #旅行",
    tags: ['旅行', '潜力股', '探险'],
    likes: 3400,
    comments: 120,
    shares: 50
  }
];
