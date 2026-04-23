import { useMemo } from 'react'

function PivotView({ trades }) {
  const pivotData = useMemo(() => {
    const symbols = {}
    trades.forEach(trade => {
      if (trade.status === 'CANCELLED') return
      
      if (!symbols[trade.symbol]) {
        symbols[trade.symbol] = { totalVolume: 0, totalValue: 0, count: 0 }
      }
      symbols[trade.symbol].totalVolume += trade.quantity
      symbols[trade.symbol].totalValue += (trade.price * trade.quantity)
      symbols[trade.symbol].count += 1
    })

    return Object.entries(symbols).map(([symbol, data]) => ({
      symbol,
      totalVolume: data.totalVolume,
      avgPrice: data.totalValue / data.totalVolume,
      count: data.count
    })).sort((a, b) => b.totalVolume - a.totalVolume)
  }, [trades])

  return (
    <div className="p-6 h-full flex flex-col">
      <h2 className="text-xl font-bold mb-6 text-white">Aggregated Positions</h2>
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {pivotData.map(data => (
          <div key={data.symbol} className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 hover:bg-slate-800 transition-colors">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-white">{data.symbol}</h3>
              <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full">{data.count} trades</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400 text-sm">Avg Price</span>
                <span className="font-mono text-white">${data.avgPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 text-sm">Total Volume</span>
                <span className="font-mono text-white">{data.totalVolume.toFixed(4)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-700 pt-2 mt-2">
                <span className="text-slate-400 text-sm">Notional</span>
                <span className="font-mono text-emerald-400">${(data.avgPrice * data.totalVolume).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        ))}
        {pivotData.length === 0 && (
          <div className="col-span-full text-center text-slate-500 py-12">
            No active trades to display.
          </div>
        )}
      </div>
    </div>
  )
}

export default PivotView
