import { Router } from 'express'
import { ok, fail }          from '../lib/respond.js'
import { parseDateRange, priorPeriod, toISODate } from '../lib/validate.js'

const router = Router()

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function pctChange(current, previous) {
  if (previous === 0) return current > 0 ? 100 : 0
  return +((( current - previous) / previous) * 100).toFixed(1)
}

function buildMonthSeries(rows, dateField, valueField, months) {
  const now    = new Date()
  const result = {}
  for (let i = months - 1; i >= 0; i--) {
    const d   = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    result[key] = 0
  }
  rows.forEach(row => {
    const raw = row[dateField]
    if (!raw) return
    const d   = new Date(raw)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (key in result) result[key] += valueField ? (row[valueField] || 0) : 1
  })
  return Object.entries(result).map(([month, value]) => ({
    month,
    value: valueField ? +value.toFixed(2) : value,
  }))
}

function inPeriod(dateStr, start, end) {
  if (!dateStr) return false
  const t = new Date(dateStr).getTime()
  return t >= start.getTime() && t <= end.getTime() + 86400000
}

function aggregateInPeriod(rows, dateField, valueField, start, end) {
  let total = 0, count = 0
  rows.forEach(row => {
    if (!inPeriod(row[dateField], start, end)) return
    total += valueField ? (row[valueField] || 0) : 1
    count++
  })
  return { total: +total.toFixed(2), count }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/dashboard/kpis?period=30d
// ─────────────────────────────────────────────────────────────────────────────
router.get('/kpis', async (req, res) => {
  const { supabase } = res.locals
  let range
  try { range = parseDateRange(req.query) }
  catch (e) { return fail(res, e, 400) }

  const prior = priorPeriod(range.startDate, range.endDate)

  try {
    const [ordersAll, usersCnt, prodCnt, destRes] = await Promise.all([
      supabase.from('orders').select('order_no, order_date_time, amount, discount_amount, user_id'),
      supabase.from('users').select('user_id', { count: 'exact', head: true }),
      supabase.from('products').select('prod_id', { count: 'exact', head: true }),
      supabase.from('destinations').select('destination_id, is_active'),
    ])

    if (ordersAll.error) throw ordersAll.error
    if (usersCnt.error)  throw usersCnt.error
    if (prodCnt.error)   throw prodCnt.error
    if (destRes.error)   throw destRes.error

    const orders = ordersAll.data || []
    const dests  = destRes.data   || []

    const cur         = aggregateInPeriod(orders, 'order_date_time', 'amount',          range.startDate, range.endDate)
    const curDiscount = aggregateInPeriod(orders, 'order_date_time', 'discount_amount', range.startDate, range.endDate)
    const prv         = aggregateInPeriod(orders, 'order_date_time', 'amount',          prior.startDate, prior.endDate)
    const prvDiscount = aggregateInPeriod(orders, 'order_date_time', 'discount_amount', prior.startDate, prior.endDate)

    const curAvg = cur.count > 0 ? cur.total / cur.count : 0
    const prvAvg = prv.count > 0 ? prv.total / prv.count : 0

    return ok(res, {
      period:    range.label,
      startDate: toISODate(range.startDate),
      endDate:   toISODate(range.endDate),
      orders: {
        current:  cur.count,
        previous: prv.count,
        change:   pctChange(cur.count, prv.count),
      },
      revenue: {
        current:  cur.total,
        previous: prv.total,
        change:   pctChange(cur.total, prv.total),
      },
      avgOrderValue: {
        current:  +curAvg.toFixed(2),
        previous: +prvAvg.toFixed(2),
        change:   pctChange(curAvg, prvAvg),
      },
      discounts: {
        current:  curDiscount.total,
        previous: prvDiscount.total,
        change:   pctChange(curDiscount.total, prvDiscount.total),
      },
      totalUsers:         usersCnt.count ?? 0,
      totalProducts:      prodCnt.count  ?? 0,
      totalDestinations:  dests.length,
      activeDestinations: dests.filter(d => d.is_active === 1).length,
    })
  } catch (err) {
    console.error('[/dashboard/kpis]', err)
    return fail(res, err.message)
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/dashboard/revenue?period=30d
// ─────────────────────────────────────────────────────────────────────────────
router.get('/revenue', async (req, res) => {
  const { supabase } = res.locals
  let range
  try { range = parseDateRange(req.query) }
  catch (e) { return fail(res, e, 400) }

  try {
    const { data: orders, error } = await supabase
      .from('orders')
      .select('order_date_time, amount, discount_amount')

    if (error) throw error

    const s    = range.startDate
    const e    = range.endDate
    const days = Math.round((e - s) / 86400000) + 1
    const series = {}

    for (let i = 0; i < days; i++) {
      const d   = new Date(s.getTime()); d.setDate(s.getDate() + i)
      const key = d.toISOString().slice(0, 10)
      series[key] = { date: key, revenue: 0, discount: 0, net: 0 }
    }

    ;(orders || []).forEach(row => {
      if (!row.order_date_time) return
      const key = new Date(row.order_date_time).toISOString().slice(0, 10)
      if (key in series) {
        series[key].revenue  += row.amount          || 0
        series[key].discount += row.discount_amount || 0
        series[key].net      += (row.amount || 0) - (row.discount_amount || 0)
      }
    })

    const monthlyRevenue = buildMonthSeries(orders || [], 'order_date_time', 'amount', 12)

    return ok(res, {
      series: Object.values(series).map(r => ({
        date:     r.date,
        revenue:  +r.revenue.toFixed(2),
        discount: +r.discount.toFixed(2),
        net:      +r.net.toFixed(2),
      })),
      monthlyRevenue,
      period: range.label,
    })
  } catch (err) {
    console.error('[/dashboard/revenue]', err)
    return fail(res, err.message)
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/dashboard/orders?period=30d
// ─────────────────────────────────────────────────────────────────────────────
router.get('/orders', async (req, res) => {
  const { supabase } = res.locals
  let range
  try { range = parseDateRange(req.query) }
  catch (e) { return fail(res, e, 400) }

  try {
    const { data: orders, error } = await supabase
      .from('orders')
      .select('order_date_time, amount')

    if (error) throw error

    const s    = range.startDate
    const e    = range.endDate
    const days = Math.round((e - s) / 86400000) + 1
    const series = {}

    for (let i = 0; i < days; i++) {
      const d   = new Date(s.getTime()); d.setDate(s.getDate() + i)
      const key = d.toISOString().slice(0, 10)
      series[key] = { date: key, orders: 0 }
    }

    ;(orders || []).forEach(row => {
      if (!row.order_date_time) return
      const key = new Date(row.order_date_time).toISOString().slice(0, 10)
      if (key in series) series[key].orders++
    })

    const monthlyOrders = buildMonthSeries(orders || [], 'order_date_time', null, 12)

    return ok(res, {
      series:        Object.values(series),
      monthlyOrders,
      period:        range.label,
    })
  } catch (err) {
    console.error('[/dashboard/orders]', err)
    return fail(res, err.message)
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/dashboard/destinations?period=30d
// ─────────────────────────────────────────────────────────────────────────────
router.get('/destinations', async (req, res) => {
  const { supabase } = res.locals
  let range
  try { range = parseDateRange(req.query) }
  catch (e) { return fail(res, e, 400) }

  try {
    const [destRes, ordersRes, productsRes] = await Promise.all([
      supabase.from('destinations').select('destination_id, destination_name, destination_type, is_active, flag_path'),
      supabase.from('orders').select('order_no, order_date_time, product_id, amount'),
      supabase.from('products').select('prod_id, allocatedDestinations, coverageDestinations, productName'),
    ])

    if (destRes.error)    throw destRes.error
    if (ordersRes.error)  throw ordersRes.error
    if (productsRes.error) throw productsRes.error

    const destinations = destRes.data    || []
    const orders       = ordersRes.data  || []
    const products     = productsRes.data || []

    // Build product → destination mapping.
    // allocatedDestinations / coverageDestinations are comma-separated string
    // codes that match destinations.destination_id (e.g. "SGP,MYS,SGMY").
    // We prefer allocatedDestinations; fall back to coverageDestinations.
    const prodDestMap = {}
    products.forEach(p => {
      const raw = (p.allocatedDestinations || p.coverageDestinations || '').trim()
      const ids = raw.length ? raw.split(',').map(s => s.trim()).filter(Boolean) : []
      prodDestMap[p.prod_id] = ids
    })

    // Filter orders in period
    const periodOrders = orders.filter(o => inPeriod(o.order_date_time, range.startDate, range.endDate))

    // Accumulate per destination — keyed by destination_id string (e.g. "SGP").
    // Skip destinations with blank/null IDs (data quality guard).
    const destStats = {}
    destinations.forEach(d => {
      if (!d.destination_id) return   // skip rows with empty string ID
      destStats[d.destination_id] = {
        destination_id:   d.destination_id,
        destination_name: d.destination_name || `Destination ${d.destination_id}`,
        destination_type: d.destination_type,
        is_active:        d.is_active,
        flag_path:        d.flag_path,
        orders:           0,
        revenue:          0,
      }
    })

    periodOrders.forEach(o => {
      const destIds = prodDestMap[o.product_id] || []
      destIds.forEach(dId => {
        // dId is already a string code — use directly as the stats key
        if (destStats[dId]) {
          destStats[dId].orders  += 1
          destStats[dId].revenue += o.amount || 0
        }
      })
    })

    const totalOrders  = periodOrders.length
    const totalRevenue = periodOrders.reduce((s, o) => s + (o.amount || 0), 0)

    const ranked = Object.values(destStats)
      .map(d => ({
        ...d,
        revenue:          +d.revenue.toFixed(2),
        avgOrderValue:    d.orders > 0 ? +(d.revenue / d.orders).toFixed(2) : 0,
        orderShare:       totalOrders  > 0 ? +(d.orders  / totalOrders  * 100).toFixed(1) : 0,
        revenueShare:     totalRevenue > 0 ? +(d.revenue / totalRevenue * 100).toFixed(1) : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue)

    return ok(res, {
      period:       range.label,
      destinations: ranked,
      totalOrders,
      totalRevenue: +totalRevenue.toFixed(2),
    })
  } catch (err) {
    console.error('[/dashboard/destinations]', err)
    return fail(res, err.message)
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/dashboard/products?period=30d
// ─────────────────────────────────────────────────────────────────────────────
router.get('/products', async (req, res) => {
  const { supabase } = res.locals
  let range
  try { range = parseDateRange(req.query) }
  catch (e) { return fail(res, e, 400) }

  try {
    const [productsRes, ordersRes] = await Promise.all([
      supabase.from('products').select('prod_id, productName, amount, data_limit, validity, simMode'),
      supabase.from('orders').select('product_id, order_date_time, amount, discount_amount'),
    ])

    if (productsRes.error) throw productsRes.error
    if (ordersRes.error)   throw ordersRes.error

    const products = productsRes.data || []
    const orders   = ordersRes.data   || []

    // Filter orders in period
    const periodOrders = orders.filter(o => inPeriod(o.order_date_time, range.startDate, range.endDate))

    // Stats per product across ALL time (for ranking)
    const allTimeStats = {}
    products.forEach(p => {
      allTimeStats[p.prod_id] = { orders: 0, revenue: 0 }
    })
    orders.forEach(o => {
      if (allTimeStats[o.product_id] == null) return
      allTimeStats[o.product_id].orders  += 1
      allTimeStats[o.product_id].revenue += o.amount || 0
    })

    // Stats in period
    const periodStats = {}
    products.forEach(p => {
      periodStats[p.prod_id] = { orders: 0, revenue: 0 }
    })
    periodOrders.forEach(o => {
      if (periodStats[o.product_id] == null) return
      periodStats[o.product_id].orders  += 1
      periodStats[o.product_id].revenue += o.amount || 0
    })

    const totalPeriodRevenue = periodOrders.reduce((s, o) => s + (o.amount || 0), 0)
    const totalPeriodOrders  = periodOrders.length

    const ranked = products
      .map(p => ({
        prod_id:      p.prod_id,
        productName:  p.productName || `Product #${p.prod_id}`,
        listPrice:    p.amount,
        data_limit:   p.data_limit,
        validity:     p.validity,
        simMode:      p.simMode,
        // Period metrics
        periodOrders:  periodStats[p.prod_id]?.orders  || 0,
        periodRevenue: +(periodStats[p.prod_id]?.revenue || 0).toFixed(2),
        // All-time metrics
        allTimeOrders:  allTimeStats[p.prod_id]?.orders  || 0,
        allTimeRevenue: +(allTimeStats[p.prod_id]?.revenue || 0).toFixed(2),
        // Shares
        orderShare:   totalPeriodOrders  > 0
          ? +((periodStats[p.prod_id]?.orders  || 0) / totalPeriodOrders  * 100).toFixed(1)
          : 0,
        revenueShare: totalPeriodRevenue > 0
          ? +((periodStats[p.prod_id]?.revenue || 0) / totalPeriodRevenue * 100).toFixed(1)
          : 0,
      }))
      .sort((a, b) => b.allTimeOrders - a.allTimeOrders)

    // Top 5 for chart
    const top5 = ranked.slice(0, 5).map(p => ({
      name:   p.productName,
      orders: p.allTimeOrders,
      revenue: p.allTimeRevenue,
    }))

    return ok(res, {
      period:         range.label,
      products:       ranked,
      top5,
      totalPeriodOrders,
      totalPeriodRevenue: +totalPeriodRevenue.toFixed(2),
    })
  } catch (err) {
    console.error('[/dashboard/products]', err)
    return fail(res, err.message)
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/dashboard/users?period=30d
// ─────────────────────────────────────────────────────────────────────────────
router.get('/users', async (req, res) => {
  const { supabase } = res.locals
  let range
  try { range = parseDateRange(req.query) }
  catch (e) { return fail(res, e, 400) }

  const prior = priorPeriod(range.startDate, range.endDate)

  try {
    const [usersRes, ordersRes] = await Promise.all([
      supabase.from('users').select('user_id, created_dateTime, user_role'),
      supabase.from('orders').select('user_id, order_date_time, amount'),
    ])

    if (usersRes.error)  throw usersRes.error
    if (ordersRes.error) throw ordersRes.error

    const users  = usersRes.data  || []
    const orders = ordersRes.data || []

    const curNewUsers = users.filter(u => inPeriod(u.created_dateTime, range.startDate, range.endDate)).length
    const prvNewUsers = users.filter(u => inPeriod(u.created_dateTime, prior.startDate, prior.endDate)).length

    const activeInPeriod = new Set(
      orders.filter(o => inPeriod(o.order_date_time, range.startDate, range.endDate)).map(o => o.user_id)
    ).size

    const ordersPerUserMap = {}
    orders.forEach(o => {
      if (o.user_id == null) return
      ordersPerUserMap[o.user_id] = (ordersPerUserMap[o.user_id] || 0) + 1
    })
    const orderCounts    = Object.values(ordersPerUserMap)
    const avgOrdersPerUser = orderCounts.length
      ? +(orderCounts.reduce((s, v) => s + v, 0) / orderCounts.length).toFixed(2)
      : 0

    const roleDist = {}
    users.forEach(u => {
      const k = u.user_role != null ? `Role ${u.user_role}` : 'Unknown'
      roleDist[k] = (roleDist[k] || 0) + 1
    })
    const roleDistribution = Object.entries(roleDist)
      .map(([role, count]) => ({ role, count }))
      .sort((a, b) => b.count - a.count)

    const newUsersByMonth = buildMonthSeries(users, 'created_dateTime', null, 12)

    return ok(res, {
      period:       range.label,
      totalUsers:   users.length,
      newUsers: {
        current:  curNewUsers,
        previous: prvNewUsers,
        change:   pctChange(curNewUsers, prvNewUsers),
      },
      activeUsers:      activeInPeriod,
      avgOrdersPerUser,
      roleDistribution,
      newUsersByMonth,
    })
  } catch (err) {
    console.error('[/dashboard/users]', err)
    return fail(res, err.message)
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/dashboard/recent-orders?limit=10
// ─────────────────────────────────────────────────────────────────────────────
router.get('/recent-orders', async (req, res) => {
  const { supabase } = res.locals
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10))

  try {
    const { data: orders, error: oErr } = await supabase
      .from('orders')
      .select('order_no, order_date_time, user_id, product_id, amount, discount_amount, created_by')
      .order('order_date_time', { ascending: false })
      .limit(limit)

    if (oErr) throw oErr

    const rows    = orders || []
    const userIds = [...new Set(rows.map(r => r.user_id).filter(Boolean))]
    const prodIds = [...new Set(rows.map(r => r.product_id).filter(Boolean))]

    const [usersRes, prodsRes] = await Promise.all([
      userIds.length
        ? supabase.from('users').select('user_id, name, mobile').in('user_id', userIds)
        : Promise.resolve({ data: [] }),
      prodIds.length
        ? supabase.from('products').select('prod_id, productName').in('prod_id', prodIds)
        : Promise.resolve({ data: [] }),
    ])

    const userMap = {}
    ;(usersRes.data || []).forEach(u => {
      userMap[u.user_id] = u.name || u.mobile || `User #${u.user_id}`
    })
    const prodMap = {}
    ;(prodsRes.data || []).forEach(p => {
      prodMap[p.prod_id] = p.productName || `Product #${p.prod_id}`
    })

    const enriched = rows.map(r => ({
      order_no:        r.order_no,
      order_date_time: r.order_date_time,
      user_id:         r.user_id,
      user_name:       userMap[r.user_id] || null,
      product_id:      r.product_id,
      product_name:    prodMap[r.product_id] || null,
      amount:          r.amount,
      discount_amount: r.discount_amount,
      net_amount:      r.amount != null
        ? +((r.amount || 0) - (r.discount_amount || 0)).toFixed(2)
        : null,
      created_by: r.created_by,
    }))

    return ok(res, { orders: enriched })
  } catch (err) {
    console.error('[/dashboard/recent-orders]', err)
    return fail(res, err.message)
  }
})

export default router
