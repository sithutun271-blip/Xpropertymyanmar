import { Hono } from 'hono'
import type { Property } from '../lib/types'
import { uuid, hashPassword } from '../lib/types'
import {
  listProperties,
  propertyBySlug,
  getHistory,
  getAgent,
} from '../lib/db'
import { parseCriteria, rankProperties, buildAnswer, valuate, analysePhoto } from '../lib/ai'

type Env = { DB: D1Database }
const api = new Hono<{ Bindings: Env }>()

/* ---------- session helpers ---------- */
const COOKIE = 'eiq_sid'

const getUserId = async (c: any): Promise<string | null> => {
  const cookie = c.req.header('cookie') ?? ''
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))
  if (!match) return null
  const row = await c.env.DB.prepare('SELECT user_id FROM sessions WHERE token = ?')
    .bind(match[1])
    .first<any>()
  return row?.user_id ?? null
}

const requireUser = async (c: any) => {
  const id = await getUserId(c)
  if (!id) {
    return { error: c.json({ error: 'auth_required', message: 'Please sign in to continue.' }, 401) }
  }
  return { userId: id as string }
}

const setSession = async (c: any, userId: string) => {
  const token = uuid().replace(/-/g, '')
  await c.env.DB.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').bind(token, userId).run()
  c.header(
    'Set-Cookie',
    `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`,
  )
  return token
}

/* ---------- bootstrap ---------- */
api.get('/bootstrap', async (c) => {
  const userId = await getUserId(c)
  const user = userId
    ? await c.env.DB.prepare('SELECT id, name, email, avatar, is_guest FROM users WHERE id = ?')
        .bind(userId)
        .first<any>()
    : null

  const properties = await listProperties(c.env.DB, { userId: userId ?? 'anon', limit: 60 })

  const savedRows = userId
    ? await c.env.DB.prepare('SELECT property_id FROM saved WHERE user_id = ?').bind(userId).all<any>()
    : { results: [] as any[] }

  const tours = userId
    ? await c.env.DB.prepare(
        `SELECT t.*, p.title, p.hero, p.city, p.slug, p.address, p.beds, p.baths, p.area_sqft, p.price, p.price_unit
         FROM tours t JOIN properties p ON p.id = t.property_id
         WHERE t.user_id = ? ORDER BY t.created_at DESC`,
      )
        .bind(userId)
        .all<any>()
    : { results: [] as any[] }

  const reports = userId
    ? await c.env.DB.prepare('SELECT * FROM reports WHERE user_id = ? ORDER BY created_at DESC')
        .bind(userId)
        .all<any>()
    : { results: [] as any[] }

  const cities = [...new Set(properties.map((p) => p.city))].sort()

  return c.json({
    user: user ? { ...user, is_guest: !!user.is_guest } : null,
    properties,
    saved: (savedRows.results ?? []).map((r: any) => r.property_id),
    tours: tours.results ?? [],
    reports: reports.results ?? [],
    cities,
  })
})

/* ---------- auth ---------- */
api.post('/auth/guest', async (c) => {
  const id = uuid()
  await c.env.DB.prepare(
    'INSERT INTO users (id, email, name, avatar, is_guest) VALUES (?, ?, ?, ?, 1)',
  )
    .bind(id, `guest-${id.slice(0, 6)}@estateiq.local`, 'Sarah Johnson', '/static/img/agent-3.webp')
    .run()
  await setSession(c, id)
  const user = await c.env.DB.prepare('SELECT id, name, email, avatar, is_guest FROM users WHERE id = ?')
    .bind(id)
    .first<any>()
  return c.json({ user: { ...user, is_guest: true } })
})

api.post('/auth/signup', async (c) => {
  const body = await c.req.json<{ email?: string; password?: string; name?: string }>().catch(() => ({}))
  const email = (body.email ?? '').trim().toLowerCase()
  const password = body.password ?? ''
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  if (password.length < 6) return c.json({ error: 'Password must be at least 6 characters.' }, 400)

  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first<any>()
  if (existing) return c.json({ error: 'An account with this email already exists. Sign in instead.' }, 409)

  const id = uuid()
  const name = (body.name ?? '').trim() || email.split('@')[0].replace(/[._]/g, ' ')
  const pretty = name.replace(/\b\w/g, (m) => m.toUpperCase())
  const hash = await hashPassword(password, id)
  await c.env.DB.prepare(
    'INSERT INTO users (id, email, name, password_hash, avatar) VALUES (?, ?, ?, ?, ?)',
  )
    .bind(id, email, pretty, hash, '/static/img/agent-3.webp')
    .run()
  await setSession(c, id)
  return c.json({ user: { id, email, name: pretty, avatar: '/static/img/agent-3.webp', is_guest: false } })
})

