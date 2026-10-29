/* ==========================================================
   EstateIQ — core: state, api, icons, helpers, sheet, toast
   ========================================================== */

export const state = {
  user: null,
  properties: [],
  saved: [],
  tours: [],
  reports: [],
  cities: [],
  route: { name: 'home', params: {} },
  filters: { purpose: 'buy', kind: '', city: '', minPrice: 0, maxPrice: 0, beds: 0, baths: 0, parking: 0, amenity: '', sort: 'recommended', q: '' },
  compare: [],
  history: [],
  aiMessages: [],
  seenOnboarding: false,
}

export const api = {
  async call(path, options = {}) {
    const res = await fetch(`/api${path}`, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined,
    })
    let data = null
    try { data = await res.json() } catch { data = {} }
    if (!res.ok) {
      const err = new Error(data?.error || data?.message || `Request failed (${res.status})`)
      err.status = res.status
      err.data = data
      throw err
    }
    return data
  },
  get: (p) => api.call(p),
  post: (p, body) => api.call(p, { method: 'POST', body }),
  patch: (p, body) => api.call(p, { method: 'PATCH', body }),
}

/* ---------------- icons ---------------- */
const svg = (d, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`

export const icon = {
  home: (s) => svg('<path d="M3 10.6 12 3.5l9 7.1"/><path d="M5.5 9.4V20h13V9.4"/><path d="M9.6 20v-5.4h4.8V20"/>', s),
  search: (s) => svg('<circle cx="11" cy="11" r="6.6"/><path d="m16 16 4 4"/>', s),
  heart: (s) => svg('<path d="M12 20s-7.6-4.6-7.6-9.4A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.6 2.8C19.6 15.4 12 20 12 20z"/>', s),
  heartFill: (s) => svg('<path d="M12 20s-7.6-4.6-7.6-9.4A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.6 2.8C19.6 15.4 12 20 12 20z" fill="currentColor" stroke="none"/>', s),
  user: (s) => svg('<circle cx="12" cy="8.4" r="3.7"/><path d="M4.8 20c.7-3.6 3.7-5.6 7.2-5.6s6.5 2 7.2 5.6"/>', s),
  chat: (s) => svg('<path d="M20.5 12c0 4-3.8 7.2-8.5 7.2a10 10 0 0 1-2.6-.34L4.8 20.4l1.1-3.4A6.9 6.9 0 0 1 3.5 12c0-4 3.8-7.2 8.5-7.2s8.5 3.2 8.5 7.2Z"/>', s),
  sparkles: (s) => svg('<path d="M12 3.2l1.6 4.2 4.2 1.6-4.2 1.6L12 14.8l-1.6-4.2L6.2 9l4.2-1.6Z"/><path d="M18.4 15.4l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z"/><path d="M5.4 15.8l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5L3.3 18l1.5-.6Z"/>', s),
  building: (s) => svg('<path d="M4.5 20V7.2L12 3.6v16.4"/><path d="M12 9.4l7.5 3V20"/><path d="M3 20h18"/><path d="M7.6 9.6h1.6M7.6 13h1.6M7.6 16.4h1.6M14.6 13.4h1.6M14.6 16.6h1.6"/>', s),
  bed: (s) => svg('<path d="M3 18v-6.4h13.6a4 4 0 0 1 4 4V18"/><path d="M3 12V7.6"/><path d="M3 18h18"/><path d="M7 12V9.6h5V12"/>', s),
  bath: (s) => svg('<path d="M4 11.6h16v2.2a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z"/><path d="M6.4 11.6V6.8a2 2 0 0 1 3.6-1.2"/><path d="M7.4 17.8V20M16.6 17.8V20"/>', s),
  car: (s) => svg('<path d="M4 16.4v2.2M20 16.4v2.2"/><path d="M3.2 16.4h17.6v-3.1l-1.9-4.2a2 2 0 0 0-1.8-1.2H6.9a2 2 0 0 0-1.8 1.2L3.2 13.3Z"/><path d="M6.4 13.3h11.2"/><circle cx="7.2" cy="16.4" r="1.3"/><circle cx="16.8" cy="16.4" r="1.3"/>', s),
  area: (s) => svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', s),
  pin: (s) => svg('<path d="M12 21s6.4-6 6.4-11a6.4 6.4 0 1 0-12.8 0C5.6 15 12 21 12 21Z"/><circle cx="12" cy="10" r="2.4"/>', s),
  star: (s) => svg('<path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8Z" fill="currentColor" stroke="none"/>', s),
  arrowRight: (s) => svg('<path d="M5 12h13"/><path d="m12.5 5.5 6.5 6.5-6.5 6.5"/>', s),
  arrowUpRight: (s) => svg('<path d="M7 17 17 7"/><path d="M8.6 7H17v8.4"/>', s),
  chevronLeft: (s) => svg('<path d="M14.5 5.5 8 12l6.5 6.5"/>', s),
  chevronRight: (s) => svg('<path d="M9.5 5.5 16 12l-6.5 6.5"/>', s),
  chevronDown: (s) => svg('<path d="M5.5 9.5 12 16l6.5-6.5"/>', s),
  chevronUp: (s) => svg('<path d="M5.5 14.5 12 8l6.5 6.5"/>', s),
  plus: (s) => svg('<path d="M12 5v14M5 12h14"/>', s),
  minus: (s) => svg('<path d="M5 12h14"/>', s),
  close: (s) => svg('<path d="M6 6l12 12M18 6 6 18"/>', s),
  filter: (s) => svg('<path d="M4 7h10M4 17h6"/><circle cx="17" cy="7" r="2.6"/><circle cx="13" cy="17" r="2.6"/>', s),
  sliders: (s) => svg('<path d="M5 7h14M5 17h14"/><circle cx="9.5" cy="7" r="2.4" fill="currentColor" stroke="none"/><circle cx="15" cy="17" r="2.4" fill="currentColor" stroke="none"/>', s),
  bell: (s) => svg('<path d="M18 15.6V10a6 6 0 1 0-12 0v5.6L4.6 18h14.8Z"/><path d="M10 21h4"/>', s),
  share: (s) => svg('<path d="M12 15.5V4.4"/><path d="m8.4 7.8 3.6-3.4 3.6 3.4"/><path d="M5.5 13v6.5h13V13"/>', s),
  phone: (s) => svg('<path d="M6.6 3.8h3l1.4 3.5-2 1.4a11 11 0 0 0 5.3 5.3l1.4-2 3.5 1.4v3a2 2 0 0 1-2.2 2A15.4 15.4 0 0 1 4.6 6a2 2 0 0 1 2-2.2Z"/>', s),
  mail: (s) => svg('<rect x="3.2" y="5.4" width="17.6" height="13.2" rx="2.4"/><path d="m4.4 7.4 7.6 5.4 7.6-5.4"/>', s),
  send: (s) => svg('<path d="M20.6 3.8 3.6 10.2l6.3 2.5 2.5 6.3Z"/><path d="m9.9 12.7 4.6-4.6"/>', s),
  mic: (s) => svg('<rect x="9" y="3.2" width="6" height="10.4" rx="3"/><path d="M5.6 11.6a6.4 6.4 0 0 0 12.8 0"/><path d="M12 18v2.8"/>', s),
  plusCircle: (s) => svg('<circle cx="12" cy="12" r="8.4"/><path d="M12 8.4v7.2M8.4 12h7.2"/>', s),
  camera: (s) => svg('<path d="M4 8.6h2.8l1.4-2h7.6l1.4 2H20v10.4H4Z"/><circle cx="12" cy="13.4" r="3.2"/>', s),
  calendar: (s) => svg('<rect x="3.6" y="5.2" width="16.8" height="15.2" rx="2.6"/><path d="M3.6 10h16.8M8.4 3.6v3M15.6 3.6v3"/>', s),
  clock: (s) => svg('<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>', s),
  wallet: (s) => svg('<rect x="3.2" y="6" width="17.6" height="12.4" rx="2.8"/><path d="M3.2 10h17.6"/><circle cx="16.4" cy="14.2" r="1.2" fill="currentColor" stroke="none"/>', s),
  doc: (s) => svg('<path d="M6.4 3.6h7.2l4 4v12.8H6.4Z"/><path d="M13.4 3.6v4.2h4.2"/><path d="M9.2 12.4h5.6M9.2 15.6h5.6"/>', s),
  wrench: (s) => svg('<path d="M14.8 3.6a4.6 4.6 0 0 0 5.6 5.9l-2.6 2.6-2.9-2.9Z"/><path d="m13.6 9.6-8 8a2 2 0 0 0 2.8 2.8l8-8"/>', s),
  settings: (s) => svg('<circle cx="12" cy="12" r="2.9"/><path d="M19.2 14.4a1.6 1.6 0 0 0 .3 1.8l.1.1a1.9 1.9 0 1 1-2.7 2.7l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5v.2a1.9 1.9 0 1 1-3.8 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a1.9 1.9 0 1 1-2.7-2.7l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3.4a1.9 1.9 0 1 1 0-3.8h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a1.9 1.9 0 1 1 2.7-2.7l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3.4a1.9 1.9 0 1 1 3.8 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a1.9 1.9 0 1 1 2.7 2.7l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1h.2a1.9 1.9 0 1 1 0 3.8h-.1a1.6 1.6 0 0 0-1.5 1Z"/>', s),
  map: (s) => svg('<path d="m3.4 6.6 5.4-2 6.4 2 5.4-2v12.8l-5.4 2-6.4-2-5.4 2Z"/><path d="M8.8 4.6v12.8M15.2 6.6v12.8"/>', s),
  layers: (s) => svg('<path d="m12 3.4 8.4 4.3L12 12 3.6 7.7Z"/><path d="m3.6 12 8.4 4.3 8.4-4.3"/><path d="m3.6 16.2 8.4 4.3 8.4-4.3"/>', s),
  locate: (s) => svg('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none"/><path d="M12 2.4v2.8M12 18.8v2.8M2.4 12h2.8M18.8 12h2.8"/>', s),
  plusPin: (s) => svg('<path d="M12 21s6.4-6 6.4-11a6.4 6.4 0 0 0-12.8 0C5.6 15 12 21 12 21Z"/><path d="M12 7.4v4.4M9.8 9.6h4.4"/>', s),
  trend: (s) => svg('<path d="m4 16 5-5 3.4 3.4L20 7"/><path d="M15 7h5v5"/>', s),
  verified: (s) => svg('<path d="m12 3.2 2.3 1.7 2.8-.2 1 2.7 2.5 1.3-.7 2.8.7 2.8-2.5 1.3-1 2.7-2.8-.2L12 20.8l-2.3-1.7-2.8.2-1-2.7-2.5-1.3.7-2.8-.7-2.8L5.9 8.4l1-2.7 2.8.2Z"/><path d="m8.9 12 2.2 2.2 4-4.2"/>', s),
  logout: (s) => svg('<path d="M14.4 4.6H6.2v14.8h8.2"/><path d="M12.4 12h8"/><path d="m17.6 8.6 3.4 3.4-3.4 3.4"/>', s),
  google: (s) => `<svg viewBox="0 0 24 24" ${s || ''}><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.2-2.2H12v4.1h6.5c-.1 1-.8 2.6-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.4Z"/><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.8-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.1 1.2-3.2 0-5.9-2.1-6.9-5l-3.9 3C3.1 21.3 7.2 24 12 24Z"/><path fill="#FBBC05" d="M5.1 14.4a7.4 7.4 0 0 1 0-4.8l-3.9-3A12 12 0 0 0 0 12c0 1.9.5 3.8 1.2 5.4Z"/><path fill="#EA4335" d="M12 4.8c2.3 0 3.8 1 4.7 1.8l3.4-3.3C18 1.2 15.2 0 12 0 7.2 0 3.1 2.7 1.2 6.6l3.9 3c1-2.9 3.7-4.8 6.9-4.8Z"/></svg>`,
  apple: (s) => `<svg viewBox="0 0 24 24" fill="currentColor" ${s || ''}><path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.1-2.9.9-3.6.9-.7 0-1.9-.9-3.1-.8-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.5.8 1.2 1.7 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.8-1.1-2.8-3.6ZM14.6 5.3c.7-.8 1.1-1.9 1-3-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 2.9 1.1.1 2.2-.6 2.9-1.4Z"/></svg>`,
  facebook: (s) => `<svg viewBox="0 0 24 24" fill="currentColor" ${s || ''}><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.7-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12Z"/></svg>`,
  grid: (s) => svg('<rect x="3.6" y="3.6" width="7" height="7" rx="1.6"/><rect x="13.4" y="3.6" width="7" height="7" rx="1.6"/><rect x="3.6" y="13.4" width="7" height="7" rx="1.6"/><rect x="13.4" y="13.4" width="7" height="7" rx="1.6"/>', s),
  list: (s) => svg('<path d="M8.4 6.4h11.2M8.4 12h11.2M8.4 17.6h11.2"/><circle cx="4.6" cy="6.4" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.6" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.6" cy="17.6" r="1.2" fill="currentColor" stroke="none"/>', s),
  compare: (s) => svg('<path d="M9 5.4H5.4v13.2H9M15 5.4h3.6v13.2H15"/><path d="M12 3.4v17.2"/>', s),
  flame: (s) => svg('<path d="M12 21c3.4 0 6-2.4 6-5.6 0-4.2-4.4-6-4.4-9.6C10.6 7 9 8.8 9 11.2c-1-.4-1.6-1.4-1.6-2.6C6.2 10 6 12 6 14c0 3.6 2.6 7 6 7Z"/>', s),
  eye: (s) => svg('<path d="M2.4 12S6 6.4 12 6.4 21.6 12 21.6 12 18 17.6 12 17.6 2.4 12 2.4 12Z"/><circle cx="12" cy="12" r="2.6"/>', s),
  lock: (s) => svg('<rect x="5" y="10.4" width="14" height="9.6" rx="2.4"/><path d="M8.6 10.4V8a3.4 3.4 0 0 1 6.8 0v2.4"/>', s),
  external: (s) => svg('<path d="M14 4.6h5.4v5.4"/><path d="M19.4 4.6 11 13"/><path d="M17 14.4v4.4a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 18.8V9a1.6 1.6 0 0 1 1.6-1.6h4.2"/>', s),
  info: (s) => svg('<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.2M12 8.2v.2"/>', s),
  check: (s) => svg('<path d="m5 12.6 4.4 4.4L19 7.4"/>', s),
  refresh: (s) => svg('<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4.4V10h-5.6"/>', s),
  globe: (s) => svg('<circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8"/><path d="M12 3.6c2.3 2.4 3.4 5.3 3.4 8.4S14.3 18 12 20.4C9.7 18 8.6 15.1 8.6 12S9.7 6 12 3.6Z"/>', s),
  receipt: (s) => svg('<path d="M6 3.6h12v17l-2.4-1.6-2.4 1.6-2.4-1.6L8.4 20.6 6 19Z"/><path d="M9.4 8.4h5.2M9.4 12.4h5.2"/>', s),
}

