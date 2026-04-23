import { useState, useEffect, useRef } from 'react'
import BlotterGrid from './components/BlotterGrid'
import PivotView from './components/PivotView'
import ManualControlForm from './components/ManualControlForm'
import PriceVolumeChart from './components/PriceVolumeChart'
import { Activity, Settings2, BarChart2, Table, X } from 'lucide-react'

function App() {
  const [trades, setTrades] = useState([])
  const [chaosConfig, setChaosConfig] = useState({ enabled: true, interval: 2.0 })
  const [view, setView] = useState('grid') // 'grid' | 'pivot'
  const [notifications, setNotifications] = useState([])
  const ws = useRef(null)

  useEffect(() => {
    // In a real app, you'd handle reconnects.
    ws.current = new WebSocket('ws://localhost:8000/ws/trades')

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'INIT') {
        setTrades(data.data)
      } else if (data.type === 'NEW_TRADE') {
        setTrades(prev => [data.data, ...prev].slice(0, 100))
      } else if (data.type === 'TRADE_UPDATED') {
        setTrades(prev => prev.map(t => t.id === data.data.id ? data.data : t))
      } else if (data.type === 'CHAOS_UPDATED') {
        setChaosConfig(data.data)
      } else if (data.type === 'NOTIFICATION') {
        const id = Date.now()
        setNotifications(prev => [...prev, { id, ...data.data }])
        setTimeout(() => {
          setNotifications(prev => prev.filter(n => n.id !== id))
        }, 5000)
      }
    }

    return () => {
      if (ws.current) ws.current.close()
    }
  }, [])

  const handleAddTrade = (tradeData) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: 'ADD_TRADE', data: tradeData }))
    }
  }

  const handleCancelTrade = (id) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: 'CANCEL_TRADE', data: { id } }))
    }
  }

  const handleChaosChange = (newConfig) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: 'UPDATE_CHAOS', data: newConfig }))
    }
  }

  return (
    <div className="min-h-screen p-6 bg-slate-950 text-slate-200 font-sans">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div className="flex items-center gap-3">
          <Activity className="w-8 h-8 text-blue-500" />
          <h1 className="text-3xl font-bold tracking-tight text-white">Trade Blotter</h1>
        </div>
        
        <div className="flex items-center gap-6 bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-lg">
          <div className="flex items-center gap-3">
            <Settings2 className="w-5 h-5 text-slate-400" />
            <span className="font-semibold text-slate-300">Chaos Mode</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={chaosConfig.enabled} onChange={(e) => handleChaosChange({ ...chaosConfig, enabled: e.target.checked })} />
              <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          {chaosConfig.enabled && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-400">Interval ({chaosConfig.interval}s)</span>
              <input type="range" min="0.5" max="5.0" step="0.5" value={chaosConfig.interval} onChange={(e) => handleChaosChange({ ...chaosConfig, interval: parseFloat(e.target.value) })} className="w-32 accent-blue-500" />
            </div>
          )}
        </div>
      </header>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 xl:col-span-9 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[500px]">
            <div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
              <div className="flex gap-2 bg-slate-800 p-1 rounded-lg">
                <button onClick={() => setView('grid')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${view === 'grid' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}>
                  <Table className="w-4 h-4" /> Grid
                </button>
                <button onClick={() => setView('pivot')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${view === 'pivot' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}>
                  <BarChart2 className="w-4 h-4" /> Pivot
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-auto bg-slate-900">
              {view === 'grid' ? (
                <BlotterGrid trades={trades} onCancel={handleCancelTrade} />
              ) : (
                <PivotView trades={trades} />
              )}
            </div>
          </div>
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
             <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-purple-400"/> Price & Volume Trends
             </h3>
             <PriceVolumeChart trades={trades} />
          </div>
        </div>

        <div className="col-span-12 xl:col-span-3 flex flex-col gap-6">
          <ManualControlForm onAddTrade={handleAddTrade} />
          
          <div className="flex flex-col gap-2">
            {notifications.map(n => (
              <div key={n.id} className={`relative p-3 pr-8 rounded-lg shadow-xl border transition-all ${n.status === 'FAILED' ? 'bg-red-900/90 border-red-500 text-white' : n.status === 'PARTIAL' ? 'bg-amber-900/90 border-amber-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-200'}`}>
                <button 
                  onClick={() => setNotifications(prev => prev.filter(notif => notif.id !== n.id))}
                  className="absolute top-1.5 right-1.5 p-1 rounded-full hover:bg-white/20 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <p className="text-sm font-bold">{n.status}</p>
                <p className="text-xs opacity-90 leading-tight">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>


    </div>
  )
}

export default App
