/* ==========================================================
   EstateIQ — reusable UI pieces
   ========================================================== */
import { icon, esc, priceLabel, state, compact, money } from './core.js'

/* ---------------- top bar ---------------- */
export const topBar = ({ title = '', back = false, left = '', right = '', subtitle = '' } = {}) => `
  <header class="topbar">
    ${back ? `<button class="icon-btn" data-back aria-label="Go back">${icon.chevronLeft()}</button>` : left}
    <div class="grow" style="text-align:${back || left ? 'center' : 'left'}">
      ${title ? `<div class="title">${esc(title)}</div>` : ''}
      ${subtitle ? `<div class="tiny" style="text-align:center">${esc(subtitle)}</div>` : ''}
    </div>
    <div class="topbar-actions">${right}</div>
  </header>
`

/* ---------------- section header ---------------- */
export const section = (title, action = '') => `
  <div class="sect">
    <h2>${esc(title)}</h2>
    ${action}
  </div>
`

export const seeAll = (label = 'See all') =>
  `<button class="more" data-nav="explore">${esc(label)} ${icon.chevronRight()}</button>`

/* ---------------- spec meta ---------------- */
export const specRow = (p, { compactMode = false } = {}) => `
  <div class="specs">
    <span class="spec">${icon.bed()}${p.beds} Bed${p.beds === 1 ? '' : 's'}</span>
    <span class="spec">${icon.bath()}${p.baths} Bath</span>
    <span class="spec">${icon.area()}${p.area_sqft.toLocaleString()} sqft</span>
  </div>
`

export const purposePill = (p) =>
  p.purpose === 'rent'
    ? `<span class="pill">For rent</span>`
    : `<span class="pill">For sale</span>`

/* ---------------- property card ---------------- */
export const propertyCard = (p, { wide = false, showSave = true, extra = '' } = {}) => {
  const saved = state.saved.includes(p.id)
  return `
  <article class="prop-card${wide ? ' rail-card' : ''}" data-slug="${esc(p.slug)}" role="button" tabindex="0">
    <div class="thumb">
      <img src="${esc(p.hero)}" alt="${esc(p.title)}" loading="lazy" />
      <span class="pill${p.purpose === 'rent' ? '' : ' dark'}" style="position:absolute;top:10px;left:10px">${
        p.purpose === 'rent' ? 'For rent' : 'For sale'
      }</span>
      ${
        showSave
          ? `<button class="icon-btn sm fav" data-save="${esc(p.id)}" aria-label="Save property" aria-pressed="${saved}">
               <span style="color:${saved ? '#ef4444' : 'rgba(13,15,18,.65)'}">${saved ? icon.heartFill() : icon.heart()}</span>
             </button>`
          : ''
      }
      ${p.tags?.[0] ? `<span class="pill" style="position:absolute;bottom:10px;left:10px">${esc(p.tags[0])}</span>` : ''}
    </div>
    <div class="body">
      <div class="between gap-8" style="align-items:flex-start">
        <div class="grow">
          <h3 class="h3 truncate">${esc(p.title)}</h3>
          <div class="tiny row gap-4" style="margin-top:3px">${icon.pin('style="width:12px;height:12px"')}${esc(p.city)}</div>
        </div>
        <div style="text-align:right;flex:none">
          <div class="price" style="font-size:16px">${priceLabel(p)}</div>
          <div class="row gap-4" style="justify-content:flex-end;margin-top:2px">
            <span style="color:#f5a623;display:inline-flex">${icon.star('style="width:11px;height:11px"')}</span>
            <span class="tiny" style="font-weight:650">${p.rating}</span>
          </div>
        </div>
      </div>
      <div class="hr-soft" style="margin:10px 0"></div>
      ${specRow(p)}
      ${extra}
    </div>
  </article>`
}

/* ---------------- mini card (home recommendation) ---------------- */
export const miniCard = (p) => `
  <button class="mini-card" data-slug="${esc(p.slug)}">
    <img src="${esc(p.hero)}" alt="${esc(p.title)}" loading="lazy" />
    <div class="grow">
      <div class="tiny" style="font-weight:600">${p.beds}-Bed ${p.kind === 'apartment' ? 'Apartment' : esc(p.kind)}</div>
      <div class="price" style="font-size:15px;margin:1px 0 3px">${priceLabel(p)}</div>
      <div class="row gap-4" style="color:var(--ink-40);font-size:11px">${icon.pin('style="width:11px;height:11px"')}${esc(p.city)}</div>
    </div>
  </button>`

/* ---------------- rating ---------------- */
export const stars = (value) => `<span class="row gap-4" style="color:#f5a623">${icon.star('style="width:12px;height:12px"')}<span style="color:var(--ink);font-weight:700;font-size:12px">${value}</span></span>`

