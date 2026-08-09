import { useState } from 'react'
import { MapPin, CheckCircle, XCircle, Globe2, BarChart2, DollarSign } from 'lucide-react'
import { useFilters }         from '../context/FilterContext'
import { useApi }             from '../hooks/useApi'
import KpiCard                from '../components/ui/KpiCard'
import Badge                  from '../components/ui/Badge'
import ErrorBanner            from '../components/ui/ErrorBanner'
import EmptyState             from '../components/ui/EmptyState'
import Pagination             from '../components/ui/Pagination'
import { SkeletonCardGrid, SkeletonChart, SkeletonTable } from '../components/ui/Skeleton'
import ChartCard              from '../components/charts/ChartCard'
import DestinationBarChart    from '../components/charts/DestinationBarChart'

const LIMIT = 15
const TYPE_LABEL   = { 1: 'Country', 2: 'Region' }
const TYPE_VARIANT = { 1: 'info',    2: 'warning' }

export default function DestinationsPage() {
  const { filterParams } = useFilters()
  const fp = filterParams()

  const [page,         setPage]         = useState(1)
  const [activeFilter, setActiveFilter] = useState('all')
  const [chartMode,    setChartMode]    = useState('revenue')

  const resourceParams = { page, limit: LIMIT }
  if (activeFilter !== 'all') resourceParams.active = activeFilter

  const { data: perfData,   loading: pLoad, error: pErr } = useApi('/api/dashboard/destinations', fp)
  const { data: tableData,  loading: tLoad, error: tErr } = useApi('/api/destinations', resourceParams)

  const rows      = tableData?.rows    ?? []
  const dests     = perfData?.destinations ?? []
  const activeCount   = dests.filter(d => d.is_active === 1).length
  const inactiveCount = dests.filter(d => d.is_active !== 1).length

  const FILTER_OPTIONS = [
    { label: 'All',      value: 'all' },
    { label: 'Active',   value: '1'   },
    { label: 'Inactive', value: '0'   },
  ]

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
              title="Total Destinations"
              current={dests.length}
              icon={<MapPin />}
              iconBg="bg-teal-500/20"
              iconColor="text-teal-400"
              subtitle="All registered"
            />
            <KpiCard
              title="Active"
              current={activeCount}
              icon={<CheckCircle />}
              iconBg="bg-emerald-500/20"
              iconColor="text-emerald-400"
              subtitle={dests.length > 0 ? `${Math.round(activeCount / dests.length * 100)}% of total` : ''}
            />
            <KpiCard
              title="Inactive"
              current={inactiveCount}
              icon={<XCircle />}
              iconBg="bg-rose-500/20"
              iconColor="text-rose-400"
            />
            <KpiCard
              title="Period Revenue"
              current={perfData?.totalRevenue}
              format="currency"
              icon={<DollarSign />}
              iconBg="bg-brand-600/20"
              iconColor="text-brand-400"
              subtitle={perfData?.period ?? ''}
            />
          </div>
        )
      }

      {/* ── Performance chart ─────────────────────────────────────── */}
      {pLoad
        ? <SkeletonChart height={300} />
        : (
          <ChartCard
            title="Destination Performance"
            subtitle={`${perfData?.period ?? ''} — top 8 destinations`}
            action={
              <div className="flex gap-1 bg-surface rounded-lg p-1 border border-surface-border">
                {['revenue','orders'].map(m => (
                  <button
                    key={m}
                    onClick={() => setChartMode(m)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors
                      ${chartMode === m
                        ? 'bg-brand-600 text-white'
                        : 'text-slate-600 hover:text-slate-950 hover:bg-surface-hover'
                      }`}
                  >
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
            }
          >
            {dests.length === 0
              ? <EmptyState message="No destination performance data for this period" />
              : <DestinationBarChart data={dests} mode={chartMode} height={300} />
            }
          </ChartCard>
        )
      }

      {/* ── Performance ranked table ──────────────────────────────── */}
      {!pLoad && dests.length > 0 && (
        <div className="bg-surface-card border border-surface-border rounded-2xl shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-surface-border">
            <h3 className="section-title">Destination Rankings</h3>
            <p className="text-xs text-slate-500 mt-0.5">{perfData?.period} · ranked by revenue</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-surface-border bg-surface/40">
                <tr>
                  {['Rank','Destination','Orders','Revenue','Avg Order','Rev Share','Order Share'].map(h => (
                    <th key={h} className="table-th">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {dests.slice(0, 15).map((d, i) => (
                  <tr key={d.destination_id} className="table-row-hover">
                    <td className="table-td">
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold
                        ${i === 0 ? 'bg-amber-500/20 text-amber-400'
                          : i === 1 ? 'bg-slate-200/20 text-slate-700'
                          : i === 2 ? 'bg-orange-500/20 text-orange-400'
                          : 'text-slate-600'}`}>
                        {i + 1}
                      </span>
                    </td>
                    <td className="table-td font-medium text-slate-950">
                      <div className="flex items-center gap-2">
                        {d.flag_path
                          ? <img src={d.flag_path} alt="" className="w-5 h-3.5 object-cover rounded-sm shrink-0"
                              onError={e => { e.target.style.display = 'none' }} />
                          : <Globe2 className="w-4 h-4 text-slate-600 shrink-0" />
                        }
                        <span className="truncate max-w-[140px]">{d.destination_name || '—'}</span>
                      </div>
                    </td>
                    <td className="table-td tabular-nums">{d.orders.toLocaleString()}</td>
                    <td className="table-td text-emerald-400 tabular-nums">${d.revenue.toLocaleString()}</td>
                    <td className="table-td text-slate-600 tabular-nums">
                      {d.avgOrderValue > 0 ? `$${d.avgOrderValue}` : '—'}
                    </td>
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-surface rounded-full h-1.5 max-w-[50px]">
                          <div className="h-1.5 rounded-full bg-emerald-500"
                            style={{ width: `${Math.min(d.revenueShare, 100)}%` }} />
                        </div>
                        <span className="text-slate-500 text-xs">{d.revenueShare}%</span>
                      </div>
                    </td>
                    <td className="table-td text-slate-500 text-xs">{d.orderShare}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Catalogue table ───────────────────────────────────────── */}
      {tLoad
        ? <SkeletonTable rows={LIMIT} cols={6} />
        : (
          <div className="bg-surface-card border border-surface-border rounded-2xl shadow-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between px-5 py-4 border-b border-surface-border gap-3">
              <div>
                <h3 className="section-title">All Destinations</h3>
                {tableData && (
                  <p className="text-xs text-slate-500 mt-0.5">{tableData.total?.toLocaleString()} records</p>
                )}
              </div>
              <div className="flex items-center gap-1 bg-surface rounded-lg p-1 border border-surface-border">
                {FILTER_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => { setActiveFilter(opt.value); setPage(1) }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150
                      ${activeFilter === opt.value
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                      }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-surface-border bg-surface/40">
                  <tr>
                    {['ID','Flag','Name','Type','Included In','Status'].map(h => (
                      <th key={h} className="table-th">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {rows.length === 0 && (
                    <tr><td colSpan={6}><EmptyState message="No destinations found" /></td></tr>
                  )}
                  {rows.map(row => (
                    <tr key={row.destination_id} className="table-row-hover">
                      <td className="table-td font-mono text-brand-400">{row.destination_id}</td>
                      <td className="table-td">
                        {row.flag_path
                          ? <img src={row.flag_path} alt={row.destination_name ?? 'flag'}
                              className="w-7 h-5 object-cover rounded-sm"
                              onError={e => { e.target.style.display = 'none' }} />
                          : <Globe2 className="w-5 h-5 text-slate-600" />
                        }
                      </td>
                      <td className="table-td font-medium text-slate-950">{row.destination_name || '—'}</td>
                      <td className="table-td">
                        <Badge variant={TYPE_VARIANT[row.destination_type] ?? 'neutral'}>
                          {TYPE_LABEL[row.destination_type] ?? `Type ${row.destination_type ?? '—'}`}
                        </Badge>
                      </td>
                      <td className="table-td text-slate-500 max-w-[180px] truncate">
                        {row.included_destinations || '—'}
                      </td>
                      <td className="table-td">
                        <Badge variant={row.is_active === 1 ? 'success' : 'danger'}>
                          {row.is_active === 1 ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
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
