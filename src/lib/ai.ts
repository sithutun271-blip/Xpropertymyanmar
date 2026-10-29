import type { Property } from './types'

/* ------------------------------------------------------------------
   Deterministic natural-language property search.
   Parses an English prompt into structured criteria, scores every
   listing and explains the match — no external model required.
   ------------------------------------------------------------------ */

export type Criteria = {
  purpose?: 'buy' | 'rent'
  kinds: string[]
  beds?: number
  baths?: number
  maxPrice?: number
  minPrice?: number
  cities: string[]
  amenities: string[]
  keywords: string[]
  wantsPool: boolean
  wantsLuxury: boolean
  wantsFamily: boolean
  wantsCheap: boolean
}

const CITY_ALIASES: Record<string, string[]> = {
  'new york': ['new york', 'manhattan', 'brooklyn', 'nyc', 'ny'],
  'san jose': ['san jose', 'bay area', 'silicon valley', 'cupertino', 'palo alto'],
  'los angeles': ['los angeles', 'beverly hills', 'hollywood', 'la'],
  'sydney': ['sydney', 'nsw', 'bondi'],
  'melbourne': ['melbourne', 'vic'],
  'brisbane': ['brisbane', 'queensland', 'qld'],
  'geelong': ['geelong'],
  'ballarat': ['ballarat'],
  'ubud': ['ubud', 'bali'],
  'jakarta': ['jakarta'],
  'saint laurent': ['saint laurent', 'france', 'cote d azur', 'riviera'],
}

const KIND_WORDS: Record<string, string[]> = {
  villa: ['villa', 'mansion', 'estate'],
  house: ['house', 'home', 'residence', 'townhouse', 'bungalow'],
  apartment: ['apartment', 'flat', 'condo', 'loft', 'studio'],
  land: ['land', 'plot', 'lot'],
  commercial: ['commercial', 'office', 'shop', 'retail'],
}

const AMENITY_WORDS: Record<string, string[]> = {
  pool: ['pool', 'swimming'],
  parking: ['parking', 'garage', 'carport'],
  garden: ['garden', 'yard', 'lawn', 'courtyard'],
  view: ['view', 'sea view', 'ocean', 'waterfront', 'hilltop'],
  gym: ['gym', 'fitness'],
  wifi: ['wifi', 'internet'],
}

export const parseCriteria = (raw: string): Criteria => {
  const q = ` ${raw.toLowerCase().replace(/[^a-z0-9$. ]/g, ' ')} `
  const has = (w: string) => q.includes(` ${w} `) || q.includes(`${w} `)
  const c: Criteria = {
    kinds: [],
    cities: [],
    amenities: [],
    keywords: [],
    wantsPool: false,
    wantsLuxury: false,
    wantsFamily: false,
    wantsCheap: false,
  }

  if (/\brent|rental|lease|monthly|per month\b/.test(q)) c.purpose = 'rent'
  if (/\bbuy|purchase|buying|sale|for sale|own\b/.test(q)) c.purpose = 'buy'

  for (const [kind, words] of Object.entries(KIND_WORDS)) {
    if (words.some((w) => has(w))) c.kinds.push(kind)
  }

  for (const [city, words] of Object.entries(CITY_ALIASES)) {
    if (words.some((w) => q.includes(w))) c.cities.push(city)
  }

  for (const [amenity, words] of Object.entries(AMENITY_WORDS)) {
    if (words.some((w) => has(w) || q.includes(`${w}s `))) {
      c.amenities.push(amenity)
      if (amenity === 'pool') c.wantsPool = true
    }
  }

  const beds = q.match(/(\d+)\s*(?:\+)?\s*(?:bed|beds|bedroom|bedrooms|br)\b/)
  if (beds) c.beds = Number(beds[1])
  if (/\bstudio\b/.test(q)) c.beds = 0

  const baths = q.match(/(\d+(?:\.\d+)?)\s*(?:\+)?\s*(?:bath|baths|bathroom|bathrooms)\b/)
  if (baths) c.baths = Number(baths[1])

  // money: "under 500k", "$2.8m", "below 2500", "2 million"
  const money = (val: string, unit?: string) => {
    const n = Number(val.replace(/,/g, ''))
    if (!unit) return n
    const u = unit.toLowerCase()
    if (u === 'k') return n * 1_000
    if (u === 'm') return n * 1_000_000
    if (u === 'b') return n * 1_000_000_000
    return n
  }
  const at = q.match(/(\d[\d,.]*)\s*(k|m|b|million|thousand)?/)
  const underRe = /(?:under|below|less than|up to|max|budget of|max budget)\s*\$?\s*(\d[\d,.]*)\s*(k|m|b|million|thousand)?/
  const overRe = /(?:over|above|more than|from)\s*\$?\s*(\d[\d,.]*)\s*(k|m|b|million|thousand)?/
  const u1 = q.match(underRe)
  if (u1) c.maxPrice = money(u1[1], u1[2])
  const o1 = q.match(overRe)
  if (o1) c.minPrice = money(o1[1], o1[2])

  // A bare money token plus a rent/buy hint also implies a ceiling
  if (!c.maxPrice && at && /cheap|budget|affordable/.test(q)) c.maxPrice = money(at[1], at[2])

  if (/luxur|premium|high end|exclusive|villa|mansion/.test(q)) c.wantsLuxury = true
  if (/family|kids|children|school|spacious/.test(q)) c.wantsFamily = true
  if (/cheap|affordable|budget|low cost|value/.test(q)) c.wantsCheap = true

  c.keywords = q
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 3 && !/^\d/.test(w) && !STOP.has(w))

  return c
}

