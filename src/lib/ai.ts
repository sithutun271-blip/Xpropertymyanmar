import type { Property } from './types'

/* ------------------------------------------------------------------
   XpropertyHub — deterministic edge AI.
   Natural-language search over Myanmar listings, parcel-aware
   valuation and photo-based maintenance triage. No external model,
   no per-request cost, fully deterministic.
   ------------------------------------------------------------------ */

export type Criteria = {
  purpose?: 'buy' | 'rent'
  kinds: string[]
  beds?: number
  baths?: number
  maxPrice?: number
  minPrice?: number
  townships: string[]
  amenities: string[]
  keywords: string[]
  wantsPool: boolean
  wantsLuxury: boolean
  wantsFamily: boolean
  wantsCheap: boolean
  wantsLand: boolean
  wantsFractional: boolean
}

const TOWNSHIPS = [
  'Chanayethazan',
  'Mahaaungmyay',
  'Pyigyidagun',
  'Aungmyaythazan',
  'Chanmyathazi',
  'Amarapura',
  'Pyin Oo Lwin',
  'Sagaing',
]

const TOWNSHIP_ALIASES: Record<string, string[]> = {
  Chanayethazan: ['chanayethazan', 'chan aye thazan', 'palace', 'moat', 'downtown mandalay', '26th'],
  Mahaaungmyay: ['mahaaungmyay', 'maha aung myay', '78th', '79th'],
  Pyigyidagun: ['pyigyidagun', 'pyi gyi dagun', 'myoma'],
  Aungmyaythazan: ['aungmyaythazan', 'aung myay thazan', '35th'],
  Chanmyathazi: ['chanmyathazi', 'chan mya thazi', 'chanmya'],
  Amarapura: ['amarapura', 'u bein', 'myitnge'],
  'Pyin Oo Lwin': ['pyin oo lwin', 'pyinoolwin', 'maymyo', 'colonial quarter', 'hill station'],
  Sagaing: ['sagaing', 'hillside'],
}

const MYANMAR_TOWNSHIP_MM: Record<string, string> = {
  'ချမ်းအေးသာစံ': 'Chanayethazan',
  'မဟာအောင်မြေ': 'Mahaaungmyay',
  'ပြည်ကြီးတံခွန်': 'Pyigyidagun',
  'အောင်မြေသာစံ': 'Aungmyaythazan',
  'ချမ်းမြသာစည်': 'Chanmyathazi',
  'အမရပူရ': 'Amarapura',
  'ပြင်ဦးလွင်': 'Pyin Oo Lwin',
  'စစ်ကိုင်း': 'Sagaing',
}

const KIND_WORDS: Record<string, string[]> = {
  villa: ['villa', 'mansion', 'heritage', 'colonial', 'bungalow'],
  house: ['house', 'home', 'residence', 'townhouse', 'compound'],
  apartment: ['apartment', 'flat', 'condo', 'condominium', 'penthouse', 'unit'],
  land: ['land', 'plot', 'parcel', 'acre', 'farmland', 'lot'],
  commercial: ['commercial', 'shophouse', 'shop', 'office', 'retail', 'industrial'],
}

const AMENITY_WORDS: Record<string, string[]> = {
  pool: ['pool', 'swimming'],
  parking: ['parking', 'garage', 'carport'],
  garden: ['garden', 'yard', 'lawn', 'courtyard', 'compound'],
  view: ['view', 'river view', 'moat view', 'sea view', 'hill view'],
  gym: ['gym', 'fitness'],
  lift: ['lift', 'elevator'],
  backup: ['backup power', 'generator', 'solar'],
}

/* ---------- Myanmar money parsing ----------
   Handles: "500 M", "500 million", "500 သိန်း", "330 သိန်း", "1.2 B",
   "800000", "under 400M", "below 3 lakh" (rare), and MMK prefixes. */
const MYANMAR_UNITS: Record<string, number> = {
  သိန်း: 100_000,
  သိန်း: 100_000,
  ကျပ်: 1,
  သန်း: 1_000_000,
}
void MYANMAR_UNITS

export const parseAmount = (raw: string, unit?: string): number => {
  const n = Number(String(raw).replace(/,/g, ''))
  if (!Number.isFinite(n)) return 0
  const u = (unit ?? '').toLowerCase()
  if (u === 'k' || u === 'thousand') return n * 1_000
  if (u === 'lakh') return n * 100_000
  if (u === 'm' || u === 'million' || u === 'သန်း') return n * 1_000_000
  if (u === 'b' || u === 'billion') return n * 1_000_000_000
  // "သိန်း" means one hundred thousand kyat
  if (u === 'သိန်း') return n * 100_000
  return n
}