/* ---------------- formatting ---------------- */
export const money = (n, unit) => {
  if (unit === 'month') return `$${n.toLocaleString('en-US')}`
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2).replace(/\.00$/, '')}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2).replace(/\.00$/, '')}M`
  if (n >= 1e3 && n % 1000 === 0) return `$${n / 1000}k`
  return `$${n.toLocaleString('en-US')}`
}
export const priceLabel = (p) =>
  `${money(p.price, p.price_unit)}${p.price_unit === 'month' ? '<small>/mo</small>' : ''}`
export const compact = (n) =>
  n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `$${Math.round(n / 1000)}k` : `$${n}`
export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m])
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const datePretty = (iso) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}
export const elapsed = (iso) => {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const mins = Math.round((Date.now() - then) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs} hr ago`
  const days = Math.round(hrs / 24)
  return days === 1 ? 'yesterday' : `${days} days ago`
}

/* ---------------- DOM helpers ---------------- */
export const el = (id) => document.getElementById(id)
export const qs = (sel, root = document) => root.querySelector(sel)
export const qsa = (sel, root = document) => [...root.querySelectorAll(sel)]

export const toast = (message, ok = true) => {
  const root = el('toast-root')
  if (!root) return
  const node = document.createElement('div')
  node.className = 'toast'
  node.innerHTML = `${ok ? icon.check('style="width:16px;height:16px"') : icon.info('style="width:16px;height:16px"')}<span>${esc(message)}</span>`
  root.appendChild(node)
  setTimeout(() => {
    node.style.transition = 'opacity .3s, transform .3s'
    node.style.opacity = '0'
    node.style.transform = 'translateY(8px)'
    setTimeout(() => node.remove(), 320)
  }, 2400)
}