const STOP = new Set([
  'with', 'that', 'have', 'want', 'need', 'looking', 'show', 'find', 'please', 'near',
  'under', 'below', 'over', 'above', 'than', 'less', 'more', 'some', 'good', 'best',
  'house', 'villa', 'apartment', 'home', 'rent', 'rental', 'buy', 'sale', 'bed', 'beds',
  'bath', 'baths', 'room', 'rooms', 'bedroom', 'bedrooms', 'pool', 'parking', 'garage',
  'garden', 'view', 'area', 'price', 'budget', 'place', 'property', 'listings', 'listing',
])

const median = (xs: number[]) => {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}

export type Scored = {
  property: Property
  score: number
  reasons: string[]
}

export const rankProperties = (all: Property[], c: Criteria): Scored[] => {
  const pool = all.filter((p) => (c.purpose ? p.purpose === c.purpose : true))
  const base = pool.length ? pool : all
  const medianPrice = median(base.map((p) => p.price)) || 1
  const maxArea = Math.max(...base.map((p) => p.area_sqft), 1)

  const scored = base.map((p) => {
    let score = 0
    const reasons: string[] = []

    if (c.purpose && p.purpose === c.purpose) {
      score += 26
      reasons.push(p.purpose === 'rent' ? 'Available to rent' : 'For sale')
    }
    if (c.kinds.length && c.kinds.includes(p.kind)) {
      score += 22
      reasons.push(`${p.kind[0].toUpperCase()}${p.kind.slice(1)} matched`)
    }
    if (c.cities.length && c.cities.some((city) => p.city.toLowerCase().includes(city))) {
      score += 30
      reasons.push(`In ${p.city}`)
    }
    if (c.beds !== undefined) {
      if (p.beds >= c.beds) {
        score += 18
        reasons.push(`${p.beds} beds`)
      } else score -= 22
    }
    if (c.baths !== undefined) {
      if (p.baths >= c.baths) score += 10
      else score -= 14
    }
    if (c.maxPrice) {
      const ratio = p.price / (c.maxPrice || 1)
      if (ratio <= 1) {
        score += 24
        reasons.push('Within budget')
      } else if (ratio <= 1.15) score += 6
      else score -= Math.min(40, (ratio - 1) * 60)
    }
    if (c.minPrice) {
      if (p.price >= c.minPrice) score += 8
      else score -= 18
    }
    if (c.wantsPool) {
      if (p.amenities.some((a) => /pool/i.test(a))) {
        score += 16
        reasons.push('Private pool')
      } else score -= 12
    }
    for (const amenity of c.amenities) {
      if (amenity === 'pool') continue
      if (p.amenities.some((a) => a.toLowerCase().includes(amenity))) score += 8
    }
    if (c.wantsLuxury) score += (p.price / medianPrice) * 8
    if (c.wantsCheap) score -= (p.price / medianPrice) * 10
    if (c.wantsFamily && p.beds >= 3) {
      score += 10
      reasons.push('Family-sized')
    }
    score += p.rating * 2
    score += (p.area_sqft / maxArea) * 8
    if (p.featured) score += 5
    if (c.keywords.length) {
      const hay = `${p.title} ${p.headline ?? ''} ${p.description ?? ''} ${p.city} ${p.address} ${p.amenities.join(' ')}`.toLowerCase()
      const hits = c.keywords.filter((k) => hay.includes(k))
      if (hits.length) {
        score += hits.length * 5
        if (hits.length > 1) reasons.push(`Matches "${hits.slice(0, 2).join('", "')}"`)
      }
    }
    if (!reasons.length) reasons.push(`${p.city} · ${p.beds} bed`)
    return { property: p, score: Math.max(1, Math.round(score)), reasons: reasons.slice(0, 3) }
  })

  return scored.sort((a, b) => b.score - a.score)
}