export const parseCriteria = (raw: string): Criteria => {
  const lower = raw.toLowerCase()
  const q = ` ${lower.replace(/[^a-z0-9$.သိန်းသန်းကျပ် ]/g, ' ')} `
  const has = (w: string) => q.includes(` ${w} `) || q.includes(`${w} `)

  const c: Criteria = {
    kinds: [],
    townships: [],
    amenities: [],
    keywords: [],
    wantsPool: false,
    wantsLuxury: false,
    wantsFamily: false,
    wantsCheap: false,
    wantsLand: false,
    wantsFractional: false,
  }

  if (/\brent|rental|lease|monthly|per month|အငှား/.test(q)) c.purpose = 'rent'
  if (/\bbuy|purchase|buying|sale|for sale|own|ဝယ်/.test(q)) c.purpose = 'buy'

  for (const [kind, words] of Object.entries(KIND_WORDS)) {
    if (words.some((w) => has(w) || lower.includes(w))) c.kinds.push(kind)
  }

  for (const town of TOWNSHIPS) {
    if (TOWNSHIP_ALIASES[town]?.some((w) => lower.includes(w))) c.townships.push(town)
  }
  for (const [mm, en] of Object.entries(MYANMAR_TOWNSHIP_MM)) {
    if (raw.includes(mm)) c.townships.push(en)
  }

  for (const [amenity, words] of Object.entries(AMENITY_WORDS)) {
    if (words.some((w) => has(w) || lower.includes(w))) {
      c.amenities.push(amenity)
      if (amenity === 'pool') c.wantsPool = true
    }
  }

  const beds = q.match(/(\d+)\s*(?:\+)?\s*(?:bed|beds|bedroom|bedrooms|br)\b/)
  if (beds) c.beds = Number(beds[1])
  if (/\bstudio\b/.test(q)) c.beds = 0

  const baths = q.match(/(\d+(?:\.\d+)?)\s*(?:\+)?\s*(?:bath|baths|bathroom|bathrooms)\b/)
  if (baths) c.baths = Number(baths[1])

  const underRe =
    /(?:under|below|less than|up to|max|budget of|max budget|အောက်)\s*\$?\s*(\d[\d,.]*)\s*(k|m|b|million|thousand|billion|သိန်း|သန်း)?/
  const overRe = /(?:over|above|more than|from|အထက်)\s*\$?\s*(\d[\d,.]*)\s*(k|m|b|million|thousand|billion|သိန်း|သန်း)?/

  const u1 = raw.toLowerCase().match(underRe)
  if (u1) c.maxPrice = parseAmount(u1[1], u1[2])
  const o1 = raw.toLowerCase().match(overRe)
  if (o1) c.minPrice = parseAmount(o1[1], o1[2])

  // Bare "MMK 500 M" / "500 သိန်း" style amounts
  if (!c.maxPrice) {
    const bare = raw.match(/(\d[\d,.]*)\s*(သိန်း|သန်း)/)
    if (bare) c.maxPrice = parseAmount(bare[1], bare[2])
  }
  if (!c.maxPrice && /cheap|budget|affordable|ဈေးချို/.test(lower)) {
    const anyMoney = raw.match(/(\d[\d,.]*)\s*(k|m|b|million|thousand|သိန်း|သန်း)/i)
    if (anyMoney) c.maxPrice = parseAmount(anyMoney[1], anyMoney[2].toLowerCase())
  }

  if (/luxur|premium|high end|exclusive|villa|mansion|heritage/.test(lower)) c.wantsLuxury = true
  if (/family|kids|children|school|spacious/.test(lower)) c.wantsFamily = true
  if (/cheap|affordable|budget|low cost|value|ဈေးချို/.test(lower)) c.wantsCheap = true
  if (/land|plot|parcel|acre|မြေ/.test(lower)) c.wantsLand = true
  if (/fractional|share|part ownership|အစုရှယ်ယာ/.test(lower)) c.wantsFractional = true

  c.keywords = lower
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
  'million', 'kyat', 'mmk', 'billion', 'thousand', 'mandalay', 'township',
])

const median = (xs: number[]) => {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}