api.post('/auth/login', async (c) => {
  const body = await c.req.json<{ email?: string; password?: string }>().catch(() => ({}))
  const email = (body.email ?? '').trim().toLowerCase()
  const password = body.password ?? ''
  const user = await c.env.DB.prepare(
    'SELECT id, email, name, avatar, password_hash FROM users WHERE email = ?',
  )
    .bind(email)
    .first<any>()
  if (!user) return c.json({ error: 'No account found for that email.' }, 404)
  const hash = await hashPassword(password, user.id)
  if (hash !== user.password_hash) return c.json({ error: 'Incorrect password. Try again.' }, 401)
  await setSession(c, user.id)
  return c.json({
    user: { id: user.id, email: user.email, name: user.name, avatar: user.avatar, is_guest: false },
  })
})

api.post('/auth/logout', async (c) => {
  const cookie = c.req.header('cookie') ?? ''
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))
  if (match) await c.env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(match[1]).run()
  c.header('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`)
  return c.json({ ok: true })
})

/* ---------- properties ---------- */
api.get('/properties', async (c) => {
  const userId = (await getUserId(c)) ?? 'anon'
  const q = c.req.query()
  const where: string[] = []
  const binds: unknown[] = []

  if (q.purpose === 'buy' || q.purpose === 'rent') {
    where.push('p.purpose = ?')
    binds.push(q.purpose)
  }
  if (q.kind) {
    where.push('p.kind = ?')
    binds.push(q.kind)
  }
  if (q.city) {
    where.push('LOWER(p.city) LIKE ?')
    binds.push(`%${q.city.toLowerCase()}%`)
  }
  if (q.q) {
    where.push('(LOWER(p.title) LIKE ? OR LOWER(p.city) LIKE ? OR LOWER(p.address) LIKE ?)')
    const like = `%${q.q.toLowerCase()}%`
    binds.push(like, like, like)
  }
  if (q.minPrice) {
    where.push('p.price >= ?')
    binds.push(Number(q.minPrice))
  }
  if (q.maxPrice) {
    where.push('p.price <= ?')
    binds.push(Number(q.maxPrice))
  }
  if (q.beds) {
    where.push('p.beds >= ?')
    binds.push(Number(q.beds))
  }
  if (q.baths) {
    where.push('p.baths >= ?')
    binds.push(Number(q.baths))
  }
  if (q.parking) {
    where.push('p.parking >= ?')
    binds.push(Number(q.parking))
  }
  if (q.amenity) {
    where.push('LOWER(p.amenities) LIKE ?')
    binds.push(`%${String(q.amenity).toLowerCase()}%`)
  }

  const results = await listProperties(c.env.DB, {
    userId,
    where,
    binds,
    sort: q.sort,
    limit: Math.min(Number(q.limit) || 60, 100),
  })
  return c.json({ results, count: results.length })
})

api.get('/properties/:slug', async (c) => {
  const userId = (await getUserId(c)) ?? 'anon'
  const slug = c.req.param('slug')
  const property = await propertyBySlug(c.env.DB, slug, userId)
  if (!property) return c.json({ error: 'not_found' }, 404)

  const [history, agent, all] = await Promise.all([
    getHistory(c.env.DB, property.id),
    property.agent_id ? getAgent(c.env.DB, property.agent_id) : Promise.resolve(null),
    listProperties(c.env.DB, { userId, limit: 100 }),
  ])
  const valuation = valuate(property, all)
  const similar = all
    .filter((p) => p.id !== property.id && p.purpose === property.purpose)
    .sort((a, b) => Math.abs(a.price - property.price) - Math.abs(b.price - property.price))
    .slice(0, 6)

  return c.json({ property, history, agent, valuation, similar })
})

