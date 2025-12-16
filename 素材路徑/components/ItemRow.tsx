import React from 'react';

interface ItemRowProps {
  name: string;
  quantity: number;
  onQuantityChange: (name: string, val: number) => void;
  // Optional: display price range or min price if useful, but not strictly required
}

const ItemRow: React.FC<ItemRowProps> = ({ name, quantity, onQuantityChange }) => {
  return (
    <div className="flex items-center justify-between p-3 bg-slate-800 rounded-lg border border-slate-700 hover:border-indigo-500 transition-colors">
      <div className="flex flex-col">
        <span className="font-medium text-slate-200">{name}</span>
      </div>
      <div className="flex items-center space-x-2">
        <button 
          onClick={() => onQuantityChange(name, Math.max(0, quantity - 1))}
          className="w-8 h-8 flex items-center justify-center bg-slate-700 hover:bg-slate-600 rounded text-slate-200"
        >
          -
        </button>
        <input
          type="number"
          min="0"
          value={quantity}
          onChange={(e) => {
            const val = parseInt(e.target.value, 10);
            onQuantityChange(name, isNaN(val) ? 0 : Math.max(0, val));
          }}
          className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-center text-white focus:outline-none focus:border-indigo-500"
        />
        <button 
          onClick={() => onQuantityChange(name, quantity + 1)}
          className="w-8 h-8 flex items-center justify-center bg-slate-700 hover:bg-slate-600 rounded text-slate-200"
        >
          +
        </button>
      </div>
    </div>
  );
};

export default React.memo(ItemRow);