export type Scored = { property: Property; score: number; reasons: string[] }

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
    if (c.townships.length && p.township && c.townships.includes(p.township)) {
      score += 30
      reasons.push(`In ${p.township}`)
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
    if (c.wantsFractional && p.fractional_units_total) {
      score += 20
      reasons.push('Fractional available')
    }
    if (c.wantsLuxury) score += (p.price / medianPrice) * 8
    if (c.wantsCheap) score -= (p.price / medianPrice) * 10
    if (c.wantsFamily && p.beds >= 3) {
      score += 10
      reasons.push('Family-sized')
    }
    if (p.verify_status === 'verified') score += 6
    score += p.rating * 2
    score += (p.area_sqft / maxArea) * 8
    if (p.featured) score += 5
    if (p.roi_percent) score += Math.min(10, p.roi_percent)

    if (c.keywords.length) {
      const hay = `${p.title} ${p.title_mm ?? ''} ${p.headline ?? ''} ${p.description ?? ''} ${p.township ?? ''} ${p.address} ${p.amenities.join(' ')}`.toLowerCase()
      const hits = c.keywords.filter((k) => hay.includes(k))
      if (hits.length) {
        score += hits.length * 5
        if (hits.length > 1) reasons.push(`Matches "${hits.slice(0, 2).join('", "')}"`)
      }
    }
    if (!reasons.length) reasons.push(`${p.township ?? p.city} · ${p.beds} bed`)
    return { property: p, score: Math.max(1, Math.round(score)), reasons: reasons.slice(0, 3) }
  })

  return scored.sort((a, b) => b.score - a.score)
}

const fmtMMK = (n: number) => {
  if (n >= 1_000_000_000) return `MMK ${(n / 1_000_000_000).toFixed(2).replace(/\.00$/, '')} B`
  if (n >= 1_000_000) return `MMK ${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1).replace(/\.0$/, '')} M`
  if (n >= 1_000) return `MMK ${Math.round(n / 1_000)} K`
  return `MMK ${n}`
}

