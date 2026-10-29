export type Property = {
  id: string
  slug: string
  title: string
  headline: string | null
  description: string | null
  purpose: 'buy' | 'rent'
  kind: string
  price: number
  price_unit: string
  prev_price: number | null
  address: string
  city: string
  state: string | null
  lat: number
  lng: number
  beds: number
  baths: number
  area_sqft: number
  parking: number
  year_built: number | null
  rating: number
  reviews_count: number
  hero: string
  images: string[]
  amenities: string[]
  tags: string[]
  agent_id: string | null
  featured: number
  saved?: boolean
}

export const num = (v: string | undefined, d = 0) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : d
}

export const uuid = () =>
  (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`)

export const parseList = (v: unknown): string[] => {
  if (Array.isArray(v)) return v as string[]
  if (typeof v !== 'string' || !v) return []
  try {
    const parsed = JSON.parse(v)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const shapeProperty = (row: any) => {
  if (!row) return null
  const { images, amenities, tags, ...rest } = row
  return {
    ...rest,
    images: parseList(images),
    amenities: parseList(amenities),
    tags: parseList(tags),
    saved: Number(row.saved ?? 0) === 1,
  } as Property
}

export const hashPassword = async (password: string, salt: string) => {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export const memory = new Map<string, string>()
