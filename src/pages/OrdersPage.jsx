import { useState, useCallback } from 'react'
import { ArrowUpDown, ArrowUp, ArrowDown, ShoppingCart, DollarSign, TrendingDown, BarChart2 } from 'lucide-react'
import { useFilters }       from '../context/FilterContext'
import { useApi }           from '../hooks/useApi'
import KpiCard              from '../components/ui/KpiCard'
import ErrorBanner          from '../components/ui/ErrorBanner'
import EmptyState           from '../components/ui/EmptyState'
import Pagination           from '../components/ui/Pagination'
import { SkeletonCardGrid, SkeletonChart, SkeletonTable } from '../components/ui/Skeleton'
import ChartCard            from '../components/charts/ChartCard'
import RevenueAreaChart     from '../components/charts/RevenueAreaChart'
import DailyBarChart        from '../components/charts/DailyBarChart'

const LIMIT = 15

const COLS = [
  { key: 'order_no',        label: 'Order #',     sortable: true },
  { key: 'order_date_time', label: 'Date',         sortable: true },
  { key: 'user_id',         label: 'Customer',     sortable: false },
  { key: 'product_id',      label: 'Product',      sortable: false },
  { key: 'amount',          label: 'Amount',       sortable: true },
  { key: 'discount_amount', label: 'Discount',     sortable: true },
  { key: 'net',             label: 'Net',          sortable: false },
]

function SortIcon({ col, sort, dir }) {
  if (sort !== col) return <ArrowUpDown className="w-3 h-3 opacity-25" />
  return dir === 'desc'
    ? <ArrowDown className="w-3 h-3 text-brand-400" />
    : <ArrowUp   className="w-3 h-3 text-brand-400" />
}

export default function OrdersPage() {
  const { filterParams } = useFilters()
  const fp = filterParams()

  const [page, setPage] = useState(1)
  const [sort, setSort] = useState('order_date_time')
  const [dir,  setDir]  = useState('desc')

  // Build resource query params — include date filter from context
  const resourceParams = {
    page, limit: LIMIT, sort, dir,
    ...(fp.period ? {} : { startDate: fp.startDate, endDate: fp.endDate }),
  }

  const { data: tableData, loading: tLoad, error: tErr } = useApi('/api/orders',           resourceParams)
  const { data: kpis,      loading: kLoad, error: kErr } = useApi('/api/dashboard/kpis',   fp)
  const { data: rev,       loading: rLoad               } = useApi('/api/dashboard/revenue', fp)
  const { data: ordTrend,  loading: oLoad               } = useApi('/api/dashboard/orders',  fp)

  function handleSort(col) {
    if (!COLS.find(c => c.key === col)?.sortable) return
    setSort(s => {
      if (s === col) { setDir(d => d === 'desc' ? 'asc' : 'desc'); return col }
      setDir('desc')
      return col
    })
    setPage(1)
  }

  const rows = tableData?.rows ?? []
  const anyErr = tErr || kErr

  return (
    <div className="space-y-6">
      {anyErr && <ErrorBanner message={anyErr} />}

      {/* ── KPIs ──────────────────────────────────────────────────── */}
      {kLoad
        ? <SkeletonCardGrid count={4} />
        : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard title="Orders"        current={kpis?.orders?.current}        previous={kpis?.orders?.previous}        change={kpis?.orders?.change}        icon={<ShoppingCart />} iconBg="bg-brand-600/20"   iconColor="text-brand-400" />
            <KpiCard title="Gross Revenue" current={kpis?.revenue?.current}       previous={kpis?.revenue?.previous}       change={kpis?.revenue?.change}       format="currency" icon={<DollarSign />}   iconBg="bg-emerald-500/20" iconColor="text-emerald-400" />
            <KpiCard title="Avg Order Value" current={kpis?.avgOrderValue?.current} previous={kpis?.avgOrderValue?.previous} change={kpis?.avgOrderValue?.change} format="currency" icon={<BarChart2 />}    iconBg="bg-violet-500/20"  iconColor="text-violet-400" />
            <KpiCard title="Discounts"     current={kpis?.discounts?.current}     previous={kpis?.discounts?.previous}     change={kpis?.discounts?.change}     format="currency" icon={<TrendingDown />} iconBg="bg-rose-500/20"    iconColor="text-rose-400" />
          </div>
        )
      }

      {/* ── Charts ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {rLoad
          ? <SkeletonChart height={240} />
          : (
            <ChartCard title="Revenue vs Discounts" subtitle={rev?.period ?? ''}>
              {(rev?.series?.length ?? 0) === 0
                ? <EmptyState message="No revenue data for this period" />
                : <RevenueAreaChart data={rev.series} />
              }
            </ChartCard>
          )
        }
        {oLoad
          ? <SkeletonChart height={240} />
          : (
            <ChartCard title="Daily Order Volume" subtitle={ordTrend?.period ?? ''}>
              {(ordTrend?.series?.length ?? 0) === 0
                ? <EmptyState message="No order data for this period" />
                : <DailyBarChart data={ordTrend.series} dataKey="orders" name="Orders" color="#6080ff" height={220} />
              }
            </ChartCard>
          )
        }
      </div>

      {/* ── Orders Table ──────────────────────────────────────────── */}
      {tLoad
        ? <SkeletonTable rows={LIMIT} cols={7} />
        : (
          <div className="bg-surface-card border border-surface-border rounded-2xl shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-surface-border">
              <h3 className="section-title">All Orders</h3>
              {tableData && (
                <p className="text-xs text-slate-500 mt-0.5">{tableData.total?.toLocaleString()} records</p>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-surface-border bg-surface/40">
                  <tr>
                    {COLS.map(col => (
                      <th
                        key={col.key}
                        className={`table-th ${col.sortable ? 'cursor-pointer select-none' : ''}`}
                        onClick={() => col.sortable && handleSort(col.key)}
                      >
                        <span className="flex items-center gap-1.5">
                          {col.label}
                          {col.sortable && <SortIcon col={col.key} sort={sort} dir={dir} />}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {rows.length === 0 && (
                    <tr><td colSpan={COLS.length}><EmptyState message="No orders found" /></td></tr>
                  )}
                  {rows.map(row => {
                    const net = row.amount != null
                      ? (row.amount || 0) - (row.discount_amount || 0)
                      : null
                    return (
                      <tr key={row.order_no} className="table-row-hover">
                        <td className="table-td font-mono text-brand-400">#{row.order_no}</td>
                        <td className="table-td text-slate-600">
                          {row.order_date_time
                            ? new Date(row.order_date_time).toLocaleDateString()
                            : '—'}
                        </td>
                        <td className="table-td text-slate-600">
                          {row.user_id != null ? `User #${row.user_id}` : '—'}
                        </td>
                        <td className="table-td text-slate-600">
                          {row.product_id != null ? `#${row.product_id}` : '—'}
                        </td>
                        <td className="table-td text-emerald-600 font-medium">
                          {row.amount != null ? `$${Number(row.amount).toFixed(2)}` : '—'}
                        </td>
                        <td className="table-td text-rose-400">
                          {row.discount_amount != null ? `$${Number(row.discount_amount).toFixed(2)}` : '—'}
                        </td>
                        <td className="table-td text-slate-600 font-medium">
                          {net != null ? `$${net.toFixed(2)}` : '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {tableData && (
              <div className="px-5 py-4">
                <Pagination page={page} limit={LIMIT} total={tableData.total ?? 0} onPage={setPage} />
              </div>
            )}
          </div>
        )
      }
    </div>
  )
}
