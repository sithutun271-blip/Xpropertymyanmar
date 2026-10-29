import type { Property } from './types'
import { shapeProperty } from './types'

export type Env = { DB: D1Database }

export const SELECT_PROP = `SELECT p.*,
  EXISTS(SELECT 1 FROM saved s WHERE s.property_id = p.id AND s.user_id = ?) AS saved
  FROM properties p`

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
  const sortMap: Record<string, string> = {
    recommended: 'p.featured DESC, p.rating DESC, p.price ASC',
    newest: 'p.created_at DESC',
    price_asc: 'p.price ASC',
    price_desc: 'p.price DESC',
    area: 'p.area_sqft DESC',
    rating: 'p.rating DESC',
  }
  const order = sortMap[opts.sort ?? 'recommended'] ?? sortMap.recommended
  const sql = `${SELECT_PROP}${where} ORDER BY ${order} LIMIT ?`
  const { results } = await db
    .prepare(sql)
    .bind(opts.userId ?? 'anon', ...(opts.binds ?? []), opts.limit ?? 50)
    .all<any>()
  return (results ?? []).map(shapeProperty) as Property[]
}

export const propertyBySlug = async (db: D1Database, slug: string, userId = 'anon') => {
  const row = await db
    .prepare(`${SELECT_PROP} WHERE p.slug = ? LIMIT 1`)
    .bind(userId, slug)
    .first<any>()
  return shapeProperty(row)
}

export const getHistory = async (db: D1Database, propertyId: string) => {
  const [values, prices] = await Promise.all([
    db.prepare('SELECT period, value FROM value_history WHERE property_id = ? ORDER BY period ASC').bind(propertyId).all<any>(),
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
    db.prepare('SELECT id, slug, title, hero, city, price, price_unit, purpose FROM properties WHERE agent_id = ? ORDER BY price DESC').bind(id).all<any>(),
    db.prepare('SELECT author, avatar, rating, body, created_at FROM agent_reviews WHERE agent_id = ? ORDER BY created_at DESC').bind(id).all<any>(),
  ])
  return { ...agent, listings: listings.results ?? [], reviews: reviews.results ?? [] }
}

export const ensureUser = async (db: D1Database, userId: string | null) => {
  if (!userId) return null
  return db.prepare('SELECT id, name, email, avatar, is_guest FROM users WHERE id = ?').bind(userId).first<any>()
}
