import { useState, useEffect, useRef } from 'react'
import { format } from 'date-fns'
import { Filter, XCircle } from 'lucide-react'

const COLUMNS = [
  { id: 'id', label: 'ID', width: 'w-24' },
  { id: 'timestamp', label: 'Time', width: 'w-32' },
  { id: 'symbol', label: 'Symbol', width: 'w-24' },
  { id: 'side', label: 'Side', width: 'w-20' },
  { id: 'quantity', label: 'Qty', width: 'w-24' },
  { id: 'price', label: 'Price', width: 'w-24' },
  { id: 'status', label: 'Status', width: 'w-28' },
  { id: 'actions', label: '', width: 'w-20' }
]

function BlotterGrid({ trades, onCancel }) {
  const [visibleColumns, setVisibleColumns] = useState(COLUMNS.map(c => c.id))
  const [showFilter, setShowFilter] = useState(false)
  const prevTradesRef = useRef(new Map())

  const toggleColumn = (colId) => {
    setVisibleColumns(prev => 
      prev.includes(colId) ? prev.filter(c => c !== colId) : [...prev, colId]
    )
  }

  return (
    <div className="relative h-full flex flex-col">
      <div className="absolute top-2 right-4 z-10">
        <div className="relative">
          <button 
            onClick={() => setShowFilter(!showFilter)}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sm rounded-md border border-slate-700 transition-colors"
          >
            <Filter className="w-4 h-4" /> Columns
          </button>
          
          {showFilter && (
            <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-xl p-2">
              {COLUMNS.filter(c => c.id !== 'actions').map(col => (
                <label key={col.id} className="flex items-center gap-2 p-2 hover:bg-slate-700 rounded cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={visibleColumns.includes(col.id)}
                    onChange={() => toggleColumn(col.id)}
                    className="rounded border-slate-600 bg-slate-900 text-blue-500 focus:ring-blue-500"
                  />
                  <span className="text-sm">{col.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-slate-900/95 backdrop-blur z-0 border-b border-slate-800">
            <tr>
              {COLUMNS.map(col => (
                visibleColumns.includes(col.id) && (
                  <th key={col.id} className={`p-4 text-sm font-semibold text-slate-400 ${col.width}`}>
                    {col.label}
                  </th>
                )
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {trades.map((trade, idx) => {
              const isNew = !prevTradesRef.current.has(trade.id)
              const statusChanged = prevTradesRef.current.get(trade.id)?.status !== trade.status
              const flashClass = isNew 
                ? (trade.side === 'BUY' ? 'animate-flash-green' : 'animate-flash-red') 
                : statusChanged ? 'animate-flash-red' : ''
              
              // Track for next render
              prevTradesRef.current.set(trade.id, trade)

              return (
                <tr key={trade.id} className={`hover:bg-slate-800/50 transition-colors group ${flashClass}`}>
                  {visibleColumns.includes('id') && (
                    <td className="p-4 text-sm text-slate-500 font-mono truncate max-w-[100px]" title={trade.id}>
                      {trade.id.split('-')[0]}
                    </td>
                  )}
                  {visibleColumns.includes('timestamp') && (
                    <td className="p-4 text-sm text-slate-300">
                      {format(new Date(trade.timestamp), 'HH:mm:ss.SSS')}
                    </td>
                  )}
                  {visibleColumns.includes('symbol') && (
                    <td className="p-4 text-sm font-bold text-white">
                      {trade.symbol}
                    </td>
                  )}
                  {visibleColumns.includes('side') && (
                    <td className="p-4">
                      <span className={`px-2 py-1 text-xs font-bold rounded-full ${trade.side === 'BUY' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                        {trade.side}
                      </span>
                    </td>
                  )}
                  {visibleColumns.includes('quantity') && (
                    <td className="p-4 text-sm text-slate-200">
                      {trade.quantity.toFixed(4)}
                    </td>
                  )}
                  {visibleColumns.includes('price') && (
                    <td className="p-4 text-sm font-mono text-slate-200">
                      ${trade.price.toFixed(2)}
                    </td>
                  )}
                  {visibleColumns.includes('status') && (
                    <td className="p-4">
                      <span className={`text-xs font-semibold ${trade.status === 'FILLED' ? 'text-slate-400' : trade.status === 'PENDING' ? 'text-amber-400' : trade.status === 'CANCELLED' ? 'text-slate-600 line-through' : 'text-red-500'}`}>
                        {trade.status}
                      </span>
                    </td>
                  )}
                  {visibleColumns.includes('actions') && (
                    <td className="p-4">
                      {trade.status === 'PENDING' && (
                        <button 
                          onClick={() => onCancel(trade.id)}
                          className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all"
                          title="Cancel Trade"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default BlotterGrid