/* ---------------- avatar ---------------- */
export const avatar = (src, cls = 'avatar-44') =>
  `<img class="avatar ${cls}" src="${esc(src || '/static/img/agent-3.webp')}" alt="Profile photo" />`

/* ---------------- empty state ---------------- */
export const emptyState = (title, body, action = '') => `
  <div class="stack" style="align-items:center;text-align:center;padding:44px 18px 32px;gap:10px">
    <div style="width:66px;height:66px;border-radius:50%;background:rgba(255,255,255,.8);display:grid;place-items:center;box-shadow:var(--sh-card);color:var(--ink-40)">
      ${icon.home('style="width:28px;height:28px"')}
    </div>
    <h3 class="h3">${esc(title)}</h3>
    <p class="tiny" style="max-width:250px;line-height:1.5">${esc(body)}</p>
    ${action}
  </div>`

/* ---------------- skeleton ---------------- */
export const loadingList = (n = 3) => `
  <div class="stack gap-12" style="padding:0 20px">
    ${Array.from({ length: n })
      .map(
        () => `<div class="card" style="padding:14px">
        <div class="skeleton" style="width:100%;height:150px;margin-bottom:12px"></div>
        <div class="skeleton" style="width:60%;height:14px;margin-bottom:8px"></div>
        <div class="skeleton" style="width:38%;height:12px"></div>
      </div>`,
      )
      .join('')}
  </div>`

/* ---------------- bottom navigation ---------------- */
const TABS = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'explore', label: 'Search', icon: 'search' },
  { key: 'ai', label: 'Ask AI', icon: 'sparkles', ai: true },
  { key: 'saved', label: 'Saved', icon: 'heart' },
  { key: 'profile', label: 'Profile', icon: 'user' },
]

export const tabBar = (active = 'home') => `
  <nav class="tabbar" aria-label="Main navigation">
    <div class="tabbar-inner">
      ${TABS.map((t) => {
        if (t.ai)
          return `<button class="tab ai" data-nav="ai" aria-label="Ask AI">
            <span class="ai-orb">${icon.sparkles()}</span>
          </button>`
        const on = t.key === active
        return `<button class="tab${on ? ' on' : ''}" data-nav="${t.key}" ${on ? 'aria-current="page"' : ''}>
          ${icon[t.icon]()}
          <span>${t.label}</span>
          ${t.key === 'saved' && state.saved.length ? '<span class="dot"></span>' : ''}
        </button>`
      }).join('')}
    </div>
  </nav>`

/* ---------------- AI orb ---------------- */
export const orb = (size = 132) => `
  <div class="ai-orb-hero" style="width:${size}px;height:${size}px"></div>`

/* ---------------- map ----------------
   Deterministic stylised map drawn from lat/lng — no tiles or keys. */
