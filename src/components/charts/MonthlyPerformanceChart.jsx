import { ResponsiveContainer, BarChart, Bar, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from 'recharts'

function formatTick(value) {
  if (value == null) return ''
  return `${value}`.slice(5)
}

export default function MonthlyPerformanceChart({ monthlyRevenue = [], monthlyOrders = [] }) {
  const data = monthlyRevenue.map((item, index) => ({
    month: item.month,
    revenue: item.value ?? 0,
    orders: monthlyOrders[index]?.value ?? 0,
  }))

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#252a3a" vertical={false} />
        <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={formatTick} />
        <YAxis yAxisId="left" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`} />
        <YAxis yAxisId="right" orientation="right" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip />
        <Legend />
        <Bar yAxisId="left" dataKey="revenue" fill="#3b55f5" radius={[4, 4, 0, 0]} name="Revenue" />
        <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#10b981" strokeWidth={2} dot={false} name="Orders" />
      </BarChart>
    </ResponsiveContainer>
  )
}
