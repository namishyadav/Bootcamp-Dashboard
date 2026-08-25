import express    from 'express'
import cors        from 'cors'
import dotenv      from 'dotenv'
import { createClient } from '@supabase/supabase-js'

import dashboardRouter    from './routes/dashboard.js'
import ordersRouter       from './routes/orders.js'
import productsRouter     from './routes/products.js'
import usersRouter        from './routes/users.js'
import destinationsRouter from './routes/destinations.js'

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 3001

// ── CORS ───────────────────────────────────────────────────────────────────
// In production replace the origin with your actual frontend domain.
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:4173',
  'https://namishyadav.github.io',
  process.env.FRONTEND_ORIGIN,
].filter(Boolean)

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (e.g. Postman, curl)
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true)
    cb(new Error(`CORS: origin ${origin} not allowed`))
  },
  methods: ['GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

// ── Security headers ───────────────────────────────────────────────────────
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-XSS-Protection', '1; mode=block')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  next()
})

app.use(express.json({ limit: '100kb' }))

// ── Supabase client (injected into every request via res.locals) ───────────
if (!process.env.VITE_SUPABASE_URL || !process.env.VITE_SUPABASE_ANON_KEY) {
  console.error('FATAL: VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is not set in .env')
  process.exit(1)
}

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
)

app.use((req, res, next) => {
  res.locals.supabase = supabase
  next()
})

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/dashboard',    dashboardRouter)
app.use('/api/orders',       ordersRouter)
app.use('/api/products',     productsRouter)
app.use('/api/users',        usersRouter)
app.use('/api/destinations', destinationsRouter)

// ── Health check ───────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', ts: new Date().toISOString() }, error: null })
})

// ── 404 handler ────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, data: null, error: { message: 'Route not found' } })
})

// ── Global error handler ───────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err)
  // Never leak stack traces to clients
  const msg = process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message
  res.status(500).json({ success: false, data: null, error: { message: msg } })
})

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`)
})
