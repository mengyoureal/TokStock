import React, { useState } from 'react';
import { Creator, TokenData } from '../types';
import { X, Wallet, Info } from 'lucide-react';

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  action: 'BUY' | 'SELL';
  creator: Creator;
  token: TokenData;
  maxAfford: number;
  ownedAmount: number;
  onExecute: (amount: number) => void;
}

export const TradeModal: React.FC<TradeModalProps> = ({
  isOpen, onClose, action, creator, token, maxAfford, ownedAmount, onExecute
}) => {
  const [amount, setAmount] = useState<string>('1');

  if (!isOpen) return null;

  const numAmount = parseFloat(amount) || 0;
  const totalCost = numAmount * token.currentPrice;
  const isValid = numAmount > 0 && (action === 'BUY' ? totalCost <= maxAfford : numAmount <= ownedAmount);
  
  // Chinese Color Scheme: Buy (Red), Sell (Green)
  const actionColorClass = action === 'BUY' ? 'text-red-500' : 'text-green-500';
  const btnColorClass = action === 'BUY' ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600';
  const actionLabel = action === 'BUY' ? '买入' : '卖出';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center sm:p-4 animate-in fade-in duration-200">
      <div className="bg-gray-900 w-full sm:w-[400px] sm:rounded-2xl rounded-t-2xl border border-gray-800 shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 flex justify-between items-center border-b border-gray-800">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span className={actionColorClass}>{actionLabel}</span>
              <span>{creator.stockSymbol}</span>
            </h2>
            <p className="text-xs text-gray-400">@{creator.username}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full">
            <X className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          
          <div className="flex justify-between items-center">
             <span className="text-gray-400">当前价格</span>
             <span className="text-xl font-bold font-mono">${token.currentPrice.toFixed(2)}</span>
          </div>

          {/* Input */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400 uppercase font-bold">
              <label>数量</label>
              <span>可用: {action === 'BUY' ? `$${maxAfford.toFixed(2)}` : `${ownedAmount} 股`}</span>
            </div>
            <div className="relative">
               <input 
                 type="number" 
                 value={amount}
                 onChange={(e) => setAmount(e.target.value)}
                 className="w-full bg-gray-800 border border-gray-700 rounded-lg p-4 text-2xl font-mono focus:outline-none focus:border-blue-500 transition-colors"
                 placeholder="0"
               />
               <button 
                onClick={() => setAmount(action === 'BUY' ? Math.floor(maxAfford / token.currentPrice).toString() : ownedAmount.toString())}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs bg-gray-700 px-2 py-1 rounded text-blue-300 hover:text-blue-200"
               >
                 最大
               </button>
            </div>
          </div>

          {/* Calculation */}
          <div className="bg-gray-800/50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
               <span className="text-gray-400">预估总额</span>
               <span className="font-bold">${totalCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
               <span className="text-gray-400">手续费 (1%)</span>
               <span className="font-bold">${(totalCost * 0.01).toFixed(2)}</span>
            </div>
          </div>

          {/* Error / Info */}
          {!isValid && numAmount > 0 && (
             <div className="flex items-center gap-2 text-red-400 text-sm bg-red-900/20 p-3 rounded">
                <Info className="w-4 h-4" />
                {action === 'BUY' ? '余额不足' : '持仓不足'}
             </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-800">
           <button 
             disabled={!isValid}
             onClick={() => { onExecute(numAmount); onClose(); }}
             className={`w-full py-4 rounded-xl font-bold text-lg tracking-wide transition-all text-white ${
                !isValid ? 'bg-gray-800 text-gray-500 cursor-not-allowed' :
                `${btnColorClass} hover:scale-[1.02]`
             }`}
           >
             确认 {actionLabel}
           </button>
        </div>
      </div>
    </div>
  );
};