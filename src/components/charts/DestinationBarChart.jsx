import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts'

const COLORS = ['#3b55f5','#6080ff','#10b981','#f59e0b','#f43f5e','#8b5cf6','#06b6d4','#84cc16']

const CustomTooltip = ({ active, payload, label, mode }) => {
  if (!active || !payload?.length) return null
  const val = payload[0].value
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl px-3 py-2 shadow-lg text-sm max-w-[200px]">
      <p className="text-slate-600 mb-1 truncate font-medium">{label}</p>
      <p className="font-semibold" style={{ color: payload[0].fill }}>
        {mode === 'revenue' ? `$${val.toLocaleString()}` : `${val} orders`}
      </p>
    </div>
  )
}

export default function DestinationBarChart({ data = [], mode = 'revenue', height = 260 }) {
  const dataKey = mode === 'revenue' ? 'revenue' : 'orders'
  const top = data.slice(0, 8)

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={top}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 0, bottom: 0 }}
        barCategoryGap="20%"
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#252a3a" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fill: '#64748b', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={v => mode === 'revenue'
            ? (v >= 1000 ? `$${(v/1000).toFixed(0)}k` : `$${v}`)
            : v
          }
        />
        <YAxis
          type="category"
          dataKey="destination_name"
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={96}
          tickFormatter={v => v?.length > 12 ? `${v.slice(0, 12)}…` : v}
        />
        <Tooltip content={<CustomTooltip mode={mode} />} cursor={{ fill: '#1e2234' }} />
        <Bar dataKey={dataKey} radius={[0, 4, 4, 0]}>
          {top.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
