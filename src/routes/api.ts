import { Hono } from 'hono'
import type { Property } from '../lib/types'
import { uuid, hashPassword } from '../lib/types'
import {
  listProperties,
  propertyBySlug,
  getHistory,
  getAgent,
  getParcel,
  getFeed,
  getReels,
  getProfessionals,
  getThreads,
  getChatMessages,
  getQuestions,
  addQuestion,
  getRegistryEvents,
  addRegistryEvent,
} from '../lib/db'
import { parseCriteria, rankProperties, buildAnswer, valuate, analysePhoto } from '../lib/ai'

type Env = { DB: D1Database }
const api = new Hono<{ Bindings: Env }>()

/* ---------- session helpers ---------- */
const COOKIE = 'xph_sid'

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

const USER_COLS = 'id, name, name_mm, email, avatar, role, township, level, is_guest'

/* ---------- bootstrap ---------- */
api.get('/bootstrap', async (c) => {
  const userId = await getUserId(c)
  const db = c.env.DB

  const user = userId
    ? await db.prepare(`SELECT ${USER_COLS} FROM users WHERE id = ?`).bind(userId).first<any>()
    : null

  const uid = userId ?? 'anon'
  const properties = await listProperties(db, { userId: uid, limit: 60 })

  const empty = { results: [] as any[] }
  const [savedRows, likedRows, tourRows, reportRows, threadRows, verRows, parcelRows, fracRows] =
    await Promise.all([
      userId
        ? db.prepare('SELECT property_id FROM saved WHERE user_id = ?').bind(userId).all<any>()
        : empty,
      userId
        ? db.prepare('SELECT property_id FROM liked WHERE user_id = ?').bind(userId).all<any>()
        : empty,
      userId
        ? db
            .prepare(
              `SELECT t.*, p.title, p.hero, p.township, p.city, p.slug, p.address, p.beds, p.baths,
                      p.area_sqft, p.price, p.price_unit
               FROM tours t JOIN properties p ON p.id = t.property_id
               WHERE t.user_id = ? ORDER BY t.created_at DESC`,
            )
            .bind(userId)
            .all<any>()
        : empty,
      userId
        ? db.prepare('SELECT * FROM reports WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all<any>()
        : empty,
      db.prepare('SELECT * FROM threads ORDER BY updated_at DESC').all<any>(),
      db.prepare('SELECT * FROM verification_tasks ORDER BY position ASC').all<any>(),
      db.prepare('SELECT * FROM parcel_records ORDER BY updated_at DESC').all<any>(),
      db
        .prepare(
          `SELECT f.*, p.title, p.hero, p.slug, p.township, p.roi_percent
           FROM fractional_positions f JOIN properties p ON p.id = f.property_id
           ORDER BY f.created_at DESC`,
        )
        .all<any>(),
    ])

  const townships = [...new Set(properties.map((p) => p.township).filter(Boolean))] as string[]

  return c.json({
    user: user ? { ...user, is_guest: !!user.is_guest } : null,
    properties,
    saved: (savedRows.results ?? []).map((r: any) => r.property_id),
    liked: (likedRows.results ?? []).map((r: any) => r.property_id),
    tours: tourRows.results ?? [],
    reports: reportRows.results ?? [],
    threads: threadRows.results ?? [],
    verifications: verRows.results ?? [],
    parcels: parcelRows.results ?? [],
    fractional: fracRows.results ?? [],
    townships: townships.sort(),
    cities: ['Mandalay'],
  })
})

/* ---------- auth ---------- */
api.post('/auth/guest', async (c) => {
  const id = uuid()
  await c.env.DB.prepare(
    'INSERT INTO users (id, email, name, name_mm, avatar, role, township, level, is_guest) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)',
  )
    .bind(
      id,
      `guest-${id.slice(0, 6)}@xpropertyhub.local`,
      'Daw Su Mon',
      'ဒေါ်စုမွန်',
      '/static/img/agent-3.webp',
      'owner',
      'Mahaaungmyay',
      3,
    )
    .run()
  await setSession(c, id)
  const user = await c.env.DB.prepare(`SELECT ${USER_COLS} FROM users WHERE id = ?`).bind(id).first<any>()
  return c.json({ user: { ...user, is_guest: true } })
})

api.post('/auth/signup', async (c) => {
  const body = await c.req
    .json<{ email?: string; password?: string; name?: string; role?: string; township?: string }>()
    .catch(() => ({}))
  const email = (body.email ?? '').trim().toLowerCase()
  const password = body.password ?? ''
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  if (password.length < 6) return c.json({ error: 'Password must be at least 6 characters.' }, 400)

  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first<any>()
  if (existing) return c.json({ error: 'An account with this email already exists. Sign in instead.' }, 409)

  const id = uuid()
  const raw = (body.name ?? '').trim() || email.split('@')[0].replace(/[._]/g, ' ')
  const name = raw.replace(/\b\w/g, (m) => m.toUpperCase())
  const hash = await hashPassword(password, id)
  await c.env.DB.prepare(
    'INSERT INTO users (id, email, name, password_hash, avatar, role, township) VALUES (?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(id, email, name, hash, '/static/img/agent-3.webp', body.role ?? 'buyer', body.township ?? 'Mandalay')
    .run()
  await setSession(c, id)
  const user = await c.env.DB.prepare(`SELECT ${USER_COLS} FROM users WHERE id = ?`).bind(id).first<any>()
  return c.json({ user: { ...user, is_guest: false } })
})

api.post('/auth/login', async (c) => {
  const body = await c.req.json<{ email?: string; password?: string }>().catch(() => ({}))
  const email = (body.email ?? '').trim().toLowerCase()
  const user = await c.env.DB.prepare('SELECT id, password_hash FROM users WHERE email = ?')
    .bind(email)
    .first<any>()
  if (!user) return c.json({ error: 'No account found for that email.' }, 404)
  const hash = await hashPassword(body.password ?? '', user.id)
  if (hash !== user.password_hash) return c.json({ error: 'Incorrect password. Try again.' }, 401)
  await setSession(c, user.id)
  const full = await c.env.DB.prepare(`SELECT ${USER_COLS} FROM users WHERE id = ?`).bind(user.id).first<any>()
  return c.json({ user: { ...full, is_guest: false } })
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
  if (q.township) {
    where.push('p.township = ?')
    binds.push(q.township)
  }
  if (q.q) {
    where.push('(LOWER(p.title) LIKE ? OR LOWER(p.township) LIKE ? OR LOWER(p.address) LIKE ?)')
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
  const parcel = property.parcel_no ? await getParcel(c.env.DB, property.parcel_no) : null
  const questions = await getQuestions(c.env.DB, property.id)
  const registry = property.parcel_no ? await getRegistryEvents(c.env.DB, property.parcel_no) : []
  const similar = all
    .filter((p) => p.id !== property.id && p.purpose === property.purpose)
    .sort((a, b) => Math.abs(a.price - property.price) - Math.abs(b.price - property.price))
    .slice(0, 6)
  const related = all.filter((p) => p.id !== property.id && p.township === property.township).slice(0, 6)

  return c.json({ property, history, agent, valuation, parcel, questions, registry, similar, related })
})

/* ---------- property Q&A ---------- */
api.get('/properties/:slug/questions', async (c) => {
  const property = await propertyBySlug(c.env.DB, c.req.param('slug'))
  if (!property) return c.json({ error: 'not_found' }, 404)
  const questions = await getQuestions(c.env.DB, property.id)
  return c.json({ results: questions })
})

api.post('/properties/:slug/questions', async (c) => {
  const property = await propertyBySlug(c.env.DB, c.req.param('slug'))
  if (!property) return c.json({ error: 'not_found' }, 404)

  const body = await c.req.json<{ body?: string }>().catch(() => null as any)
  const text = (body?.body ?? '').trim()
  if (!text) return c.json({ error: 'Write a question first.' }, 400)
  if (text.length > 500) return c.json({ error: 'Keep the question under 500 characters.' }, 400)

  const userId = await getUserId(c)
  let author = 'Guest buyer'
  if (userId) {
    const row = await c.env.DB.prepare('SELECT name FROM users WHERE id = ?').bind(userId).first<any>()
    author = row?.name ?? 'Buyer'
  }

  const question = await addQuestion(c.env.DB, {
    id: uuid(),
    propertyId: property.id,
    userId,
    author,
    body: text,
  })
  return c.json({ question }, 201)
})

/* ---------- digital land registry ---------- */
api.get('/registry', async (c) => {
  const parcelNo = c.req.query('parcel')
  const events = await getRegistryEvents(c.env.DB, parcelNo || undefined)
  return c.json({ results: events })
})

api.post('/registry/:parcelNo/events', async (c) => {
  const auth = await requireUser(c)
  if ('error' in auth) return auth.error
  const parcelNo = c.req.param('parcelNo')
  const parcel = await getParcel(c.env.DB, parcelNo)
  if (!parcel) return c.json({ error: 'not_found', message: 'No parcel with that number.' }, 404)

  const body = await c.req.json<{ kind?: string; detail?: string }>().catch(() => null as any)
  const kind = (body?.kind ?? '').trim()
  if (!kind) return c.json({ error: 'Choose an action.' }, 400)

  const event = await addRegistryEvent(c.env.DB, {
    id: uuid(),
    parcelNo: parcel.parcel_no,
    kind,
    actor: auth.userId,
    detail: (body?.detail ?? '').slice(0, 300),
  })
  return c.json({ event }, 201)
})

/* ---------- saved / liked ---------- */
const toggle = async (c: any, table: 'saved' | 'liked', id: string) => {
  const auth = await requireUser(c)
  if ('error' in auth) return auth.error
  const existing = await c.env.DB.prepare(`SELECT 1 FROM ${table} WHERE user_id = ? AND property_id = ?`)
    .bind(auth.userId, id)
    .first()
  if (existing) {
    await c.env.DB.prepare(`DELETE FROM ${table} WHERE user_id = ? AND property_id = ?`)
      .bind(auth.userId, id)
      .run()
    return c.json({ [table === 'saved' ? 'saved' : 'liked']: false })
  }
  await c.env.DB.prepare(`INSERT INTO ${table} (user_id, property_id) VALUES (?, ?)`)
    .bind(auth.userId, id)
    .run()
  return c.json({ [table === 'saved' ? 'saved' : 'liked']: true })
}

api.post('/saved/:id', (c) => toggle(c, 'saved', c.req.param('id')))
api.post('/liked/:id', (c) => toggle(c, 'liked', c.req.param('id')))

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
  if (!query || !query.trim()) return c.json({ error: 'Ask me something about the parcels you want.' }, 400)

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
  return c.json(analysePhoto(body.note ?? '', !!body.hasPhoto))
})

api.post('/ai/valuate', async (c) => {
  const { slug } = await c.req.json<{ slug?: string }>().catch(() => ({}))
  const userId = (await getUserId(c)) ?? 'anon'
  const all = await listProperties(c.env.DB, { userId, limit: 100 })
  const p = all.find((x) => x.slug === slug) ?? all[0]
  if (!p) return c.json({ error: 'not_found' }, 404)
  return c.json({ property: p, valuation: valuate(p, all), history: await getHistory(c.env.DB, p.id) })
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
  const agent = await c.env.DB.prepare(
    'SELECT a.name FROM properties p LEFT JOIN agents a ON a.id = p.agent_id WHERE p.id = ?',
  )
    .bind(body.propertyId)
    .first<any>()
  await c.env.DB.prepare(
    `INSERT INTO tours (id, user_id, property_id, mode, tour_date, tour_time, contact_name, contact_phone, agent_name)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      id,
      auth.userId,
      body.propertyId,
      body.mode ?? 'in_person',
      body.date,
      body.time,
      body.name ?? '',
      body.phone ?? '',
      agent?.name ?? '',
    )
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
  const body = await c.req
    .json<{ status?: string; date?: string; time?: string; note?: string }>()
    .catch(() => ({}))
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
    `SELECT t.*, p.title, p.hero, p.township, p.city, p.slug, p.address, p.beds, p.baths,
            p.area_sqft, p.price, p.price_unit
     FROM tours t JOIN properties p ON p.id = t.property_id
     WHERE t.user_id = ? ORDER BY t.created_at DESC`,
  )
    .bind(auth.userId)
    .all<any>()
  return c.json({ results: rows.results ?? [] })
})

api.get('/tours/:id/events', async (c) => {
  const rows = await c.env.DB.prepare('SELECT status, note, created_at FROM tour_events WHERE tour_id = ? ORDER BY id ASC')
    .bind(c.req.param('id'))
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

/* ---------- parcels ---------- */
api.get('/parcels/:id', async (c) => {
  const parcel = await getParcel(c.env.DB, c.req.param('id'))
  if (!parcel) return c.json({ error: 'not_found' }, 404)
  return c.json(parcel)
})

/* ---------- social ---------- */
api.get('/feed', async (c) => {
  const filter = (c.req.query('filter') ?? 'for you').toLowerCase()
  return c.json({ results: await getFeed(c.env.DB, filter) })
})

api.get('/reels', async (c) => c.json({ results: await getReels(c.env.DB) }))

api.get('/professionals', async (c) => c.json({ results: await getProfessionals(c.env.DB) }))

/* ---------- verification ---------- */
api.get('/verifications', async (c) => {
  const rows = await c.env.DB.prepare('SELECT * FROM verification_tasks ORDER BY position ASC').all<any>()
  const results = rows.results ?? []
  const earned = results.filter((t: any) => t.status === 'verified').reduce((s: number, t: any) => s + t.points, 0)
  const total = results.reduce((s: number, t: any) => s + t.points, 0) || 1
  return c.json({ results, earned, total, score: Math.round((earned / total) * 100) })
})

api.post('/verifications/:id/complete', async (c) => {
  const id = c.req.param('id')
  await c.env.DB.prepare("UPDATE verification_tasks SET status = 'verified' WHERE id = ?").bind(id).run()
  const task = await c.env.DB.prepare('SELECT * FROM verification_tasks WHERE id = ?').bind(id).first()
  return c.json({ task })
})

/* ---------- queries / threads ---------- */
api.get('/threads', async (c) => c.json({ results: await getThreads(c.env.DB) }))

api.get('/threads/:id', async (c) => {
  const thread = await c.env.DB.prepare(
    `SELECT t.*, p.title AS property_title, p.hero AS property_hero, p.price, p.price_unit
     FROM threads t LEFT JOIN properties p ON p.id = t.property_id WHERE t.id = ?`,
  )
    .bind(c.req.param('id'))
    .first<any>()
  if (!thread) return c.json({ error: 'not_found' }, 404)
  return c.json({ thread, messages: await getChatMessages(c.env.DB, thread.id) })
})

api.post('/threads/:id/messages', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json<{ body?: string; offer?: number }>().catch(() => ({}))
  if (!body.body?.trim()) return c.json({ error: 'Message is empty.' }, 400)
  await c.env.DB.prepare('INSERT INTO chat_messages (thread_id, mine, body, offer) VALUES (?, 1, ?, ?)')
    .bind(id, body.body.trim(), body.offer ?? null)
    .run()
  await c.env.DB.prepare("UPDATE threads SET preview = ?, unread = 0 WHERE id = ?")
    .bind(body.body.trim(), id)
    .run()
  return c.json({ messages: await getChatMessages(c.env.DB, id) })
})

api.post('/threads/:id/read', async (c) => {
  await c.env.DB.prepare('UPDATE threads SET unread = 0 WHERE id = ?').bind(c.req.param('id')).run()
  return c.json({ ok: true })
})

/* ---------- fractional ownership ---------- */
api.get('/fractional', async (c) => {
  const rows = await c.env.DB.prepare(
    `SELECT f.*, p.title, p.hero, p.slug, p.township, p.roi_percent
     FROM fractional_positions f JOIN properties p ON p.id = f.property_id
     ORDER BY f.created_at DESC`,
  ).all<any>()
  const offers = await c.env.DB.prepare(
    `SELECT id, slug, title, hero, township, fractional_unit_price, fractional_units_total,
            fractional_units_sold, roi_percent
     FROM properties WHERE fractional_units_total IS NOT NULL ORDER BY roi_percent DESC`,
  ).all<any>()
  return c.json({ positions: rows.results ?? [], offers: offers.results ?? [] })
})

api.post('/fractional/:slug', async (c) => {
  const auth = await requireUser(c)
  if ('error' in auth) return auth.error
  const p = await propertyBySlug(c.env.DB, c.req.param('slug'))
  if (!p?.fractional_unit_price) return c.json({ error: 'This parcel is not fractionalised.' }, 400)
  const body = await c.req.json<{ units?: number }>().catch(() => ({ units: 1 }))
  const units = Math.max(1, Math.min(Number(body.units) || 1, 50))
  const id = uuid()
  await c.env.DB.prepare(
    'INSERT INTO fractional_positions (id, user_id, property_id, units, unit_price, yield_percent) VALUES (?, ?, ?, ?, ?, ?)',
  )
    .bind(id, auth.userId, p.id, units, p.fractional_unit_price, p.roi_percent ?? 0)
    .run()
  await c.env.DB.prepare(
    'UPDATE properties SET fractional_units_sold = COALESCE(fractional_units_sold, 0) + ? WHERE id = ?',
  )
    .bind(units, p.id)
    .run()
  return c.json({ ok: true, units, cost: units * p.fractional_unit_price })
})

/* ---------- new listing ---------- */
api.post('/properties', async (c) => {
  const auth = await requireUser(c)
  if ('error' in auth) return auth.error
  const b = await c.req
    .json<{
      title: string
      titleMm?: string
      purpose?: string
      kind?: string
      price: number
      township: string
      address?: string
      beds?: number
      baths?: number
      areaSqft?: number
      landAcres?: number
      description?: string
      parcelNo?: string
      images?: string[]
      /* wizard metadata */
      category?: string
      currency?: string
      negotiable?: number
      street?: string
      building?: string
      visibility?: string
      condition?: string
      listingAs?: string
      frontWidthFt?: number
      lengthFt?: number
      landShape?: string
      roadAccess?: number
      roadWidthFt?: number
      landClass?: string
      landRights?: string
      permittedUse?: string
      yearBuilt?: number
      videoUrl?: string
      tourUrl?: string
      floorPlan?: string
      features?: string[]
      documents?: string[]
      contactName?: string
      contactPhone?: string
      completeness?: number
    }>()
    .catch(() => null as any)
  if (!b?.title || !b.price || !b.township) {
    return c.json({ error: 'Title, price and township are required.' }, 400)
  }

  /* The wizard enforces a completeness threshold before it will submit.
     Re-check server-side so a forged request can't bypass it. */
  const pct = Number(b.completeness ?? 0)
  if (pct < 60) {
    return c.json({ error: `Listing is only ${pct}% complete — reach 60% to publish.` }, 400)
  }

  const id = uuid()
  const slug = `${b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'listing'}-${id.slice(0, 5)}`
  const images = (b.images ?? []).slice(0, 12)
  const hero = images[0] ?? '/static/img/house-suburban.webp'
  const centroid: Record<string, [number, number]> = {
    Chanayethazan: [21.9762, 96.0864],
    Mahaaungmyay: [21.9634, 96.0981],
    Pyigyidagun: [21.9418, 96.1213],
    Aungmyaythazan: [21.9701, 96.0712],
    Chanmyathazi: [21.9332, 96.1046],
    Amarapura: [21.8894, 96.0508],
    'Pyin Oo Lwin': [22.0354, 96.4567],
    Sagaing: [21.8785, 95.9794],
  }
  const [lat, lng] = centroid[b.township] ?? [21.9634, 96.0981]
  const user = await c.env.DB.prepare('SELECT name FROM users WHERE id = ?').bind(auth.userId).first<any>()

  await c.env.DB.prepare(
    `INSERT INTO properties (
      id, slug, title, title_mm, headline, description, purpose, kind, price,
      price_unit, address, city, township, state, lat, lng, beds, baths, area_sqft, land_acres,
      parking, hero, images, amenities, tags, poster_name, poster_role, verify_status, parcel_no, posted_at,
      category, listing_as, condition, visibility, street, building, currency, negotiable,
      front_width_ft, length_ft, land_shape, road_access, road_width_ft,
      land_class, land_rights, permitted_use, year_built,
      video_url, tour_url, floor_plan, features, documents,
      contact_name, contact_phone, completeness, listed_at
     ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, 'Mandalay', ?, 'Myanmar', ?, ?, ?, ?, ?, ?,
      0, ?, ?, '[]', '[]', ?, ?, 'pending', ?, datetime('now'),
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, datetime('now')
     )`,
  )
    .bind(
      id,
      slug,
      b.title,
      b.titleMm || null,
      b.title,
      b.description ?? '',
      b.purpose === 'rent' ? 'rent' : 'buy',
      b.kind ?? 'house',
      b.price,
      b.purpose === 'rent' ? 'month' : 'total',
      b.address || (b.street ? `${b.street}, ${b.township}` : `${b.township}, Mandalay`),
      b.township,
      lat,
      lng,
      b.beds ?? 0,
      b.baths ?? 0,
      b.areaSqft ?? 0,
      b.landAcres ?? null,
      hero,
      JSON.stringify(images.length ? images : [hero]),
      user?.name ?? 'You',
      b.listingAs ?? 'owner',
      b.parcelNo || null,
      b.category || null,
      b.listingAs ?? 'owner',
      b.condition || null,
      b.visibility ?? 'exact',
      b.street || null,
      b.building || null,
      b.currency ?? 'MMK',
      b.negotiable === 0 ? 0 : 1,
      b.frontWidthFt ?? null,
      b.lengthFt ?? null,
      b.landShape || null,
      b.roadAccess === 0 ? 0 : 1,
      b.roadWidthFt ?? null,
      b.landClass || null,
      b.landRights || null,
      b.permittedUse || null,
      b.yearBuilt || null,
      b.videoUrl || null,
      b.tourUrl || null,
      b.floorPlan || null,
      JSON.stringify(b.features ?? []),
      JSON.stringify(b.documents ?? []),
      b.contactName || user?.name || null,
      b.contactPhone || null,
      pct,
    )
    .run()

  const created = await propertyBySlug(c.env.DB, slug, auth.userId)
  return c.json({ property: created })
})

/* ---------- compare ---------- */
api.post('/compare', async (c) => {
  const { slugs } = await c.req.json<{ slugs?: string[] }>().catch(() => ({ slugs: [] }))
  if (!slugs?.length) return c.json({ error: 'Select two parcels to compare.' }, 400)
  const userId = (await getUserId(c)) ?? 'anon'
  const all = await listProperties(c.env.DB, { userId, limit: 100 })
  const picked = slugs.map((s) => all.find((p) => p.slug === s)).filter(Boolean) as Property[]
  return c.json({
    items: picked.map((p) => ({
      ...p,
      valuation: valuate(p, all),
      pricePerSqft: p.area_sqft ? Math.round(p.price / p.area_sqft) : null,
      pricePerAcre: p.land_acres ? Math.round(p.price / p.land_acres) : null,
    })),
  })
})

export default api
