import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts'

const COLORS = ['#3b55f5', '#6080ff', '#94aeff', '#c0cfff', '#dde6ff']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl px-3 py-2 shadow-lg text-sm">
      <p className="text-slate-400 mb-1 max-w-[160px] truncate">{label}</p>
      <p className="text-brand-400 font-semibold">{payload[0].value} orders</p>
    </div>
  )
}

export default function TopProductsBarChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 0, bottom: 0 }}
        barCategoryGap="25%"
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#252a3a" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fill: '#64748b', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={100}
          tickFormatter={(v) => v?.length > 14 ? `${v.slice(0, 14)}…` : v}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#252a3a' }} />
        <Bar dataKey="orders" radius={[0, 6, 6, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
