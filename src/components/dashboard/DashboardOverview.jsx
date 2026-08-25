import { useMemo, useState, useEffect, useCallback } from 'react'
import { ArrowUpRight, BarChart3, ShoppingCart, DollarSign, Users, Sparkles, CircleSlash } from 'lucide-react'
import { useFilters } from '../../context/FilterContext'
import { useConnection } from '../../context/ConnectionContext'
import { useApi } from '../../hooks/useApi'
import ErrorBanner from '../ui/ErrorBanner'
import EmptyState from '../ui/EmptyState'
import { SkeletonCardGrid, SkeletonChart, SkeletonTable } from '../ui/Skeleton'
import ChartCard from '../charts/ChartCard'
import RevenueAreaChart from '../charts/RevenueAreaChart'
import DailyBarChart from '../charts/DailyBarChart'
import DestinationBarChart from '../charts/DestinationBarChart'
import TopProductsBarChart from '../charts/TopProductsBarChart'
import OrdersByRolePieChart from '../charts/OrdersByRolePieChart'
import MonthlyPerformanceChart from '../charts/MonthlyPerformanceChart'

function formatCurrency(value) {
  if (value == null) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(Number(value))
}

function formatNumber(value) {
  if (value == null) return '—'
  return new Intl.NumberFormat('en-US').format(Number(value))
}

function SummaryMetric({ label, value, accent = 'text-slate-950' }) {
  return (
    <div className="rounded-2xl border border-surface-border bg-surface/70 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className={`mt-2 text-lg font-semibold ${accent}`}>{value}</p>
    </div>
  )
}

