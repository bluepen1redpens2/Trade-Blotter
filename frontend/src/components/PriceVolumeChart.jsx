import { useMemo } from 'react'
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts'
import { format } from 'date-fns'

function PriceVolumeChart({ trades }) {
  const chartData = useMemo(() => {
    // Group recent trades by minute or take the last 30 trades and reverse them for chronological order
    const validTrades = trades.filter(t => t.status !== 'CANCELLED').slice(0, 30).reverse()
    return validTrades.map(t => ({
      time: format(new Date(t.timestamp), 'HH:mm:ss'),
      price: t.price,
      volume: t.quantity,
      symbol: t.symbol,
      side: t.side
    }))
  }, [trades])

  if (chartData.length === 0) {
    return <div className="h-64 flex items-center justify-center text-slate-500">Waiting for data...</div>
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-700 p-3 rounded-lg shadow-xl">
          <p className="text-slate-300 text-sm mb-2">{label} - <span className="font-bold text-white">{payload[0].payload.symbol}</span></p>
          <p className="text-blue-400 font-mono text-sm">Price: ${payload[0].value.toFixed(2)}</p>
          <p className="text-emerald-400 font-mono text-sm">Volume: {payload[1].value.toFixed(4)}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis 
            dataKey="time" 
            stroke="#94a3b8" 
            fontSize={12} 
            tickMargin={10}
            minTickGap={30}
          />
          <YAxis 
            yAxisId="left" 
            stroke="#94a3b8" 
            fontSize={12} 
            domain={['auto', 'auto']}
            tickFormatter={(val) => `$${val}`}
          />
          <YAxis 
            yAxisId="right" 
            orientation="right" 
            stroke="#94a3b8" 
            fontSize={12}
            hide // hide volume axis to keep it clean, or keep it visible
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar yAxisId="right" dataKey="volume" fill="#10b981" opacity={0.3} name="Volume" barSize={20} radius={[4, 4, 0, 0]} />
          <Line yAxisId="left" type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3, fill: '#3b82f6' }} activeDot={{ r: 6 }} name="Price" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

export default PriceVolumeChart
