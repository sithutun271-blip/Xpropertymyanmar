/* ==========================================================
   XpropertyHub — reusable UI pieces
   ========================================================== */
import { icon, esc, priceLabel, state, compact, money } from './core.js'

/* ---------------- top bar ---------------- */
export const topBar = ({ title = '', back = false, left = '', right = '', subtitle = '' } = {}) => `
  <header class="topbar">
    ${back ? `<button class="icon-btn" data-back aria-label="Go back">${icon.chevronLeft()}</button>` : left}
    <div class="grow" style="text-align:${back || left ? 'center' : 'left'}">
      ${title ? `<div class="title">${esc(title)}</div>` : ''}
      ${subtitle ? `<div class="tiny" style="text-align:${back || left ? 'center' : 'left'}">${esc(subtitle)}</div>` : ''}
    </div>
    <div class="topbar-actions">${right}</div>
  </header>
`

/* ---------------- section header ---------------- */
export const section = (title, action = '', subtitle = '') => `
  <div class="sect">
    <div class="grow">
      <h2>${esc(title)}</h2>
      ${subtitle ? `<div class="tiny" style="margin-top:2px">${esc(subtitle)}</div>` : ''}
    </div>
    ${action}
  </div>
`

export const seeAll = (label = 'See all', nav = 'explore') =>
  `<button class="more" data-nav="${nav}">${esc(label)} ${icon.chevronRight()}</button>`

/* ---------------- spec meta ---------------- */
export const specRow = (p) => {
  if (p.kind === 'land') {
    return `<div class="specs">
      <span class="spec">${icon.area()}${(p.land_acres ?? 0).toFixed(2)} acres</span>
      <span class="spec">${icon.parcel()}${p.parcel_no ? esc(p.parcel_no) : 'Plot'}</span>
      <span class="spec">${icon.pin()}${esc(p.township ?? p.city)}</span>
    </div>`
  }
  return `<div class="specs">
    <span class="spec">${icon.bed()}${p.beds} Bed${p.beds === 1 ? '' : 's'}</span>
    <span class="spec">${icon.bath()}${p.baths} Bath</span>
    <span class="spec">${icon.area()}${p.area_sqft.toLocaleString()} sqft</span>
  </div>`
}

export const verifyChip = (status) => {
  if (status === 'verified')
    return `<span class="chip ok">${icon.verified('style="width:11px;height:11px"')}Verified</span>`
  if (status === 'review') return `<span class="chip warn">In review</span>`
  return `<span class="chip">Unverified</span>`
}

/* ---------------- property card ---------------- */
export const propertyCard = (p, { wide = false, extra = '' } = {}) => {
  const saved = state.saved.includes(p.id)
  return `
  <article class="prop-card${wide ? ' rail-card' : ''}" data-slug="${esc(p.slug)}" role="button" tabindex="0">
    <div class="thumb">
      <img src="${esc(p.hero)}" alt="${esc(p.title)}" loading="lazy" />
      <span class="pill${p.purpose === 'rent' ? '' : ' dark'}" style="position:absolute;top:10px;left:10px">${
        p.purpose === 'rent' ? 'For rent' : 'For sale'
      }</span>
      <button class="icon-btn sm fav" data-save="${esc(p.id)}" aria-label="Save parcel" aria-pressed="${saved}">
        <span style="color:${saved ? 'var(--danger)' : 'rgba(11,20,32,.6)'}">${saved ? icon.heartFill() : icon.heart()}</span>
      </button>
      ${
        p.verify_status === 'verified'
          ? `<span class="pill gold" style="position:absolute;bottom:10px;left:10px">${icon.verified('style="width:11px;height:11px"')}Verified</span>`
          : ''
      }
      ${p.roi_percent ? `<span class="pill gold" style="position:absolute;bottom:10px;right:10px">${p.roi_percent}% ROI</span>` : ''}
    </div>
    <div class="body">
      <div class="between gap-8" style="align-items:flex-start">
        <div class="grow" style="min-width:0">
          <h3 class="h3 truncate">${esc(p.title)}</h3>
          <div class="tiny row gap-4" style="margin-top:3px">${icon.pin('style="width:12px;height:12px"')}${esc(p.township ?? p.city)}</div>
        </div>
        <div style="text-align:right;flex:none">
          <div class="price" style="font-size:15px">${priceLabel(p)}</div>
          <div class="row gap-4" style="justify-content:flex-end;margin-top:2px">
            <span style="color:var(--gold);display:inline-flex">${icon.star('style="width:11px;height:11px"')}</span>
            <span class="tiny" style="font-weight:650">${p.rating}</span>
          </div>
        </div>
      </div>
      <div class="hr-soft" style="margin:9px 0"></div>
      ${specRow(p)}
      ${extra}
    </div>
  </article>`
}