function DashboardOverview({ onRefresh, loading, lastUpdated, onRangeReset, refreshNonce = 0 }) {
  const { filterParams, period, startDate, endDate, resetFilters } = useFilters()
  const { retry } = useConnection()

  const handleRetry = useCallback(async () => {
    const ok = await retry()
    if (ok) onRefresh?.()
  }, [retry, onRefresh])
  const fp = filterParams()
  const requestParams = useMemo(() => ({ ...fp, _refresh: refreshNonce }), [fp, refreshNonce])

  const { data: kpis, loading: kLoad, error: kErr } = useApi('/api/dashboard/kpis', requestParams)
  const { data: revenue, loading: revenueLoad, error: revenueErr } = useApi('/api/dashboard/revenue', requestParams)
  const { data: orders, loading: ordersLoad, error: ordersErr } = useApi('/api/dashboard/orders', requestParams)
  const { data: destinations, loading: destLoad, error: destErr } = useApi('/api/dashboard/destinations', requestParams)
  const { data: products, loading: prodLoad, error: prodErr } = useApi('/api/dashboard/products', requestParams)
  const { data: users, loading: userLoad, error: userErr } = useApi('/api/dashboard/users', requestParams)
  const { data: recent, loading: recentLoad, error: recentErr } = useApi('/api/dashboard/recent-orders', { limit: 10, _refresh: refreshNonce })

  const [viewMode, setViewMode] = useState('revenue')
  const [destMode, setDestMode] = useState('revenue')

  const allErrors = [kErr, revenueErr, ordersErr, destErr, prodErr, userErr, recentErr].filter(Boolean)
  const firstError = allErrors[0] || null
  const isNetworkError = allErrors.some((e) => e?.isNetwork)
  const anyError = allErrors.length > 0

  useEffect(() => {
    setViewMode('revenue')
  }, [period, startDate, endDate])

  const summaryCards = useMemo(() => [
    {
      label: 'Revenue',
      value: formatCurrency(kpis?.revenue?.current),
      accent: 'text-emerald-600',
      icon: <DollarSign className="h-4 w-4" />,
    },
    {
      label: 'Orders',
      value: formatNumber(kpis?.orders?.current),
      accent: 'text-slate-950',
      icon: <ShoppingCart className="h-4 w-4" />,
    },
    {
      label: 'Avg. order value',
      value: formatCurrency(kpis?.avgOrderValue?.current),
      accent: 'text-violet-600',
      icon: <BarChart3 className="h-4 w-4" />,
    },
    {
      label: 'Users',
      value: formatNumber(kpis?.totalUsers),
      accent: 'text-sky-600',
      icon: <Users className="h-4 w-4" />,
    },
  ], [kpis])

  const revenueSeries = revenue?.series ?? []
  const orderSeries = orders?.series ?? []
  const chartSeries = viewMode === 'revenue' ? revenueSeries : orderSeries
  const chartSubtitle = viewMode === 'revenue'
    ? revenue?.period || 'Selected period'
    : orders?.period || 'Selected period'
  const isRefreshing = kLoad || revenueLoad || ordersLoad || destLoad || prodLoad || userLoad || recentLoad

  const topDestinations = (destinations?.destinations ?? []).slice(0, 6)
  const topProducts = (products?.products ?? []).slice(0, 6)

  return (
    <div className="space-y-6">
      {anyError && (
        <ErrorBanner
          title={isNetworkError ? 'Network Error' : 'Data Error'}
          message={isNetworkError
            ? 'Unable to connect to the dashboard server.'
            : firstError?.message || 'Unable to load dashboard data. Please retry or adjust the date range.'}
          onRetry={isNetworkError ? handleRetry : undefined}
        />
      )}

      <div className="rounded-3xl border border-surface-border bg-white p-5 shadow-card">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-600/20 bg-brand-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600">
              <Sparkles className="h-3.5 w-3.5" />
              Live operational overview
            </div>
            <h2 className="mt-3 text-2xl font-semibold text-slate-950">Performance snapshot for the selected range</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              {period === 'all' ? 'All available data' : `Showing ${chartSubtitle.toLowerCase()}`}. Use the filters to switch between preset and custom ranges.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-surface px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-brand-600/40 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ArrowUpRight className="h-4 w-4" />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                resetFilters()
                onRangeReset?.()
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-surface px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-brand-600/40 hover:text-slate-950"
            >
              <CircleSlash className="h-4 w-4" />
              Reset range
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {kLoad ? (
            <SkeletonCardGrid count={4} />
          ) : summaryCards.map((item) => (
            <div key={item.label} className="rounded-2xl border border-surface-border bg-surface/70 p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">{item.label}</p>
                <div className="rounded-xl bg-brand-600/10 p-2 text-brand-300">{item.icon}</div>
              </div>
              <p className={`mt-4 text-2xl font-semibold ${item.accent}`}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-4">
        <div className="xl:col-span-3">
          <ChartCard
            title="Revenue & orders"
            subtitle={chartSubtitle}
            action={
              <div className="flex gap-1 rounded-lg border border-surface-border bg-surface p-1">
                {['revenue', 'orders'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${viewMode === mode ? 'bg-brand-600 text-white' : 'text-slate-600 hover:text-slate-950'}`}
                  >
                    {mode === 'revenue' ? 'Revenue' : 'Orders'}
                  </button>
                ))}
              </div>
            }
          >
            {revenueLoad && viewMode === 'revenue' ? (
              <SkeletonChart height={280} />
            ) : ordersLoad && viewMode === 'orders' ? (
              <SkeletonChart height={280} />
            ) : chartSeries.length === 0 ? (
              <EmptyState message="No data for this period. Try a different date range." />
            ) : viewMode === 'revenue' ? (
              <RevenueAreaChart data={revenueSeries} />
            ) : (
              <DailyBarChart data={orderSeries} dataKey="orders" name="Orders" color="#3b55f5" height={260} />
            )}
          </ChartCard>
        </div>

        <div className="space-y-4">
          <ChartCard title="User mix" subtitle="Role distribution">
            {userLoad ? (
              <SkeletonChart height={240} />
            ) : (users?.roleDistribution?.length ?? 0) === 0 ? (
              <EmptyState message="No user role data for this range." />
            ) : (
              <OrdersByRolePieChart data={users.roleDistribution} />
            )}
          </ChartCard>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <ChartCard title="Monthly performance" subtitle="Revenue and order volume over the last 12 months">
          {(revenueLoad || ordersLoad) ? (
            <SkeletonChart height={270} />
          ) : ((revenue?.monthlyRevenue?.length ?? 0) === 0 && (orders?.monthlyOrders?.length ?? 0) === 0) ? (
            <EmptyState message="No monthly history is available for this range." />
          ) : (
            <MonthlyPerformanceChart monthlyRevenue={revenue?.monthlyRevenue ?? []} monthlyOrders={orders?.monthlyOrders ?? []} />
          )}
        </ChartCard>

        <ChartCard title="Destination performance" subtitle="Top-performing destination mix" action={
          <div className="flex gap-1 rounded-lg border border-surface-border bg-surface p-1">
            {['revenue', 'orders'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setDestMode(mode)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${destMode === mode ? 'bg-brand-600 text-white' : 'text-slate-600 hover:text-slate-950'}`}
              >
                {mode === 'revenue' ? 'Revenue' : 'Orders'}
              </button>
            ))}
          </div>
        }>
          {destLoad ? (
            <SkeletonChart height={270} />
          ) : topDestinations.length === 0 ? (
            <EmptyState message="No destination activity found for this period." />
          ) : (
            <div className="space-y-4">
              <DestinationBarChart data={topDestinations} mode={destMode} height={240} />
              <div className="grid gap-2 sm:grid-cols-2">
                {topDestinations.map((dest) => (
                  <div key={dest.destination_id} className="rounded-2xl border border-surface-border bg-white p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-950">{dest.destination_name}</p>
                        <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">{dest.destination_type || 'Destination'}</p>
                      </div>
                      <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${dest.is_active === 1 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-100 text-slate-600'}`}>
                        {dest.is_active === 1 ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
                      <span>{dest.orders} orders</span>
                      <span>{formatCurrency(dest.revenue)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Product performance" subtitle="Revenue leaders by period">
          {prodLoad ? (
            <SkeletonChart height={270} />
          ) : topProducts.length === 0 ? (
            <EmptyState message="No product activity for this period." />
          ) : (
            <div className="space-y-4">
              <TopProductsBarChart data={topProducts.map((product) => ({ name: product.productName, orders: product.periodOrders, revenue: product.periodRevenue }))} />
              <div className="grid gap-2">
                {topProducts.map((product) => (
                  <div key={product.prod_id} className="flex items-center justify-between rounded-2xl border border-surface-border bg-white px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-950">{product.productName}</p>
                      <p className="text-[11px] text-slate-500">{product.periodOrders} orders · {formatCurrency(product.periodRevenue)}</p>
                    </div>
                    <span className="text-sm font-semibold text-brand-300">{product.revenueShare.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ChartCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <ChartCard title="User insights" subtitle="New accounts and activity">
          {userLoad ? (
            <SkeletonChart height={220} />
          ) : (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <SummaryMetric label="Total users" value={formatNumber(users?.totalUsers)} />
                <SummaryMetric label="New users" value={formatNumber(users?.newUsers?.current)} />
                <SummaryMetric label="Active users" value={formatNumber(users?.activeUsers)} />
                <SummaryMetric label="Avg orders / user" value={formatNumber(users?.avgOrdersPerUser)} />
              </div>
              <div className="rounded-2xl border border-surface-border bg-surface/70 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-950">New users trend</p>
                  <span className="text-xs font-medium text-slate-500">Last 12 months</span>
                </div>
                <div className="mt-3 flex items-end gap-2">
                  {(users?.newUsersByMonth ?? []).slice(-6).map((point, index) => (
                    <div key={point.month} className="flex-1">
                      <div className="rounded-t-xl bg-brand-600/80" style={{ height: `${Math.max(18, point.value * 10)}px` }} />
                      <p className="mt-2 text-center text-[10px] uppercase tracking-[0.15em] text-slate-500">{point.month.slice(5)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Recent orders" subtitle="Latest transactions from the connected data source">
          {recentLoad ? (
            <SkeletonTable rows={6} cols={6} />
          ) : (recent?.orders?.length ?? 0) === 0 ? (
            <EmptyState message="No recent orders were found for this data source." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-border text-left text-[11px] uppercase tracking-[0.2em] text-slate-500">
                    <th className="px-3 py-3">Order</th>
                    <th className="px-3 py-3">Customer</th>
                    <th className="px-3 py-3">Product</th>
                    <th className="px-3 py-3">Amount</th>
                    <th className="px-3 py-3">Discount</th>
                    <th className="px-3 py-3">Net</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.orders.map((order) => (
                    <tr key={`${order.order_no}-${order.order_date_time}`} className="border-b border-surface-border/60 text-slate-700 last:border-b-0">
                      <td className="px-3 py-3">
                        <div className="font-medium text-slate-950">#{order.order_no}</div>
                        <div className="mt-1 text-[11px] text-slate-500">{new Date(order.order_date_time).toLocaleDateString()}</div>
                      </td>
                      <td className="px-3 py-3">{order.user_name || 'Unknown'}</td>
                      <td className="px-3 py-3">{order.product_name || 'Unknown'}</td>
                      <td className="px-3 py-3">{formatCurrency(order.amount)}</td>
                      <td className="px-3 py-3">{formatCurrency(order.discount_amount)}</td>
                      <td className="px-3 py-3 font-semibold text-emerald-600">{formatCurrency(order.net_amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  )
}

export default DashboardOverview