/* ---------- saved ---------- */
api.post('/saved/:id', async (c) => {
  const auth = await requireUser(c)
  if ('error' in auth) return auth.error
  const id = c.req.param('id')
  const existing = await c.env.DB.prepare('SELECT 1 FROM saved WHERE user_id = ? AND property_id = ?')
    .bind(auth.userId, id)
    .first()
  if (existing) {
    await c.env.DB.prepare('DELETE FROM saved WHERE user_id = ? AND property_id = ?').bind(auth.userId, id).run()
    return c.json({ saved: false })
  }
  await c.env.DB.prepare('INSERT INTO saved (user_id, property_id) VALUES (?, ?)').bind(auth.userId, id).run()
  return c.json({ saved: true })
})

api.get('/saved', async (c) => {
  const auth = await requireUser(c)
  if ('error' in auth) return auth.error
  const rows = await c.env.DB.prepare(
    `SELECT p.*, 1 AS saved FROM saved s JOIN properties p ON p.id = s.property_id
     WHERE s.user_id = ? ORDER BY s.created_at DESC`,
  )
    .bind(auth.userId)
    .all<any>()
  const results = (rows.results ?? []).map((r) => ({
    ...r,
    images: JSON.parse(r.images || '[]'),
    amenities: JSON.parse(r.amenities || '[]'),
    tags: JSON.parse(r.tags || '[]'),
    saved: true,
  }))
  return c.json({ results })
})

/* ---------- AI ---------- */
api.post('/ai/search', async (c) => {
  const userId = (await getUserId(c)) ?? 'anon'
  const { query } = await c.req.json<{ query?: string }>().catch(() => ({}))
  if (!query || !query.trim()) return c.json({ error: 'Ask me something about the homes you want.' }, 400)

  const all = await listProperties(c.env.DB, { userId, limit: 100 })
  const criteria = parseCriteria(query)
  const scored = rankProperties(all, criteria)
  const answer = buildAnswer(query, criteria, scored)

  if (userId !== 'anon') {
    await c.env.DB.prepare('INSERT INTO messages (user_id, role, content, payload) VALUES (?, ?, ?, ?)')
      .bind(userId, 'assistant', answer, JSON.stringify(scored.slice(0, 3).map((s) => s.property.slug)))
      .run()
  }

  return c.json({
    answer,
    criteria,
    results: scored.slice(0, 8).map((s) => ({ ...s.property, matchScore: s.score, reasons: s.reasons })),
    total: scored.length,
  })
})

api.post('/ai/analyse-photo', async (c) => {
  const body = await c.req
    .json<{ note?: string; hasPhoto?: boolean }>()
    .catch(() => ({ note: '', hasPhoto: false }))
  const analysis = analysePhoto(body.note ?? '', !!body.hasPhoto)
  return c.json(analysis)
})

