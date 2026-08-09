import { useState } from 'react'
import { Package, DollarSign, Wifi, Clock, BarChart2, ShoppingCart } from 'lucide-react'
import { useFilters }       from '../context/FilterContext'
import { useApi }           from '../hooks/useApi'
import KpiCard              from '../components/ui/KpiCard'
import Badge                from '../components/ui/Badge'
import ErrorBanner          from '../components/ui/ErrorBanner'
import EmptyState           from '../components/ui/EmptyState'
import Pagination           from '../components/ui/Pagination'
import { SkeletonCardGrid, SkeletonChart, SkeletonTable } from '../components/ui/Skeleton'
import ChartCard            from '../components/charts/ChartCard'
import TopProductsBarChart  from '../components/charts/TopProductsBarChart'

const LIMIT = 15
const SIM_LABEL   = { 0: 'Physical', 1: 'eSIM' }
const SIM_VARIANT = { 0: 'neutral',  1: 'info'  }

export default function ProductsPage() {
  const { filterParams } = useFilters()
  const fp = filterParams()

  const [page, setPage] = useState(1)

  const { data: perfData, loading: pLoad, error: pErr } = useApi('/api/dashboard/products', fp)
  const { data: tableData, loading: tLoad, error: tErr } = useApi('/api/products', { page, limit: LIMIT })

  const rows = tableData?.rows ?? []
  const allProducts = perfData?.products ?? []
  const top5 = perfData?.top5 ?? []

  // Period-level summary stats from backend
  const totalPeriodOrders  = perfData?.totalPeriodOrders  ?? 0
  const totalPeriodRevenue = perfData?.totalPeriodRevenue ?? 0
  const avgRevPerProduct   = allProducts.length > 0
    ? +(allProducts.reduce((s, p) => s + p.periodRevenue, 0) / allProducts.filter(p => p.periodOrders > 0).length || 0).toFixed(2)
    : 0

  const anyErr = pErr || tErr

  return (
    <div className="space-y-6">
      {anyErr && <ErrorBanner message={anyErr} />}

      {/* ── KPIs ──────────────────────────────────────────────────── */}
      {pLoad
        ? <SkeletonCardGrid count={4} />
        : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              title="Total Products"
              current={allProducts.length}
              icon={<Package />}
              iconBg="bg-amber-500/20"
              iconColor="text-amber-400"
              subtitle="In catalogue"
            />
            <KpiCard
              title="Orders in Period"
              current={totalPeriodOrders}
              icon={<ShoppingCart />}
              iconBg="bg-brand-600/20"
              iconColor="text-brand-400"
              subtitle={perfData?.period ?? ''}
            />
            <KpiCard
              title="Revenue in Period"
              current={totalPeriodRevenue}
              format="currency"
              icon={<DollarSign />}
              iconBg="bg-emerald-500/20"
              iconColor="text-emerald-400"
              subtitle={perfData?.period ?? ''}
            />
            <KpiCard
              title="eSIM Products"
              current={rows.filter(r => r.simMode === 1).length}
              icon={<Wifi />}
              iconBg="bg-violet-500/20"
              iconColor="text-violet-400"
              subtitle="On this page"
            />
          </div>
        )
      }

      {/* ── Top products chart ────────────────────────────────────── */}
      {pLoad
        ? <SkeletonChart height={280} />
        : (
          <ChartCard title="Top Products by Order Volume" subtitle="All time — by order count">
            {top5.length === 0
              ? <EmptyState message="No product performance data" />
              : <TopProductsBarChart data={top5} />
            }
          </ChartCard>
        )
      }

      {/* ── Product performance table (from analytics) ────────────── */}
      {pLoad
        ? <SkeletonTable rows={8} cols={6} />
        : allProducts.length > 0 && (
          <div className="bg-surface-card border border-surface-border rounded-2xl shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-surface-border">
              <h3 className="section-title">Product Performance</h3>
              <p className="text-xs text-slate-500 mt-0.5">{perfData?.period} — sorted by all-time orders</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-surface-border bg-surface/40">
                  <tr>
                    {['Product','List Price','Period Orders','Period Revenue','All-Time Orders','Share'].map(h => (
                      <th key={h} className="table-th">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {allProducts.slice(0, 20).map(p => (
                    <tr key={p.prod_id} className="table-row-hover">
                      <td className="table-td font-medium text-slate-950 max-w-[200px]">
                        <div className="truncate">{p.productName || '—'}</div>
                        <div className="text-xs text-slate-500 font-normal">ID {p.prod_id}</div>
                      </td>
                      <td className="table-td text-emerald-400">
                        {p.listPrice != null ? `$${Number(p.listPrice).toFixed(2)}` : '—'}
                      </td>
                      <td className="table-td tabular-nums">{p.periodOrders.toLocaleString()}</td>
                      <td className="table-td text-emerald-400 tabular-nums">
                        ${p.periodRevenue.toLocaleString()}
                      </td>
                      <td className="table-td tabular-nums text-brand-400 font-medium">
                        {p.allTimeOrders.toLocaleString()}
                      </td>
                      <td className="table-td">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-surface rounded-full h-1.5 max-w-[60px]">
                            <div
                              className="h-1.5 rounded-full bg-brand-500"
                              style={{ width: `${Math.min(p.orderShare, 100)}%` }}
                            />
                          </div>
                          <span className="text-slate-500 text-xs">{p.orderShare}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      }

      {/* ── Catalogue table (all products, paginated) ─────────────── */}
      {tLoad
        ? <SkeletonTable rows={LIMIT} cols={8} />
        : (
          <div className="bg-surface-card border border-surface-border rounded-2xl shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-surface-border">
              <h3 className="section-title">Product Catalogue</h3>
              {tableData && (
                <p className="text-xs text-slate-500 mt-0.5">{tableData.total?.toLocaleString()} products total</p>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-surface-border bg-surface/40">
                  <tr>
                    {['ID','Product Name','Price','Data Limit','Validity','SIM Mode','FUP Limit','Operator'].map(h => (
                      <th key={h} className="table-th">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {rows.length === 0 && (
                    <tr><td colSpan={8}><EmptyState message="No products found" /></td></tr>
                  )}
                  {rows.map(row => (
                    <tr key={row.prod_id} className="table-row-hover">
                      <td className="table-td font-mono text-brand-400">{row.prod_id}</td>
                      <td className="table-td font-medium text-slate-950 max-w-[200px]">
                        <div className="truncate">{row.productName || '—'}</div>
                      </td>
                      <td className="table-td text-emerald-400 font-medium">
                        {row.amount != null ? `$${Number(row.amount).toFixed(2)}` : '—'}
                      </td>
                      <td className="table-td text-slate-600">
                        {row.data_limit != null ? `${row.data_limit} MB` : '—'}
                      </td>
                      <td className="table-td">
                        {row.validity != null ? `${row.validity}d` : '—'}
                      </td>
                      <td className="table-td">
                        <Badge variant={SIM_VARIANT[row.simMode] ?? 'neutral'}>
                          {SIM_LABEL[row.simMode] ?? `Mode ${row.simMode ?? '—'}`}
                        </Badge>
                      </td>
                      <td className="table-td text-slate-600">
                        {row.fupLimit != null ? `${row.fupLimit} Mbps` : '—'}
                      </td>
                      <td className="table-td text-slate-500">{row.operatorId ?? '—'}</td>
                    </tr>
                  ))}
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
