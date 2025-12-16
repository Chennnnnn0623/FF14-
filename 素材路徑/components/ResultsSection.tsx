import React from 'react';
import { OptimizationResult, RouteStep } from '../types';

interface ResultsSectionProps {
  result: OptimizationResult | null;
}

const ResultsSection: React.FC<ResultsSectionProps> = ({ result }) => {
  if (!result) return null;

  return (
    <div className="mt-8 bg-slate-900 rounded-xl border border-indigo-900/50 p-6 shadow-2xl">
      <h2 className="text-2xl font-bold text-indigo-400 mb-6 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        最優購買方案
      </h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 text-center">
          <div className="text-slate-400 text-sm mb-1">需訪問商店</div>
          <div className="text-3xl font-bold text-white">{result.totalShops}</div>
        </div>
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 text-center">
          <div className="text-slate-400 text-sm mb-1">預估總花費</div>
          <div className="text-3xl font-bold text-yellow-500">{result.totalCost.toLocaleString()} G</div>
        </div>
      </div>

      {/* Route List */}
      <div className="space-y-6">
        {result.routes.map((step: RouteStep, index) => (
          <div key={index} className="bg-slate-800 rounded-lg overflow-hidden border border-slate-700">
            {/* Header */}
            <div className="bg-slate-750 px-4 py-3 border-b border-slate-700 flex justify-between items-start md:items-center flex-col md:flex-row gap-2">
              <div className="flex items-center">
                <span className="bg-indigo-600 text-xs font-bold px-2 py-1 rounded mr-3 h-fit">STEP {index + 1}</span>
                <div>
                  <h3 className="font-bold text-lg text-white">{step.city}</h3>
                  <div className="text-sm text-slate-400">
                    <span className="text-indigo-300 font-medium">{step.npc_name}</span> • {step.location}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm text-slate-400">小計: </span>
                <span className="text-yellow-400 font-mono font-bold">{step.subtotal.toLocaleString()} G</span>
              </div>
            </div>

            {/* Table */}
            <div className="p-4">
              <table className="w-full text-sm text-left text-slate-300">
                <thead className="text-xs text-slate-500 uppercase bg-slate-800/50 border-b border-slate-700">
                  <tr>
                    <th className="px-2 py-2">物品</th>
                    <th className="px-2 py-2 text-center">數量</th>
                    <th className="px-2 py-2 text-right">單價</th>
                    <th className="px-2 py-2 text-right">金額</th>
                  </tr>
                </thead>
                <tbody>
                  {step.items_to_buy.map((item, idx) => (
                    <tr key={idx} className="border-b border-slate-700/50 last:border-none hover:bg-slate-700/30">
                      <td className="px-2 py-2 font-medium text-white">{item.name}</td>
                      <td className="px-2 py-2 text-center">{item.quantity}</td>
                      <td className="px-2 py-2 text-right text-slate-400">{item.unit_price} G</td>
                      <td className="px-2 py-2 text-right font-mono text-yellow-500/90">{item.cost.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResultsSection;