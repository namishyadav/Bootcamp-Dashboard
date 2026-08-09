import { useState, useRef } from 'react'
import { Search, Users, UserCheck, Globe, BarChart2, TrendingUp } from 'lucide-react'
import { useFilters }   from '../context/FilterContext'
import { useApi }       from '../hooks/useApi'
import KpiCard          from '../components/ui/KpiCard'
import Badge            from '../components/ui/Badge'
import ErrorBanner      from '../components/ui/ErrorBanner'
import EmptyState       from '../components/ui/EmptyState'
import Pagination       from '../components/ui/Pagination'
import { SkeletonCardGrid, SkeletonChart, SkeletonTable } from '../components/ui/Skeleton'
import ChartCard        from '../components/charts/ChartCard'
import UsersLineChart   from '../components/charts/UsersLineChart'
import OrdersByRolePieChart from '../components/charts/OrdersByRolePieChart'

const LIMIT = 15
const ROLE_LABEL   = { 0: 'Admin', 1: 'Agent', 2: 'Customer', 3: 'Staff' }
const ROLE_VARIANT = { 0: 'danger', 1: 'warning', 2: 'info', 3: 'neutral' }

export default function UsersPage() {
  const { filterParams } = useFilters()
  const fp = filterParams()

  const [page,   setPage]   = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const timerRef = useRef(null)

  function handleSearch(val) {
    setSearch(val)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setDebouncedSearch(val)
      setPage(1)
    }, 350)
  }

  const { data: metricsData, loading: mLoad, error: mErr } = useApi('/api/dashboard/users', fp)
  const { data: tableData,   loading: tLoad, error: tErr } = useApi('/api/users', {
    page, limit: LIMIT, search: debouncedSearch,
  })

  const rows = tableData?.rows ?? []
  const uniqueCountries = new Set(rows.map(r => r.country_code).filter(Boolean)).size
  const anyErr = mErr || tErr

  return (
    <div className="space-y-6">
      {anyErr && <ErrorBanner message={anyErr} />}

      {/* ── KPIs ──────────────────────────────────────────────────── */}
      {mLoad
        ? <SkeletonCardGrid count={4} />
        : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              title="Total Users"
              current={metricsData?.totalUsers}
              icon={<Users />}
              iconBg="bg-sky-500/20"
              iconColor="text-sky-400"
              subtitle="All registered"
            />
            <KpiCard
              title="New Users"
              current={metricsData?.newUsers?.current}
              previous={metricsData?.newUsers?.previous}
              change={metricsData?.newUsers?.change}
              icon={<TrendingUp />}
              iconBg="bg-emerald-500/20"
              iconColor="text-emerald-400"
            />
            <KpiCard
              title="Active Users"
              current={metricsData?.activeUsers}
              icon={<UserCheck />}
              iconBg="bg-brand-600/20"
              iconColor="text-brand-400"
              subtitle={`Ordered in ${metricsData?.period ?? 'period'}`}
            />
            <KpiCard
              title="Avg Orders / User"
              current={metricsData?.avgOrdersPerUser}
              icon={<BarChart2 />}
              iconBg="bg-violet-500/20"
              iconColor="text-violet-400"
              subtitle="All time"
            />
          </div>
        )
      }

      {/* ── Charts ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {mLoad
          ? <SkeletonChart height={220} className="lg:col-span-2" />
          : (
            <ChartCard title="New User Registrations" subtitle="Last 12 months" className="lg:col-span-2">
              {(metricsData?.newUsersByMonth?.length ?? 0) === 0
                ? <EmptyState message="No registration trend data" />
                : <UsersLineChart data={metricsData.newUsersByMonth} />
              }
            </ChartCard>
          )
        }
        {mLoad
          ? <SkeletonChart height={220} />
          : (
            <ChartCard title="Users by Role" subtitle="Distribution">
              {(metricsData?.roleDistribution?.length ?? 0) === 0
                ? <EmptyState message="No role data" />
                : <OrdersByRolePieChart data={metricsData.roleDistribution} />
              }
            </ChartCard>
          )
        }
      </div>

      {/* ── Users Table ───────────────────────────────────────────── */}
      {tLoad
        ? <SkeletonTable rows={LIMIT} cols={6} />
        : (
          <div className="bg-surface-card border border-surface-border rounded-2xl shadow-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between px-5 py-4 border-b border-surface-border gap-4">
              <div>
                <h3 className="section-title">Registered Users</h3>
                {tableData && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tableData.total?.toLocaleString()} users
                    {uniqueCountries > 0 && ` · ${uniqueCountries} country codes on page`}
                  </p>
                )}
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={e => handleSearch(e.target.value)}
                  placeholder="Search by name…"
                  className="pl-8 pr-4 py-2 text-sm bg-surface border border-surface-border rounded-lg
                             text-slate-700 placeholder-slate-500 focus:outline-none
                             focus:border-brand-600/50 focus:ring-1 focus:ring-brand-600/30
                             transition-colors w-52"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-surface-border bg-surface/40">
                  <tr>
                    {['User ID','Name','Mobile','Country Code','Role','Joined'].map(h => (
                      <th key={h} className="table-th">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {rows.length === 0 && (
                    <tr><td colSpan={6}>
                      <EmptyState message={debouncedSearch ? `No users matching "${debouncedSearch}"` : 'No users found'} />
                    </td></tr>
                  )}
                  {rows.map(row => (
                    <tr key={row.user_id} className="table-row-hover">
                      <td className="table-td font-mono text-brand-400">{row.user_id}</td>
                      <td className="table-td font-medium text-slate-950">{row.name || '—'}</td>
                      <td className="table-td text-slate-600 font-mono text-xs">{row.mobile || '—'}</td>
                      <td className="table-td text-slate-600">
                        {row.country_code != null ? `+${row.country_code}` : '—'}
                      </td>
                      <td className="table-td">
                        <Badge variant={ROLE_VARIANT[row.user_role] ?? 'neutral'}>
                          {ROLE_LABEL[row.user_role] ?? `Role ${row.user_role ?? '—'}`}
                        </Badge>
                      </td>
                      <td className="table-td text-slate-500">
                        {row.created_dateTime
                          ? new Date(row.created_dateTime).toLocaleDateString()
                          : '—'}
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