export const buildAnswer = (raw: string, c: Criteria, results: Scored[]) => {
  if (!results.length) {
    return `I couldn't find a match for "${raw.trim()}" in the current inventory. Try widening the budget or naming a different township — Chanayethazan, Mahaaungmyay, Pyigyidagun, Aungmyaythazan, Chanmyathazi, Amarapura, Pyin Oo Lwin or Sagaing.`
  }
  const top = results[0]
  const p = top.property
  const bits: string[] = []
  if (c.townships.length) bits.push(`in ${p.township ?? p.city}`)
  if (c.beds !== undefined) bits.push(`with ${c.beds}+ beds`)
  if (c.maxPrice) bits.push(`under ${fmtMMK(c.maxPrice)}`)
  if (c.wantsPool) bits.push('with a pool')

  const lead = bits.length ? `Here's what I found ${bits.join(' ')}.` : 'Here are the closest matches I found.'
  const price = p.price_unit === 'month' ? `${fmtMMK(p.price)}/month` : fmtMMK(p.price)
  const spec = p.kind === 'land'
    ? `${(p.land_acres ?? 0).toFixed(2)} acres`
    : `${p.beds} bed, ${p.baths} bath, ${p.area_sqft.toLocaleString()} sqft`
  return `${lead} ${p.title} in ${p.township ?? p.city} is the strongest fit — ${price}, ${spec}. ${top.reasons.join(' · ')}.`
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
  const peers = all.filter(
    (x) => x.purpose === p.purpose && x.kind === p.kind && x.township === p.township && x.id !== p.id,
  )
  const near = peers.length ? peers : all.filter((x) => x.purpose === p.purpose && x.id !== p.id)

  // Land is priced per acre, everything else per sqft.
  const perUnit = (x: Property) =>
    x.kind === 'land' ? x.price / Math.max(x.land_acres ?? 0.01, 0.01) : x.price / Math.max(x.area_sqft, 1)
  const basis = near.length ? near.reduce((s, x) => s + perUnit(x), 0) / near.length : perUnit(p)

  let estimate =
    p.kind === 'land' ? basis * Math.max(p.land_acres ?? 0.01, 0.01) : basis * p.area_sqft

  const drivers: { label: string; impact: number }[] = []

  const bedAdj = p.kind === 'land' ? 0 : (p.beds - 2) * 0.03
  if (bedAdj) {
    estimate *= 1 + bedAdj
    if (Math.abs(bedAdj) > 0.001) drivers.push({ label: `${p.beds}-bedroom configuration`, impact: bedAdj })
  }
  if (p.amenities.some((a) => /pool/i.test(a))) {
    estimate *= 1.05
    drivers.push({ label: 'Private pool', impact: 0.05 })
  }
  if (p.amenities.some((a) => /garage|parking/i.test(a))) {
    estimate *= 1.015
    drivers.push({ label: 'Covered parking', impact: 0.015 })
  }
  if (p.verify_status === 'verified') {
    estimate *= 1.03
    drivers.push({ label: 'Parcel verified', impact: 0.03 })
  }
  const age = p.year_built ? 2026 - p.year_built : 8
  const heritage = p.year_built && p.year_built < 1960
  const ageAdj = heritage ? 0.06 : Math.max(-0.12, 0.04 - age * 0.008)
  estimate *= 1 + ageAdj
  drivers.push({
    label: p.year_built ? `Built ${p.year_built}${heritage ? ' (heritage)' : ''}` : 'Build age unknown',
    impact: ageAdj,
  })

  const ratingAdj = (p.rating - 4.5) * 0.02
  estimate *= 1 + ratingAdj

  // Round to a step that suits the magnitude — MMK bundles are large.
  const roundTo = (v: number) => {
    if (!Number.isFinite(v) || v <= 0) return p.price
    const step = v >= 1_000_000_000 ? 10_000_000 : v >= 100_000_000 ? 5_000_000 : v >= 10_000_000 ? 1_000_000 : v >= 1_000_000 ? 500_000 : 50_000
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
   Rule-based maintenance classifier over the user's note.
   Deterministic, runs at the edge, no model call. */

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
      [/leak|drip|water coming|spray|seeping|ယိုစိမ့်/, 'Water leakage'],
      [/tap|faucet|sprayer|ဘုံပိုင်/, 'Faulty tap / sprayer'],
      [/clog|block|drain|smell from drain|ပိတ်/, 'Blocked drain'],
      [/toilet|flush|cistern|အိမ်သာ/, 'Toilet fault'],
      [/no hot water|boiler|heater|water heater|ရေပူ/, 'Hot water failure'],
      [/socket|outlet|electr|power|breaker|trip|light|မီး/, 'Electrical fault'],
      [/mould|mold|damp|humidity|condensation|မှို/, 'Damp / mould growth'],
      [/crack|ceiling|wall|plaster|tile|အက်ကွဲ/, 'Structural crack'],
      [/paint|peel|stain|ဆေး/, 'Paint / surface damage'],
      [/air con|aircon|hvac|cooling|ac unit|အဲယားကွန်/, 'Air conditioning fault'],
      [/window|door|lock|hinge|handle|တံခါး/, 'Door / window fault'],
      [/termite|timber|wood rot|ပိုးကောင်/, 'Termite / timber damage'],
    ],
    'General maintenance issue',
  )

  const category = pick<string>(
    [
      [/termite|timber|wood rot|ပိုးကောင်/, 'Pest control'],
      [/leak|tap|faucet|pipe|drain|toilet|water|boiler|plumb|sink|ယိုစိမ့်|ဘုံပိုင်/, 'Plumbing'],
      [/socket|outlet|electr|power|breaker|light|wire|မီး/, 'Electrical'],
      [/air con|aircon|hvac|cooling|heater|ac unit|အဲယားကွန်/, 'HVAC'],
      [/crack|ceiling|wall|roof|floor|tile|structur|အက်ကွဲ/, 'Structural'],
      [/paint|peel|stain|mould|mold|damp|ဆေး|မှို/, 'Cosmetic'],
      [/window|door|lock|furniture|sofa|appliance|တံခါး/, 'Fixtures & fittings'],
    ],
    'General',
  )

  const location = pick<string>(
    [
      [/bath|shower|toilet|ensuite|ရေချိုး/, 'Bathroom'],
      [/kitchen|sink|cook|oven|fridge|မီးဖိုချောင်/, 'Kitchen'],
      [/bedroom|bed room|အိပ်ခန်း/, 'Bedroom'],
      [/living|lounge|sofa|ဧည့်ခန်း/, 'Living room'],
      [/balcon|terrace|patio|garden|yard|outdoor|ဝရန်တာ/, 'Outdoor area'],
      [/garage|parking|car park|ကားပါကင်/, 'Garage'],
      [/hall|corridor|entrance|stairs|လှေကား/, 'Hallway'],
    ],
    'Bathroom',
  )

  const priority = pick<PhotoAnalysis['priority']>(
    [
      [/leak|flood|burst|sparking|smoke|gas|no power|total|termite/, 'urgent'],
      [/broken|crack|mould|mold|not working|fail|seep|rot/, 'high'],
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
    'Pest control': ['Do not disturb the area', 'Book a licensed termite inspection', 'Check adjoining timber'],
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