/* ---------- tours ---------- */
api.post('/tours', async (c) => {
  const auth = await requireUser(c)
  if ('error' in auth) return auth.error
  const body = await c.req
    .json<{ propertyId: string; mode?: string; date: string; time: string; name?: string; phone?: string }>()
    .catch(() => null as any)
  if (!body?.propertyId || !body.date || !body.time) {
    return c.json({ error: 'Pick a date and time for the tour.' }, 400)
  }
  const id = uuid()
  await c.env.DB.prepare(
    `INSERT INTO tours (id, user_id, property_id, mode, tour_date, tour_time, contact_name, contact_phone)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(id, auth.userId, body.propertyId, body.mode ?? 'in_person', body.date, body.time, body.name ?? '', body.phone ?? '')
    .run()
  await c.env.DB.prepare('INSERT INTO tour_events (tour_id, status, note) VALUES (?, ?, ?)')
    .bind(id, 'pending', 'Tour requested')
    .run()
  const tour = await c.env.DB.prepare('SELECT * FROM tours WHERE id = ?').bind(id).first()
  return c.json({ tour })
})

api.patch('/tours/:id', async (c) => {
  const auth = await requireUser(c)
  if ('error' in auth) return auth.error
  const id = c.req.param('id')
  const body = await c.req.json<{ status?: string; date?: string; time?: string; note?: string }>().catch(() => ({}))
  const tour = await c.env.DB.prepare('SELECT * FROM tours WHERE id = ? AND user_id = ?')
    .bind(id, auth.userId)
    .first<any>()
  if (!tour) return c.json({ error: 'not_found' }, 404)

  if (body.date || body.time) {
    await c.env.DB.prepare('UPDATE tours SET tour_date = ?, tour_time = ?, status = ? WHERE id = ?')
      .bind(body.date ?? tour.tour_date, body.time ?? tour.tour_time, 'pending', id)
      .run()
    await c.env.DB.prepare('INSERT INTO tour_events (tour_id, status, note) VALUES (?, ?, ?)')
      .bind(id, 'rescheduled', body.note ?? `Moved to ${body.date ?? tour.tour_date} ${body.time ?? tour.tour_time}`)
      .run()
  }
  if (body.status) {
    await c.env.DB.prepare('UPDATE tours SET status = ? WHERE id = ?').bind(body.status, id).run()
    await c.env.DB.prepare('INSERT INTO tour_events (tour_id, status, note) VALUES (?, ?, ?)')
      .bind(id, body.status, body.note ?? '')
      .run()
  }
  const updated = await c.env.DB.prepare('SELECT * FROM tours WHERE id = ?').bind(id).first()
  return c.json({ tour: updated })
})

api.get('/tours', async (c) => {
  const auth = await requireUser(c)
  if ('error' in auth) return auth.error
  const rows = await c.env.DB.prepare(
    `SELECT t.*, p.title, p.hero, p.city, p.slug, p.address, p.beds, p.baths, p.area_sqft, p.price, p.price_unit
     FROM tours t JOIN properties p ON p.id = t.property_id
     WHERE t.user_id = ? ORDER BY t.created_at DESC`,
  )
    .bind(auth.userId)
    .all<any>()
  return c.json({ results: rows.results ?? [] })
})

/* ---------- maintenance reports ---------- */
api.post('/reports', async (c) => {
  const auth = await requireUser(c)
  if ('error' in auth) return auth.error
  const body = await c.req
    .json<{
      issue: string
      category: string
      location: string
      priority?: string
      confidence?: string
      note?: string
      photo?: string
      propertyId?: string
    }>()
    .catch(() => null as any)
  if (!body?.issue) return c.json({ error: 'Describe the issue first.' }, 400)
  const id = uuid()
  await c.env.DB.prepare(
    `INSERT INTO reports (id, user_id, property_id, issue, category, location, priority, confidence, photo, note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      id,
      auth.userId,
      body.propertyId ?? null,
      body.issue,
      body.category,
      body.location,
      body.priority ?? 'medium',
      body.confidence ?? 'High confidence',
      body.photo ?? '',
      body.note ?? '',
    )
    .run()
  const report = await c.env.DB.prepare('SELECT * FROM reports WHERE id = ?').bind(id).first()
  return c.json({ report })
})

api.get('/reports', async (c) => {
  const auth = await requireUser(c)
  if ('error' in auth) return auth.error
  const rows = await c.env.DB.prepare('SELECT * FROM reports WHERE user_id = ? ORDER BY created_at DESC')
    .bind(auth.userId)
    .all<any>()
  return c.json({ results: rows.results ?? [] })
})

/* ---------- agents ---------- */
api.get('/agents/:id', async (c) => {
  const agent = await getAgent(c.env.DB, c.req.param('id'))
  if (!agent) return c.json({ error: 'not_found' }, 404)
  return c.json(agent)
})

/* ---------- compare ---------- */
api.post('/compare', async (c) => {
  const { slugs } = await c.req.json<{ slugs?: string[] }>().catch(() => ({ slugs: [] }))
  if (!slugs?.length) return c.json({ error: 'Select two homes to compare.' }, 400)
  const userId = (await getUserId(c)) ?? 'anon'
  const all = await listProperties(c.env.DB, { userId, limit: 100 })
  const picked = slugs.map((s) => all.find((p) => p.slug === s)).filter(Boolean) as Property[]
  return c.json({
    items: picked.map((p) => ({
      ...p,
      valuation: valuate(p, all),
      pricePerSqft: Math.round(p.price / p.area_sqft),
    })),
  })
})

export default api