const hash = (n) => {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

export const mapSvg = (pins = [], opts = {}) => {
  const { w = 400, h = 300, dark = false, active = null, showLabels = true } = opts
  const lat0 = pins.length ? pins.reduce((s, p) => s + p.lat, 0) / pins.length : 40.71
  const lng0 = pins.length ? pins.reduce((s, p) => s + p.lng, 0) / pins.length : -74
  const spanLat = Math.max(0.02, Math.max(...pins.map((p) => Math.abs(p.lat - lat0)), 0.01) * 2.6)
  const spanLng = Math.max(0.03, Math.max(...pins.map((p) => Math.abs(p.lng - lng0)), 0.01) * 2.6)
  const project = (lat, lng) => ({
    x: w / 2 + ((lng - lng0) / spanLng) * w,
    y: h / 2 - ((lat - lat0) / spanLat) * h,
  })

  const water = dark ? '#16202e' : '#d8e4f2'
  const land = dark ? '#0f1319' : '#eeece7'
  const block = dark ? '#161b23' : '#e5e2dc'
  const road = dark ? '#232a35' : '#fbfaf7'
  const roadEdge = dark ? '#2c3543' : '#e7e4de'
  const ink = dark ? 'rgba(255,255,255,.75)' : 'rgba(13,15,18,.4)'

  // streets
  let streets = ''
  for (let i = 1; i < 9; i++) {
    const y = (h / 9) * i + (hash(lat0 + i) - 0.5) * 6
    streets += `<line x1="0" y1="${y.toFixed(1)}" x2="${w}" y2="${y.toFixed(1)}" stroke="${road}" stroke-width="${i % 3 === 0 ? 7 : 3.4}"/>`
  }
  for (let i = 1; i < 7; i++) {
    const x = (w / 7) * i + (hash(lng0 + i) - 0.5) * 8
    streets += `<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${h}" stroke="${road}" stroke-width="${i % 3 === 0 ? 7 : 3.4}"/>`
  }

  // blocks
  let blocks = ''
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 5; j++) {
      const x = (w / 7) * i + 6 + hash(i * 9 + j) * 4
      const y = (h / 5) * j + 6 + hash(i + j * 7) * 4
      const bw = w / 7 - 14
      const bh = h / 5 - 14
      if (hash(i * 31 + j * 17) > 0.22)
        blocks += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${block}" opacity="${dark ? 0.85 : 0.9}"/>`
    }
  }

  const markers = pins
    .map((p) => {
      const { x, y } = project(p.lat, p.lng)
      const isActive = active === p.id
      const isRent = p.purpose === 'rent'
      const fill = isActive ? '#2563eb' : isRent ? '#fff' : dark ? '#101319' : '#0d0f12'
      const text = isActive || isRent ? (isActive ? '#fff' : '#0d0f12') : '#fff'
      const stroke = isActive ? '#2563eb' : dark ? 'rgba(255,255,255,.5)' : 'rgba(13,15,18,.12)'
      return `<g class="map-pin" data-pin="${esc(p.slug)}" style="cursor:pointer">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isActive ? 7 : 5.4}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isActive ? 2.6 : 2}" fill="${text}" opacity="${isRent && !isActive ? 0.8 : 1}"/>
      </g>`
    })
    .join('')

  return `<svg class="map-canvas" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block">
    <rect width="${w}" height="${h}" fill="${land}"/>
    <path d="M-10 ${h * 0.72} C ${w * 0.22} ${h * 0.58}, ${w * 0.32} ${h * 0.92}, ${w * 0.55} ${h * 0.8} S ${w * 0.85} ${h * 0.5}, ${w + 10} ${h * 0.62} L ${w + 10} ${h + 10} L -10 ${h + 10} Z" fill="${water}"/>
    <g opacity="${dark ? 0.5 : 0.55}">${streets}</g>
    <g opacity="${dark ? 0.35 : 0.45}" stroke="${dark ? '#1b222c' : '#dfdcd5'}" stroke-width="1" fill="none">${blocks
      .match(/<rect[^>]*>/g)
      ?.map((r) => r.replace(/fill="[^"]*"/, 'fill="none"'))
      .join('')}</g>
    ${blocks}
    ${markers}
  </svg>`
}

/* ---------------- bar chart (price distribution) ---------------- */
export const histogram = (values, lo, hi, { dark = false, height = 74 } = {}) => {
  const bins = 22
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const range = Math.max(hi - lo, 1)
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
        const hgt = 12 + (c / peak) * (height - 12)
        return `<div style="flex:1;height:${hgt.toFixed(1)}px;border-radius:2px 2px 0 0;background:${
          inRange ? (dark ? '#6366f1' : '#7c5cff') : dark ? 'rgba(255,255,255,.13)' : 'rgba(13,15,18,.13)'
        }"></div>`
      })
      .join('')}
  </div>`
}

/* ---------------- line chart (value history) ---------------- */
export const lineChart = (points, { w = 320, h = 132, dark = false } = {}) => {
  if (!points.length) return ''
  const vals = points.map((p) => p.value)
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const pad = (max - min) * 0.18 || max * 0.08
  const lo = min - pad
  const hi = max + pad
  const x = (i) => (i / Math.max(points.length - 1, 1)) * w
  const y = (v) => h - ((v - lo) / (hi - lo)) * h
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = `${line} L${w},${h} L0,${h} Z`
  const stroke = dark ? '#a78bfa' : '#7c5cff'
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block" preserveAspectRatio="none">
    <defs><linearGradient id="vg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${stroke}" stop-opacity=".34"/>
      <stop offset="100%" stop-color="${stroke}" stop-opacity="0"/>
    </linearGradient></defs>
    <path d="${area}" fill="url(#vg)"/>
    <path d="${line}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    ${points
      .map((p, i) =>
        i === points.length - 2
          ? `<circle cx="${x(i)}" cy="${y(p.value)}" r="4.2" fill="${dark ? '#0d0f12' : '#fff'}" stroke="${stroke}" stroke-width="2.4"/>`
          : '',
      )
      .join('')}
  </svg>`
}

/* ---------------- stat tile ---------------- */
export const statTile = (k, v, extra = '') => `
  <div class="spec-tile">
    <div class="k">${esc(k)}</div>
    <div class="v">${v}</div>
  </div>`

/* ---------------- toggle ---------------- */
export const toggle = (on, attrs = '') => `
  <button class="switch${on ? ' on' : ''}" ${attrs} role="switch" aria-checked="${on}">
    <span class="knob"></span>
  </button>`
