import React, { useState, useMemo, useCallback } from 'react';
import { getParsedShopData, getUniqueItems } from './data';
import { calculateOptimalPath } from './utils';
import { OptimizationResult, CartItem, ShopItem } from './types';
import ItemRow from './components/ItemRow';
import ResultsSection from './components/ResultsSection';

const App: React.FC = () => {
  // --- State ---
  const [searchTerm, setSearchTerm] = useState('');
  // We only store items that have a quantity > 0 to save memory, or map for O(1) access
  const [cartMap, setCartMap] = useState<Map<string, number>>(new Map());
  const [result, setResult] = useState<OptimizationResult | null>(null);

  // --- Data Loading ---
  // Memoize raw data parsing so it only happens once
  const shopData: ShopItem[] = useMemo(() => getParsedShopData(), []);
  const allUniqueItemNames: string[] = useMemo(() => getUniqueItems(shopData), [shopData]);

  // --- Handlers ---
  
  const handleQuantityChange = useCallback((name: string, qty: number) => {
    setCartMap(prev => {
      const newMap = new Map(prev);
      if (qty <= 0) {
        newMap.delete(name);
      } else {
        newMap.set(name, qty);
      }
      return newMap;
    });
    // Invalidate previous result if cart changes
    if (result) setResult(null);
  }, [result]);

  const handleCalculate = () => {
    if (cartMap.size === 0) return;

    // Convert cartMap to CartItem[]
    const cartItems: CartItem[] = Array.from(cartMap.entries()).map(([name, qty]) => ({
      item_name: name,
      quantity: qty,
      price: 0 // Will be determined by algo
    }));

    const optimized = calculateOptimalPath(shopData, cartItems);
    setResult(optimized);
  };

  const handleClearCart = () => {
    if (window.confirm("確定要清空所有已選物品嗎？")) {
      setCartMap(new Map());
      setResult(null);
    }
  };

  // --- Filtering & Sorting ---
  const displayItems = useMemo(() => {
    const term = searchTerm.toLowerCase();
    // 1. Filter based on search term or if already in cart (always show cart items in search to avoid losing context)
    let filtered = allUniqueItemNames.filter(name => 
      name.toLowerCase().includes(term) || 
      (cartMap.has(name) && cartMap.get(name)! > 0)
    );

    // 2. Sort: Selected items (qty > 0) go to top, then alphabetical
    filtered.sort((a, b) => {
        const aSelected = (cartMap.get(a) || 0) > 0;
        const bSelected = (cartMap.get(b) || 0) > 0;
        if (aSelected && !bSelected) return -1;
        if (!aSelected && bSelected) return 1;
        // Tie-break with alphabetical order
        return a.localeCompare(b);
    });

    // 3. Limit initial render if search is empty to avoid rendering 100+ items at once (optional performance tweak, keeping it simple for now)
    // If user is searching, show all matches. If not, show top 50 (which includes all selected items due to sort)
    if (!searchTerm) {
        return filtered.slice(0, 50);
    }
    return filtered;
  }, [allUniqueItemNames, searchTerm, cartMap]);

  const totalSelectedItems = cartMap.size;

  return (
    <div className="max-w-4xl mx-auto p-4 pb-32">
      {/* Header */}
      <header className="mb-8 text-center pt-8">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 mb-2">
          FF14 素材購買路徑優化器
        </h1>
        <p className="text-slate-400">
          輸入所需素材數量，自動計算最少傳送次數的購買方案。
        </p>
      </header>

      {/* Controls */}
      <div className="sticky top-4 z-10 bg-slate-950/90 backdrop-blur-md p-4 rounded-xl border border-slate-800 shadow-lg mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              placeholder="搜尋素材名稱 (例如: 銅沙)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
             <button
              onClick={handleClearCart}
              disabled={totalSelectedItems === 0}
              className="px-4 py-3 bg-slate-800 text-slate-300 rounded-lg font-semibold hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              清空
            </button>
          </div>
        </div>
      </div>

      {/* Item List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
        {displayItems.map(name => (
          <ItemRow
            key={name}
            name={name}
            quantity={cartMap.get(name) || 0}
            onQuantityChange={handleQuantityChange}
          />
        ))}
        {!searchTerm && allUniqueItemNames.length > 50 && (
          <div className="col-span-full text-center text-slate-500 py-4 italic">
            ... 請輸入關鍵詞搜尋更多素材 ...
          </div>
        )}
        {displayItems.length === 0 && (
           <div className="col-span-full text-center text-slate-500 py-8">
             未找到相關素材
           </div>
        )}
      </div>

      {/* Results Section */}
      <ResultsSection result={result} />

      {/* Floating Action Bar */}
      <div className={`fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 p-4 shadow-xl transition-transform transform ${totalSelectedItems > 0 ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <span className="text-slate-400 text-sm">已選素材:</span>
            <span className="ml-2 text-2xl font-bold text-white">{totalSelectedItems}</span>
            <span className="ml-1 text-slate-400 text-sm">種</span>
          </div>
          <button
            onClick={handleCalculate}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow-lg hover:shadow-indigo-500/30 transition-all flex items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 7m0 13V7m0 0L9.553 4.553A1 1 0 009 3.553V15" />
            </svg>
            計算最優路徑
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;