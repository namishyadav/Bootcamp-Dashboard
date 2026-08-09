import { Router } from 'express'
import { ok, fail }       from '../lib/respond.js'
import { parsePagination, parseSort } from '../lib/validate.js'

const router = Router()

const ALLOWED_SORT = ['order_no', 'order_date_time', 'amount', 'discount_amount', 'user_id', 'product_id']

// GET /api/orders?page=1&limit=20&sort=order_date_time&dir=desc&startDate=&endDate=
router.get('/', async (req, res) => {
  const { supabase } = res.locals
  const { page, limit, from, to } = parsePagination(req.query)
  const { col, asc }              = parseSort(req.query, ALLOWED_SORT, 'order_date_time')

  let query = supabase
    .from('orders')
    .select('*', { count: 'exact' })
    .order(col, { ascending: asc })
    .range(from, to)

  if (req.query.startDate) {
    const d = new Date(req.query.startDate)
    if (!isNaN(d.getTime())) query = query.gte('order_date_time', req.query.startDate)
  }
  if (req.query.endDate) {
    const d = new Date(req.query.endDate)
    if (!isNaN(d.getTime())) query = query.lte('order_date_time', req.query.endDate)
  }

  const { data, error, count } = await query
  if (error) return fail(res, error.message)

  return ok(res, { rows: data, total: count, page, limit })
})

// GET /api/orders/:id
// Uses .limit(1) instead of .single() to handle duplicate order_no rows gracefully
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  if (isNaN(id)) return fail(res, 'Invalid order ID', 400)

  const { supabase } = res.locals
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('order_no', id)
    .limit(1)

  if (error) return fail(res, error.message, 500)
  if (!data || data.length === 0) return fail(res, `Order ${id} not found`, 404)
  return ok(res, data[0])
})

export default router
