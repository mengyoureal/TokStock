
import React, { useState } from 'react';
import { X, Rocket, Upload, Film } from 'lucide-react';

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish: (description: string) => void;
  isFirstTime: boolean;
}

export const PublishModal: React.FC<PublishModalProps> = ({ isOpen, onClose, onPublish, isFirstTime }) => {
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  if (!isOpen) return null;

  const handlePublish = () => {
    setIsUploading(true);
    // Simulate network delay
    setTimeout(() => {
      onPublish(description);
      setDescription('');
      setIsUploading(false);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="bg-gray-900 w-full max-w-md rounded-3xl border border-gray-800 shadow-2xl overflow-hidden relative">
        
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-800 z-10">
          <X className="text-gray-400" />
        </button>

        <div className="p-8">
          <div className="flex flex-col items-center mb-8">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-lg ${isFirstTime ? 'bg-gradient-to-br from-purple-500 to-blue-600 shadow-purple-900/50' : 'bg-gray-800'}`}>
              {isFirstTime ? <Rocket className="w-8 h-8 text-white animate-bounce" /> : <Film className="w-8 h-8 text-white" />}
            </div>
            <h2 className="text-2xl font-bold text-white">
              {isFirstTime ? 'IPO 上市申请' : '发布新作品'}
            </h2>
            <p className="text-gray-400 text-sm mt-2 text-center">
              {isFirstTime ? '发布你的第一个视频，自动生成股票代码并挂牌交易。' : '发布新视频有助于维持股价和提高市值。'}
            </p>
          </div>

          <div className="space-y-6">
            {/* Mock Upload Area */}
            <div className="border-2 border-dashed border-gray-700 rounded-xl h-32 flex flex-col items-center justify-center bg-gray-800/50 text-gray-500 hover:border-purple-500 hover:text-purple-400 transition-colors cursor-pointer">
               <Upload className="w-8 h-8 mb-2" />
               <span className="text-xs font-bold">点击上传视频 (模拟)</span>
            </div>

             {/* Description */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">作品描述 / 财报摘要</label>
              <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-purple-500 transition-all resize-none h-24 placeholder:text-gray-600"
                  placeholder="说点什么来吸引投资者..."
                />
            </div>

            <button 
              onClick={handlePublish}
              disabled={!description || isUploading}
              className={`w-full py-4 rounded-xl font-bold text-lg tracking-wide shadow-lg transition-all flex items-center justify-center gap-2
                ${description && !isUploading 
                  ? isFirstTime ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:scale-[1.02]' : 'bg-white text-black hover:bg-gray-200'
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed'}
              `}
            >
              {isUploading ? (
                 <>正在上链...</>
              ) : (
                 <>{isFirstTime ? '立即敲钟上市 (IPO)' : '发布并注入热度'}</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