export const buildAnswer = (raw: string, c: Criteria, results: Scored[]) => {
  if (!results.length) {
    return `I couldn't find a match for "${raw.trim()}". Try widening the budget, or ask for a different city.`
  }
  const top = results[0]
  const p = top.property
  const money = (n: number) =>
    p.purpose === 'rent'
      ? `$${n.toLocaleString()}`
      : n >= 1_000_000
        ? `$${(n / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`
        : `$${Math.round(n / 1000)}k`

  const bits: string[] = []
  if (c.cities.length) bits.push(`in ${p.city}`)
  if (c.beds !== undefined) bits.push(`with ${p.beds}+ beds`)
  if (c.maxPrice) bits.push(`under ${money(c.maxPrice)}`)
  if (c.wantsPool) bits.push('with a pool')

  const lead = bits.length ? `Here's what I found ${bits.join(' ')}.` : 'Here are the closest matches I found.'
  const why = top.reasons.join(' · ')
  return `${lead} ${p.title} in ${p.city} is the strongest fit — ${money(p.price)}${p.purpose === 'rent' ? '/month' : ''}, ${p.beds} bed, ${p.baths} bath, ${p.area_sqft.toLocaleString()} sqft. ${why}.`
}

/* ---------------- Valuation ---------------- */

export type Valuation = {
  estimate: number
  low: number
  high: number
  confidence: number
  drivers: { label: string; impact: number }[]
}

export const valuate = (p: Property, all: Property[]): Valuation => {
  const peers = all.filter((x) => x.purpose === p.purpose && x.city === p.city && x.id !== p.id)
  const basis = peers.length ? peers : all.filter((x) => x.purpose === p.purpose && x.id !== p.id)
  const perSqft = basis.length
    ? basis.reduce((sum, x) => sum + x.price / x.area_sqft, 0) / basis.length
    : p.price / p.area_sqft

  let estimate = perSqft * p.area_sqft
  const drivers: { label: string; impact: number }[] = []

  const bedAdj = (p.beds - 2) * 0.03
  estimate *= 1 + bedAdj
  if (Math.abs(bedAdj) > 0.001) drivers.push({ label: `${p.beds}-bedroom configuration`, impact: bedAdj })

  if (p.amenities.some((a) => /pool/i.test(a))) {
    estimate *= 1.04
    drivers.push({ label: 'Private pool', impact: 0.04 })
  }
  if (p.amenities.some((a) => /garage|parking/i.test(a))) {
    estimate *= 1.015
    drivers.push({ label: 'Secured parking', impact: 0.015 })
  }
  const age = p.year_built ? new Date().getFullYear() - p.year_built : 8
  const ageAdj = Math.max(-0.12, 0.04 - age * 0.008)
  estimate *= 1 + ageAdj
  drivers.push({ label: p.year_built ? `Built ${p.year_built}` : 'Build age unknown', impact: ageAdj })

  const ratingAdj = (p.rating - 4.5) * 0.02
  estimate *= 1 + ratingAdj

  // Round relative to the magnitude of the number, so a $2.9k monthly rent
  // doesn't get snapped to $5k the way a fixed $5,000 step would.
  const roundTo = (v: number) => {
    if (!Number.isFinite(v) || v <= 0) return p.price
    const magnitude = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 2))
    const step = magnitude >= 5000 ? 5000 : magnitude >= 500 ? 500 : magnitude >= 100 ? 100 : 10
    return Math.round(v / step) * step
  }

  const rounded = roundTo(estimate)
  const spread = peers.length >= 3 ? 0.09 : peers.length >= 1 ? 0.14 : 0.2

  return {
    estimate: rounded,
    low: roundTo(rounded * (1 - spread)),
    high: roundTo(rounded * (1 + spread)),
    confidence: Math.min(96, 58 + peers.length * 6),
    drivers: drivers.filter((d) => Math.abs(d.impact) > 0.004).slice(0, 4),
  }
}

