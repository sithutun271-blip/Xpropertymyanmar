export type Property = {
  id: string
  slug: string
  title: string
  title_mm: string | null
  headline: string | null
  description: string | null
  purpose: 'buy' | 'rent'
  kind: string
  price: number
  price_unit: string
  prev_price: number | null
  address: string
  city: string
  township: string | null
  state: string | null
  lat: number
  lng: number
  beds: number
  baths: number
  area_sqft: number
  land_acres: number | null
  parking: number
  year_built: number | null
  rating: number
  reviews_count: number
  hero: string
  images: string[]
  amenities: string[]
  tags: string[]
  agent_id: string | null
  poster_name: string | null
  poster_role: string | null
  verify_status: string
  claimed_parcel: number
  parcel_no: string | null
  fractional_unit_price: number | null
  fractional_units_total: number | null
  fractional_units_sold: number | null
  roi_percent: number | null
  tour_video_url: string | null
  featured: number
  est_value: number | null
  posted_at: string

  /* listing-wizard metadata (migration 0003) */
  category: string | null
  listing_as: string | null
  condition: string | null
  visibility: string | null
  street: string | null
  building: string | null
  currency: string | null
  negotiable: number | null
  front_width_ft: number | null
  length_ft: number | null
  land_shape: string | null
  road_access: number | null
  road_width_ft: number | null
  land_class: string | null
  land_rights: string | null
  permitted_use: string | null
  video_url: string | null
  tour_url: string | null
  floor_plan: string | null
  features: string[]
  documents: string[]
  contact_name: string | null
  contact_phone: string | null
  completeness: number | null
  listed_at: string | null

  /* futuristic & legally valid dossier (migration 0004) */
  smart_grid: string | null
  telemetry: string | null
  structure_profile: string | null
  ledger_hash: string | null
  legal_classification: string | null
  legal_rights_scope: string | null

  saved?: boolean
  liked?: boolean
}

export type PropertyQuestion = {
  id: string
  property_id: string
  user_id: string | null
  author: string
  body: string
  created_at: string
}

export const num = (v: unknown, d = 0) => {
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
  const { images, amenities, tags, features, documents, ...rest } = row
  return {
    ...rest,
    images: parseList(images),
    amenities: parseList(amenities),
    tags: parseList(tags),
    features: parseList(features),
    documents: parseList(documents),
    claimed_parcel: Number(row.claimed_parcel ?? 0) === 1,
    featured: Number(row.featured ?? 0),
    saved: Number(row.saved ?? 0) === 1,
    liked: Number(row.liked ?? 0) === 1,
  } as Property
}

export const hashPassword = async (password: string, salt: string) => {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/* Myanmar kyat formatting — used server-side in AI answers */
export const mmk = (n: number) => {
  if (!Number.isFinite(n)) return 'MMK 0'
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2).replace(/\.00$/, '')} B`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 2).replace(/\.00$/, '')} M`
  if (n >= 1_000) return `${Math.round(n / 1_000)} K`
  return `${n}`
}
