import { Router } from 'express'
import { ok, fail }       from '../lib/respond.js'
import { parsePagination, parseSort } from '../lib/validate.js'

const router = Router()

const ALLOWED_SORT = ['destination_id', 'destination_name', 'destination_type', 'is_active']

// GET /api/destinations?page=1&limit=20&active=1
router.get('/', async (req, res) => {
  const { supabase } = res.locals
  const { page, limit, from, to } = parsePagination(req.query)
  const { col, asc }              = parseSort(req.query, ALLOWED_SORT, 'destination_name')

  let query = supabase
    .from('destinations')
    .select('*', { count: 'exact' })
    .order(col, { ascending: asc })
    .range(from, to)

  if (req.query.active !== undefined) {
    const activeVal = parseInt(req.query.active)
    if (activeVal !== 0 && activeVal !== 1) return fail(res, 'active must be 0 or 1', 400)
    query = query.eq('is_active', activeVal)
  }

  const { data, error, count } = await query
  if (error) return fail(res, error.message)
  return ok(res, { rows: data, total: count, page, limit })
})

// GET /api/destinations/:id
// destination_id is a character varying (e.g. "SGP", "ZMB") — no parseInt
router.get('/:id', async (req, res) => {
  const id = req.params.id.trim()
  if (!id || id.length > 20) return fail(res, 'Invalid destination ID', 400)

  const { supabase } = res.locals
  const { data, error } = await supabase
    .from('destinations')
    .select('*')
    .eq('destination_id', id)
    .limit(1)

  if (error) return fail(res, error.message, 500)
  if (!data || data.length === 0) return fail(res, `Destination ${id} not found`, 404)
  return ok(res, data[0])
})

export default router
