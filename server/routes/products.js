import { Router } from 'express'
import { ok, fail }       from '../lib/respond.js'
import { parsePagination, parseSort } from '../lib/validate.js'

const router = Router()

const ALLOWED_SORT = ['prod_id', 'productName', 'amount', 'validity', 'data_limit']

// GET /api/products?page=1&limit=20&sort=prod_id&dir=asc
router.get('/', async (req, res) => {
  const { supabase } = res.locals
  const { page, limit, from, to } = parsePagination(req.query)
  const { col, asc }              = parseSort(req.query, ALLOWED_SORT, 'prod_id')

  const { data, error, count } = await supabase
    .from('products')
    .select('*', { count: 'exact' })
    .order(col, { ascending: asc })
    .range(from, to)

  if (error) return fail(res, error.message)
  return ok(res, { rows: data, total: count, page, limit })
})

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  if (isNaN(id)) return fail(res, 'Invalid product ID', 400)

  const { supabase } = res.locals
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('prod_id', id)
    .limit(1)

  if (error) return fail(res, error.message, 500)
  if (!data || data.length === 0) return fail(res, `Product ${id} not found`, 404)
  return ok(res, data[0])
})

export default router
