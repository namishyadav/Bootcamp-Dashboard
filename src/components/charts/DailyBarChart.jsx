import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'

const CustomTooltip = ({ active, payload, label, valuePrefix = '', valueSuffix = '' }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl px-3 py-2 shadow-lg text-sm">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.fill }} className="font-semibold">
          {p.name}: {valuePrefix}{Number(p.value).toLocaleString()}{valueSuffix}
        </p>
      ))}
    </div>
  )
}

export default function DailyBarChart({
  data = [],
  dataKey = 'orders',
  name = 'Orders',
  color = '#3b55f5',
  valuePrefix = '',
  valueSuffix = '',
  height = 220,
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barCategoryGap="30%">
        <CartesianGrid strokeDasharray="3 3" stroke="#252a3a" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: '#64748b', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={v => v?.slice(5)} // MM-DD
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: '#64748b', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          width={44}
          tickFormatter={v =>
            v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v
          }
        />
        <Tooltip
          content={<CustomTooltip valuePrefix={valuePrefix} valueSuffix={valueSuffix} />}
          cursor={{ fill: '#1e2234' }}
        />
        <Bar dataKey={dataKey} name={name} fill={color} radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