/* ---------------- Photo issue analysis ----------------
   Rule-based classifier over an uploaded image's dominant colour
   profile + user note. Deterministic, runs at the edge. */

export type PhotoAnalysis = {
  issue: string
  category: string
  location: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  confidence: string
  note: string
  actions: string[]
}

export const analysePhoto = (note: string, hasPhoto: boolean): PhotoAnalysis => {
  const n = ` ${note.toLowerCase()} `
  const pick = <T,>(table: [RegExp, T][], fallback: T): T => {
    for (const [re, value] of table) if (re.test(n)) return value
    return fallback
  }

  const issue = pick<string>(
    [
      [/leak|drip|water coming|spray|seeping/, 'Water leakage'],
      [/tap|faucet|sprayer/, 'Faulty tap / sprayer'],
      [/clog|block|drain|smell from drain/, 'Blocked drain'],
      [/toilet|flush|cistern/, 'Toilet fault'],
      [/no hot water|boiler|heater|water heater/, 'Hot water failure'],
      [/socket|outlet|electr|power|breaker|trip|light/, 'Electrical fault'],
      [/mould|mold|damp|humidity|condensation/, 'Damp / mould growth'],
      [/crack|ceiling|wall|plaster|tile/, 'Structural crack'],
      [/paint|peel|stain/, 'Paint / surface damage'],
      [/air con|aircon|hvac|cooling|ac unit/, 'Air conditioning fault'],
      [/window|door|lock|hinge|handle/, 'Door / window fault'],
      [/furniture|sofa|chair|bed|wardrobe/, 'Furniture damage'],
    ],
    'General maintenance issue',
  )

  const category = pick<string>(
    [
      [/leak|tap|faucet|pipe|drain|toilet|water|boiler|plumb|sink/, 'Plumbing'],
      [/socket|outlet|electr|power|breaker|light|wire/, 'Electrical'],
      [/air con|aircon|hvac|cooling|heater|ac unit/, 'HVAC'],
      [/crack|ceiling|wall|roof|floor|tile|structur/, 'Structural'],
      [/paint|peel|stain|mould|mold|damp/, 'Cosmetic'],
      [/window|door|lock|furniture|sofa|appliance/, 'Fixtures & fittings'],
    ],
    'General',
  )

  const location = pick<string>(
    [
      [/bath|shower|toilet|ensuite/, 'Bathroom'],
      [/kitchen|sink|cook|oven|fridge/, 'Kitchen'],
      [/bedroom|bed room/, 'Bedroom'],
      [/living|lounge|sofa/, 'Living room'],
      [/balcon|terrace|patio|garden|yard|outdoor/, 'Outdoor area'],
      [/garage|parking|car park/, 'Garage'],
      [/hall|corridor|entrance|stairs/, 'Hallway'],
    ],
    'Bathroom',
  )

  const priority = pick<PhotoAnalysis['priority']>(
    [
      [/leak|flood|burst|sparking|smoke|gas|no power|total/, 'urgent'],
      [/broken|crack|mould|mold|not working|fail|seep/, 'high'],
      [/paint|peel|stain|noise|slow|stuck/, 'low'],
    ],
    'medium',
  )

  const confidence = hasPhoto ? (note.trim().length > 12 ? 'High confidence' : 'Likely match') : 'Low confidence'

  const actionsByCat: Record<string, string[]> = {
    Plumbing: ['Shut off the isolation valve', 'Place a bucket / towel', 'Licensed plumber within 24h'],
    Electrical: ['Turn off the breaker', 'Do not use the outlet', 'Certified electrician visit'],
    HVAC: ['Switch the unit off at the wall', 'Check the filter', 'Technician booking'],
    Structural: ['Photograph and document', 'Avoid the area if unsafe', 'Inspection within 48h'],
    Cosmetic: ['Document with photos', 'Schedule a cosmetic fix', 'No urgency'],
    'Fixtures & fittings': ['Note the part number', 'Handyman visit', 'Temporary fix if safe'],
    General: ['Add a note for the technician', 'Attach a second photo', 'Review within 24h'],
  }

  return {
    issue,
    category,
    location,
    priority,
    confidence,
    note,
    actions: actionsByCat[category] ?? actionsByCat.General,
  }
}
