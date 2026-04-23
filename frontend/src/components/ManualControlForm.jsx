import { useState } from 'react'

function ManualControlForm({ onAddTrade }) {
  const [symbol, setSymbol] = useState('AAPL')
  const [side, setSide] = useState('BUY')
  const [quantity, setQuantity] = useState(10)
  const [price, setPrice] = useState(150.00)

  const handleSubmit = (e) => {
    e.preventDefault()
    onAddTrade({ symbol, side, quantity: parseFloat(quantity), price: parseFloat(price) })
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl">
      <h2 className="text-xl font-bold text-white mb-6">New Trade</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Symbol</label>
          <select 
            value={symbol} 
            onChange={(e) => setSymbol(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="AAPL">AAPL</option>
            <option value="NVDA">NVDA</option>
            <option value="TSLA">TSLA</option>
            <option value="MSFT">MSFT</option>
            <option value="BTC">BTC</option>
            <option value="ETH">ETH</option>
            <option value="AMZN">AMZN</option>
            <option value="GOOGL">GOOGL</option>
            <option value="META">META</option>
            <option value="NFLX">NFLX</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Side</label>
          <div className="flex gap-2">
            <button 
              type="button"
              onClick={() => setSide('BUY')}
              className={`flex-1 py-2 rounded-lg font-bold transition-colors ${side === 'BUY' ? 'bg-green-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
            >
              BUY
            </button>
            <button 
              type="button"
              onClick={() => setSide('SELL')}
              className={`flex-1 py-2 rounded-lg font-bold transition-colors ${side === 'SELL' ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
            >
              SELL
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Quantity</label>
          <input 
            type="number" 
            step="0.01"
            min="0.01"
            max="1000000"
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Price</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <span className="text-slate-400 font-mono">$</span>
            </div>
            <input 
              type="number" 
              step="0.01"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg py-2.5 pr-2.5 pl-8 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
            />
          </div>
        </div>

        <button 
          type="submit"
          className="w-full py-3 mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg hover:shadow-blue-500/25 transition-all active:scale-[0.98]"
        >
          Submit Order
        </button>
      </form>
    </div>
  )
}

export default ManualControlForm
