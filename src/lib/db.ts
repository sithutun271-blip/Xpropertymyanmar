import type { Property } from './types'
import { shapeProperty } from './types'

export type Env = { DB: D1Database }

/* saved + liked are resolved per viewer so cards can render their state */
export const SELECT_PROP = `SELECT p.*,
  EXISTS(SELECT 1 FROM saved s WHERE s.property_id = p.id AND s.user_id = ?) AS saved,
  EXISTS(SELECT 1 FROM liked l WHERE l.property_id = p.id AND l.user_id = ?) AS liked
  FROM properties p`

const SORTS: Record<string, string> = {
  recommended: 'p.featured DESC, p.rating DESC, p.price ASC',
  newest: 'p.posted_at DESC',
  price_asc: 'p.price ASC',
  price_desc: 'p.price DESC',
  area: 'p.area_sqft DESC',
  rating: 'p.rating DESC',
  yield: 'p.roi_percent DESC',
}

export const listProperties = async (
  db: D1Database,
  opts: {
    userId?: string
    where?: string[]
    binds?: unknown[]
    sort?: string
    limit?: number
  } = {},
): Promise<Property[]> => {
  const where = opts.where?.length ? ` WHERE ${opts.where.join(' AND ')}` : ''
  const order = SORTS[opts.sort ?? 'recommended'] ?? SORTS.recommended
  const sql = `${SELECT_PROP}${where} ORDER BY ${order} LIMIT ?`
  const uid = opts.userId ?? 'anon'
  const { results } = await db
    .prepare(sql)
    .bind(uid, uid, ...(opts.binds ?? []), opts.limit ?? 60)
    .all<any>()
  return (results ?? []).map(shapeProperty) as Property[]
}

export const propertyBySlug = async (db: D1Database, slug: string, userId = 'anon') => {
  const row = await db
    .prepare(`${SELECT_PROP} WHERE p.slug = ? LIMIT 1`)
    .bind(userId, userId, slug)
    .first<any>()
  return shapeProperty(row)
}

export const getHistory = async (db: D1Database, propertyId: string) => {
  const [values, prices] = await Promise.all([
    db
      .prepare('SELECT period, value FROM value_history WHERE property_id = ? ORDER BY id ASC')
      .bind(propertyId)
      .all<any>(),
    db
      .prepare('SELECT event_date AS date, event, price FROM price_history WHERE property_id = ? ORDER BY id ASC')
      .bind(propertyId)
      .all<any>(),
  ])
  return { values: values.results ?? [], prices: prices.results ?? [] }
}

export const getAgent = async (db: D1Database, id: string) => {
  const agent = await db.prepare('SELECT * FROM agents WHERE id = ?').bind(id).first<any>()
  if (!agent) return null
  const [listings, reviews] = await Promise.all([
    db
      .prepare(
        `SELECT id, slug, title, hero, township, city, price, price_unit, purpose, beds, baths, area_sqft, rating
         FROM properties WHERE agent_id = ? ORDER BY price DESC LIMIT 8`,
      )
      .bind(id)
      .all<any>(),
    db
      .prepare('SELECT author, avatar, rating, body, created_at FROM agent_reviews WHERE agent_id = ? ORDER BY created_at DESC')
      .bind(id)
      .all<any>(),
  ])
  return { ...agent, listings: listings.results ?? [], reviews: reviews.results ?? [] }
}

export const getParcel = async (db: D1Database, idOrNo: string) => {
  const parcel = await db
    .prepare('SELECT * FROM parcel_records WHERE id = ? OR parcel_no = ? LIMIT 1')
    .bind(idOrNo, idOrNo)
    .first<any>()
  if (!parcel) return null
  const transfers = await db
    .prepare('SELECT event_date, from_holder, to_holder, note, amount FROM parcel_transfers WHERE parcel_id = ? ORDER BY event_date ASC')
    .bind(parcel.id)
    .all<any>()
  return { ...parcel, transfers: transfers.results ?? [] }
}

export const getFeed = async (db: D1Database, filter = 'for you') => {
  const where =
    filter === 'market'
      ? " WHERE type IN ('market','tip')"
      : filter === 'township'
        ? ' WHERE township IS NOT NULL'
        : ''
  const { results } = await db
    .prepare(`SELECT * FROM feed_posts${where} ORDER BY posted_at DESC`)
    .all<any>()
  return results ?? []
}

export const getReels = async (db: D1Database) => {
  const { results } = await db.prepare('SELECT * FROM tour_reels ORDER BY position ASC').all<any>()
  return results ?? []
}

export const getProfessionals = async (db: D1Database) => {
  const { results } = await db
    .prepare('SELECT * FROM professionals ORDER BY verified DESC, rating DESC')
    .all<any>()
  return results ?? []
}

export const getThreads = async (db: D1Database) => {
  const { results } = await db
    .prepare(
      `SELECT t.*, p.title AS property_title, p.hero AS property_hero
       FROM threads t LEFT JOIN properties p ON p.id = t.property_id
       ORDER BY t.updated_at DESC`,
    )
    .all<any>()
  return results ?? []
}

export const getChatMessages = async (db: D1Database, threadId: string) => {
  const { results } = await db
    .prepare('SELECT * FROM chat_messages WHERE thread_id = ? ORDER BY id ASC')
    .bind(threadId)
    .all<any>()
  return results ?? []
}

/* ---------- property Q&A (dossier) ---------- */
export const getQuestions = async (db: D1Database, propertyId: string) => {
  const { results } = await db
    .prepare(
      `SELECT id, property_id, user_id, author, body, created_at
       FROM property_questions WHERE property_id = ? ORDER BY created_at ASC`,
    )
    .bind(propertyId)
    .all<any>()
  return results ?? []
}

export const addQuestion = async (
  db: D1Database,
  opts: { id: string; propertyId: string; userId: string | null; author: string; body: string },
) => {
  await db
    .prepare(
      `INSERT INTO property_questions (id, property_id, user_id, author, body)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .bind(opts.id, opts.propertyId, opts.userId, opts.author, opts.body)
    .run()
  return db.prepare('SELECT * FROM property_questions WHERE id = ?').bind(opts.id).first<any>()
}

/* ---------- digital land registry ---------- */
export const getRegistryEvents = async (db: D1Database, parcelNo?: string) => {
  const sql = parcelNo
    ? `SELECT * FROM registry_events WHERE parcel_no = ? ORDER BY created_at DESC LIMIT 40`
    : `SELECT * FROM registry_events ORDER BY created_at DESC LIMIT 40`
  const stmt = parcelNo ? db.prepare(sql).bind(parcelNo) : db.prepare(sql)
  const { results } = await stmt.all<any>()
  return results ?? []
}

export const addRegistryEvent = async (
  db: D1Database,
  opts: { id: string; parcelNo: string; kind: string; actor?: string | null; detail?: string },
) => {
  await db
    .prepare('INSERT INTO registry_events (id, parcel_no, kind, actor, detail) VALUES (?, ?, ?, ?, ?)')
    .bind(opts.id, opts.parcelNo, opts.kind, opts.actor ?? null, opts.detail ?? '')
    .run()
  return db.prepare('SELECT * FROM registry_events WHERE id = ?').bind(opts.id).first<any>()
}
