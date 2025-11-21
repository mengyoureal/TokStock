
import React, { useState, useRef, useEffect } from 'react';
import { Video, Creator, TokenData } from '../types';
import { VideoCard } from './VideoCard';

interface VideoFeedProps {
  videos: Video[];
  creators: Creator[];
  tokens: Record<string, TokenData>;
  energy: number;
  onTrade: (creatorId: string, action: 'BUY' | 'SELL') => void;
  onPump: (creatorId: string) => void; // New prop for "Like = Pump"
}

export const VideoFeed: React.FC<VideoFeedProps> = ({ videos, creators, tokens, energy, onTrade, onPump }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (containerRef.current) {
      const { scrollTop, clientHeight } = containerRef.current;
      const index = Math.round(scrollTop / clientHeight);
      if (index !== activeIndex) {
        setActiveIndex(index);
      }
    }
  };

  return (
    <div 
      ref={containerRef}
      onScroll={handleScroll}
      className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar bg-black"
    >
      {videos.map((video, index) => {
        const creator = creators.find(c => c.id === video.creatorId)!;
        const token = tokens[video.creatorId];
        return (
          <div key={video.id} className="h-full w-full snap-start relative">
            <VideoCard 
              video={video}
              creator={creator}
              token={token}
              isActive={index === activeIndex}
              currentEnergy={energy}
              onTrade={onTrade}
              onPump={onPump}
            />
          </div>
        );
      })}
    </div>
  );
};