/* ---------------- compact row card ---------------- */
export const rowCard = (p) => {
  const saved = state.saved.includes(p.id)
  return `
  <button class="row-card" data-slug="${esc(p.slug)}">
    <img src="${esc(p.hero)}" alt="" loading="lazy" />
    <div class="grow" style="min-width:0">
      <div class="h3 truncate" style="font-size:13px">${esc(p.title)}</div>
      <div class="tiny row gap-4" style="margin:2px 0 4px">${icon.pin('style="width:11px;height:11px"')}${esc(p.township ?? p.city)}</div>
      <div class="row gap-8">
        <span class="price" style="font-size:13.5px">${priceLabel(p)}</span>
        ${p.verify_status === 'verified' ? `<span class="chip ok" style="padding:1px 6px;font-size:9.5px">Verified</span>` : ''}
      </div>
    </div>
    <span class="icon-btn sm" data-save="${esc(p.id)}" style="flex:none">
      <span style="color:${saved ? 'var(--danger)' : 'var(--ink-30)'}">${saved ? icon.heartFill() : icon.heart()}</span>
    </span>
  </button>`
}

export const miniCard = (p) => `
  <button class="mini-card" data-slug="${esc(p.slug)}">
    <img src="${esc(p.hero)}" alt="${esc(p.title)}" loading="lazy" />
    <div class="grow" style="min-width:0">
      <div class="tiny" style="font-weight:600">${p.kind === 'land' ? `${(p.land_acres ?? 0).toFixed(2)} acres` : `${p.beds}-Bed ${esc(p.kind)}`}</div>
      <div class="price" style="font-size:13.5px;margin:1px 0 3px">${priceLabel(p)}</div>
      <div class="row gap-4" style="color:var(--ink-40);font-size:10.5px">${icon.pin('style="width:10px;height:10px"')}${esc(p.township ?? p.city)}</div>
    </div>
  </button>`

/* ---------------- rating ---------------- */
export const stars = (value, size = 12) =>
  `<span class="row gap-4" style="color:var(--gold)">${icon.star(`style="width:${size}px;height:${size}px"`)}<span style="color:var(--ink);font-weight:700;font-size:11.5px">${value}</span></span>`

/* ---------------- avatar ---------------- */
export const avatar = (src, cls = 'avatar-44') =>
  `<img class="avatar ${cls}" src="${esc(src || '/static/img/agent-3.webp')}" alt="Profile photo" />`

/* ---------------- empty state ---------------- */
export const emptyState = (title, body, action = '', glyph = 'parcel') => `
  <div class="stack" style="align-items:center;text-align:center;padding:40px 18px 28px;gap:9px">
    <div class="empty-glyph">${icon[glyph]('style="width:26px;height:26px"')}</div>
    <h3 class="h3">${esc(title)}</h3>
    <p class="tiny" style="max-width:250px;line-height:1.5">${esc(body)}</p>
    ${action}
  </div>`

export const loadingList = (n = 3) => `
  <div class="stack gap-12" style="padding:0 16px">
    ${Array.from({ length: n })
      .map(
        () => `<div class="card" style="padding:12px">
        <div class="skeleton" style="width:100%;height:140px;margin-bottom:10px"></div>
        <div class="skeleton" style="width:60%;height:13px;margin-bottom:7px"></div>
        <div class="skeleton" style="width:38%;height:11px"></div>
      </div>`,
      )
      .join('')}
  </div>`

/* ---------------- bottom navigation (9 destinations) ---------------- */
const TABS = [
  { key: 'explore', label: 'Explore', icon: 'explore' },
  { key: 'feed', label: 'News', icon: 'feed' },
  { key: 'tours', label: 'Tours', icon: 'reel' },
  { key: 'directory', label: 'Pros', icon: 'pros' },
  { key: 'verifications', label: 'Verify', icon: 'shield' },
  { key: 'ai', label: 'Ask AI', icon: 'sparkles', ai: true },
  { key: 'dashboard', label: 'Dash', icon: 'dash' },
  { key: 'queries', label: 'Queries', icon: 'queries' },
  { key: 'newlisting', label: 'New', icon: 'newListing' },
]

const unreadCount = () => state.threads.reduce((s, t) => s + (Number(t.unread) || 0), 0)