/* Sheets: slides up from the bottom of the app frame */
let openSheets = 0
export const closeSheet = () => {
  const root = el('sheet-root')
  if (!root) return
  const nodes = [...root.children]
  if (!nodes.length) return
  const [scrim, sheet] = nodes.slice(-2)
  sheet?.classList.remove('in')
  scrim?.classList.remove('in')
  setTimeout(() => {
    scrim?.remove()
    sheet?.remove()
  }, 300)
  openSheets = Math.max(0, openSheets - 1)
  if (!openSheets) document.body.style.overflow = ''
}

export const sheet = (html, { full = false, onMount } = {}) => {
  const root = el('sheet-root')
  const scrim = document.createElement('div')
  scrim.className = 'scrim'
  const panel = document.createElement('div')
  panel.className = `sheet${full ? ' full' : ''}`
  panel.innerHTML = html
  root.appendChild(scrim)
  root.appendChild(panel)
  openSheets++
  document.body.style.overflow = 'hidden'
  requestAnimationFrame(() => {
    scrim.classList.add('in')
    panel.classList.add('in')
  })
  scrim.addEventListener('click', closeSheet)
  panel.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeSheet()
  })
  onMount?.(panel, closeSheet)
  return { panel, close: closeSheet }
}

export const sheetShell = (title, bodyHtml, { footer = '', full = false, left = 'close' } = {}) => `
  ${full ? '' : '<div class="grab"></div>'}
  <div class="sheet-head">
    ${
      left === 'close'
        ? `<button class="icon-btn sm" data-close aria-label="Close">${icon.close()}</button>`
        : `<button class="icon-btn sm" data-close aria-label="Back">${icon.chevronLeft()}</button>`
    }
    <h3>${esc(title)}</h3>
  </div>
  <div class="sheet-body">${bodyHtml}</div>
  ${footer ? `<div class="sheet-foot">${footer}</div>` : ''}
`

/* ---------------- navigation ---------------- */
export const go = (name, params = {}, opts = {}) => {
  state.route = { name, params }
  state.history.push({ name, params })
  document.dispatchEvent(new CustomEvent('route', { detail: { name, params, opts } }))
}
export const back = () => {
  if (state.history.length > 1) {
    state.history.pop()
    const prev = state.history[state.history.length - 1]
    state.route = prev
    document.dispatchEvent(new CustomEvent('route', { detail: { ...prev, opts: { replace: true } } }))
  } else {
    go('home')
  }
}
