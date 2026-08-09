import { Router } from 'express'
import { ok, fail }       from '../lib/respond.js'
import { parsePagination, parseSort } from '../lib/validate.js'

const router = Router()

const ALLOWED_SORT = ['user_id', 'name', 'created_dateTime', 'user_role', 'country_code']

// GET /api/users?page=1&limit=20&search=&sort=created_dateTime&dir=desc
router.get('/', async (req, res) => {
  const { supabase } = res.locals
  const { page, limit, from, to } = parsePagination(req.query)
  const { col, asc }              = parseSort(req.query, ALLOWED_SORT, 'created_dateTime')
  const search = (req.query.search || '').trim().slice(0, 100) // cap length

  let query = supabase
    .from('users')
    .select('*', { count: 'exact' })
    .order(col, { ascending: asc })
    .range(from, to)

  if (search) query = query.ilike('name', `%${search}%`)

  const { data, error, count } = await query
  if (error) return fail(res, error.message)
  return ok(res, { rows: data, total: count, page, limit })
})

// GET /api/users/:id
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  if (isNaN(id)) return fail(res, 'Invalid user ID', 400)

  const { supabase } = res.locals
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('user_id', id)
    .limit(1)

  if (error) return fail(res, error.message, 500)
  if (!data || data.length === 0) return fail(res, `User ${id} not found`, 404)
  return ok(res, data[0])
})

export default router