export const tabBar = (active = 'explore') => `
  <nav class="tabbar" aria-label="Main navigation">
    <div class="tabbar-inner">
      ${TABS.map((t) => {
        if (t.ai) {
          return `<button class="tab ai${t.key === active ? ' on' : ''}" data-nav="ai" aria-label="Ask AI">
            <span class="ai-orb">${icon.sparkles()}</span>
            <span>Ask AI</span>
          </button>`
        }
        const on = t.key === active
        const unread = t.key === 'queries' ? unreadCount() : 0
        return `<button class="tab${on ? ' on' : ''}${t.key === 'newlisting' ? ' gold' : ''}" data-nav="${t.key}" ${on ? 'aria-current="page"' : ''}>
          ${icon[t.icon]()}
          <span>${t.label}</span>
          ${unread ? `<span class="dot">${unread > 9 ? '9+' : unread}</span>` : ''}
        </button>`
      }).join('')}
    </div>
  </nav>`

/* ---------------- AI orb ---------------- */
export const orb = (size = 132) => `<div class="ai-orb-hero" style="width:${size}px;height:${size}px"></div>`

/* ---------------- map ----------------
   Deterministic stylised satellite map drawn from lat/lng — no tiles,
   no API key, no third-party calls. */
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

export const mapSvg = (pins = [], opts = {}) => {
  const { w = 400, h = 300, dark = true, active = null } = opts
  const lat0 = pins.length ? pins.reduce((s, p) => s + Number(p.lat), 0) / pins.length : 21.97
  const lng0 = pins.length ? pins.reduce((s, p) => s + Number(p.lng), 0) / pins.length : 96.09
  const spanLat = Math.max(0.02, Math.max(...pins.map((p) => Math.abs(Number(p.lat) - lat0)), 0.012) * 2.5)
  const spanLng = Math.max(0.03, Math.max(...pins.map((p) => Math.abs(Number(p.lng) - lng0)), 0.012) * 2.5)
  const project = (lat, lng) => ({
    x: w / 2 + ((Number(lng) - lng0) / spanLng) * w,
    y: h / 2 - ((Number(lat) - lat0) / spanLat) * h,
  })

  const water = dark ? '#12324a' : '#cfe0ee'
  const land = dark ? '#0b1a26' : '#e8ecef'
  const block = dark ? '#132a3a' : '#dbe3e8'
  const road = dark ? '#1d3d52' : '#fbfaf7'

  let streets = ''
  for (let i = 1; i < 9; i++) {
    const y = (h / 9) * i + (hash(lat0 + i) - 0.5) * 6
    streets += `<line x1="0" y1="${y.toFixed(1)}" x2="${w}" y2="${y.toFixed(1)}" stroke="${road}" stroke-width="${i % 3 === 0 ? 6 : 2.8}" opacity=".85"/>`
  }
  for (let i = 1; i < 7; i++) {
    const x = (w / 7) * i + (hash(lng0 + i) - 0.5) * 8
    streets += `<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${h}" stroke="${road}" stroke-width="${i % 3 === 0 ? 6 : 2.8}" opacity=".85"/>`
  }

  let blocks = ''
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 5; j++) {
      const x = (w / 7) * i + 7 + hash(i * 9 + j) * 4
      const y = (h / 5) * j + 7 + hash(i + j * 7) * 4
      const bw = w / 7 - 16
      const bh = h / 5 - 16
      if (hash(i * 31 + j * 17) > 0.18)
        blocks += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${block}" opacity=".92"/>`
    }
  }

  const markers = pins
    .map((p) => {
      const { x, y } = project(p.lat, p.lng)
      const isActive = active === p.id
      const isRent = p.purpose === 'rent'
      const fill = isActive ? '#EEBC4A' : isRent ? '#f3f7fa' : '#EEBC4A'
      const textCol = '#0b1420'
      const r = isActive ? 8 : 5.6
      const label = compact(p.price).replace('MMK ', '')
      return `<g class="map-pin" data-pin="${esc(p.slug)}" style="cursor:pointer">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r + 5}" fill="${fill}" opacity="${isActive ? 0.28 : 0.14}"/>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="${dark ? 'rgba(255,255,255,.42)' : 'rgba(11,20,32,.2)'}" stroke-width="1.4"/>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.9" fill="${textCol}" opacity=".75"/>
        ${
          isActive
            ? `<g><rect x="${(x - 26).toFixed(1)}" y="${(y - 26).toFixed(1)}" width="52" height="15" rx="7.5" fill="#0b1420" opacity=".9"/>
               <text x="${x.toFixed(1)}" y="${(y - 15).toFixed(1)}" text-anchor="middle" font-size="8.4" font-family="Inter,sans-serif" font-weight="700" fill="#EEBC4A">${esc(label)}</text></g>`
            : ''
        }
      </g>`
    })
    .join('')

  return `<svg class="map-canvas" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block">
    <defs>
      <radialGradient id="mg" cx="50%" cy="42%" r="78%">
        <stop offset="0%" stop-color="${dark ? '#16394f' : '#f6f9fb'}"/>
        <stop offset="100%" stop-color="${land}"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#mg)"/>
    <path d="M-10 ${h * 0.78} C ${w * 0.24} ${h * 0.64}, ${w * 0.34} ${h * 0.96}, ${w * 0.58} ${h * 0.84} S ${w * 0.88} ${h * 0.56}, ${w + 10} ${h * 0.68} L ${w + 10} ${h + 10} L -10 ${h + 10} Z" fill="${water}" opacity=".95"/>
    <g opacity=".62">${streets}</g>
    ${blocks}
    ${markers}
  </svg>`
}

/* ---------------- histogram ---------------- */
export const histogram = (values, lo, hi, { dark = false, height = 70 } = {}) => {
  const bins = 22
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const counts = new Array(bins).fill(0)
  values.forEach((v) => {
    const idx = Math.min(bins - 1, Math.max(0, Math.floor(((v - min) / Math.max(max - min, 1)) * bins)))
    counts[idx]++
  })
  const peak = Math.max(...counts, 1)
  return `<div class="histogram" style="display:flex;align-items:flex-end;gap:2px;height:${height}px">
    ${counts
      .map((c, i) => {
        const pct = (i / bins) * 100
        const inRange = pct >= lo && pct <= hi
        const hgt = 10 + (c / peak) * (height - 10)
        return `<div style="flex:1;height:${hgt.toFixed(1)}px;border-radius:2px 2px 0 0;background:${
          inRange ? 'var(--gold)' : dark ? 'rgba(255,255,255,.14)' : 'rgba(11,20,32,.12)'
        }"></div>`
      })
      .join('')}
  </div>`
}

/* ---------------- line chart ---------------- */
export const lineChart = (points, { w = 320, h = 128, dark = false } = {}) => {
  if (!points.length) return ''
  const vals = points.map((p) => Number(p.value))
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const pad = (max - min) * 0.18 || max * 0.08
  const lo = min - pad
  const hi = max + pad
  const x = (i) => (i / Math.max(points.length - 1, 1)) * w
  const y = (v) => h - ((v - lo) / (hi - lo || 1)) * h
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = `${line} L${w},${h} L0,${h} Z`
  const stroke = '#EEBC4A'
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block" preserveAspectRatio="none">
    <defs><linearGradient id="vg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${stroke}" stop-opacity=".32"/>
      <stop offset="100%" stop-color="${stroke}" stop-opacity="0"/>
    </linearGradient></defs>
    <path d="${area}" fill="url(#vg)"/>
    <path d="${line}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${x(points.length - 1)}" cy="${y(points[points.length - 1].value)}" r="3.6" fill="${dark ? '#0b1420' : '#fff'}" stroke="${stroke}" stroke-width="2.2"/>
  </svg>`
}

/* ---------------- stat tile ---------------- */
export const statTile = (k, v, extra = '') => `
  <div class="spec-tile">
    <div class="k">${esc(k)}</div>
    <div class="v">${v}</div>
    ${extra}
  </div>`

export const toggle = (on, attrs = '') => `
  <button class="switch${on ? ' on' : ''}" ${attrs} role="switch" aria-checked="${on}">
    <span class="knob"></span>
  </button>`

/* ---------------- stepper (tour status) ---------------- */
export const stepper = (steps, current) => {
  const idx = steps.findIndex((s) => s.key === current)
  return `<div class="stepper">
    ${steps
      .map((s, i) => {
        const state2 = i < idx ? 'done' : i === idx ? 'now' : 'next'
        return `<div class="step ${state2}">
          <div class="rail"><span class="bullet">${state2 === 'done' ? icon.check('style="width:11px;height:11px"') : i + 1}</span></div>
          <div class="lbl">${esc(s.label)}</div>
          ${s.hint ? `<div class="hint">${esc(s.hint)}</div>` : ''}
        </div>`
      })
      .join('')}
  </div>`
}

/* ---------------- reason radios ---------------- */
export const radioGroup = (name, options, selected = '') => `
  <div class="radio-list" data-radio-group="${esc(name)}">
    ${options
      .map(
        (o) => `<button class="radio-row${o.value === selected ? ' on' : ''}" data-radio="${esc(name)}" data-value="${esc(o.value)}">
          <span class="radio-dot"></span>
          <span class="grow">${esc(o.label)}</span>
        </button>`,
      )
      .join('')}
  </div>`

/* ---------------- segmented ---------------- */
export const segmented = (name, options, active) => `
  <div class="segmented" data-seg="${esc(name)}">
    ${options
      .map(
        (o) => `<button class="seg${o.value === active ? ' on' : ''}" data-seg-item="${esc(name)}" data-value="${esc(o.value)}">${esc(o.label)}</button>`,
      )
      .join('')}
  </div>`

/* ---------------- progress ---------------- */
export const progress = (pct) => `
  <div class="bar"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></div>`
