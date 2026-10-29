/* ==========================================================
   EstateIQ — explore (map + filters), property detail
   ========================================================== */
import { icon, esc, priceLabel, state, api, go, toast, sheet, sheetShell, closeSheet, compact, money, clamp, elapsed } from './core.js'
import {
  propertyCard, section, topBar, tabBar, mapSvg, histogram, lineChart, specRow, statTile, emptyState, stars, avatar,
} from './components.js'

export const KINDS = [
  { key: '', label: 'All', icon: 'grid' },
  { key: 'house', label: 'Houses', icon: 'home' },
  { key: 'apartment', label: 'Apartments', icon: 'building' },
  { key: 'villa', label: 'Villas', icon: 'globe' },
  { key: 'land', label: 'Land', icon: 'area' },
]

const priceBounds = (purpose) => {
  const list = state.properties.filter((p) => !purpose || p.purpose === purpose)
  const prices = list.map((p) => p.price)
  if (!prices.length) return { lo: 0, hi: 1000000 }
  return { lo: Math.min(...prices), hi: Math.max(...prices) }
}

export const matchesFilters = (p) => {
  const f = state.filters
  if (f.purpose && p.purpose !== f.purpose) return false
  if (f.kind && p.kind !== f.kind) return false
  if (f.city && !p.city.toLowerCase().includes(f.city.toLowerCase())) return false
  if (f.beds && p.beds < f.beds) return false
  if (f.baths && p.baths < f.baths) return false
  if (f.parking && p.parking < f.parking) return false
  if (f.minPrice && p.price < f.minPrice) return false
  if (f.maxPrice && p.price > f.maxPrice) return false
  if (f.amenity && !p.amenities.some((a) => a.toLowerCase().includes(f.amenity.toLowerCase()))) return false
  if (f.q) {
    const hay = `${p.title} ${p.city} ${p.address} ${p.kind}`.toLowerCase()
    if (!hay.includes(f.q.toLowerCase())) return false
  }
  return true
}

const sortList = (list) => {
  const s = state.filters.sort
  const copy = [...list]
  if (s === 'price_asc') return copy.sort((a, b) => a.price - b.price)
  if (s === 'price_desc') return copy.sort((a, b) => b.price - a.price)
  if (s === 'area') return copy.sort((a, b) => b.area_sqft - a.area_sqft)
  if (s === 'rating') return copy.sort((a, b) => b.rating - a.rating)
  return copy.sort((a, b) => (b.featured - a.featured) || b.rating - a.rating)
}

const activeFilterCount = () => {
  const f = state.filters
  let n = 0
  if (f.kind) n++
  if (f.city) n++
  if (f.beds) n++
  if (f.baths) n++
  if (f.parking) n++
  if (f.minPrice) n++
  if (f.maxPrice) n++
  if (f.amenity) n++
  return n
}

export const explore = () => {
  const results = sortList(state.properties.filter(matchesFilters))
  const count = activeFilterCount()

  return `
  <div class="screen" data-screen="explore">
    <div class="aura"></div>
    <div class="statusbar"><span>9:41</span><span class="sb-right">•••</span></div>

    <div class="page" style="padding-top:6px;gap:14px">
      <header class="row gap-12">
        <div class="grow">
          <div class="tiny" style="color:var(--ink-40)">Find your next home</div>
          <h1 class="h2" style="font-size:23px">${esc(state.filters.city || 'All locations')}</h1>
        </div>
        <button class="icon-btn" data-open-map aria-label="Map view">${icon.map()}</button>
        <button class="icon-btn" data-open-filters aria-label="Filters" style="position:relative">
          ${icon.sliders()}
          ${count ? `<span style="position:absolute;top:2px;right:2px;min-width:17px;height:17px;border-radius:9px;background:var(--ink);color:#fff;font-size:10px;font-weight:800;display:grid;place-items:center;padding:0 4px">${count}</span>` : ''}
        </button>
      </header>

      <label class="search">
        ${icon.search()}
        <input type="search" placeholder="Address, city, zip" value="${esc(state.filters.q)}" data-explore-q aria-label="Search properties" />
        <button class="search-act" data-open-ai-search>${icon.sparkles()} Ask AI</button>
      </label>

      <div class="segmented" data-purpose-seg>
        <button class="${state.filters.purpose !== 'rent' ? 'on' : ''}" data-purpose="buy">Buy</button>
        <button class="${state.filters.purpose === 'rent' ? 'on' : ''}" data-purpose="rent">Rent</button>
      </div>

      <div class="tabs">
        <button class="tab-item${!state.filters.city ? ' on' : ''}" data-city="">All</button>
        ${state.cities
          .slice(0, 6)
          .map(
            (c) => `<button class="tab-item${state.filters.city === c ? ' on' : ''}" data-city="${esc(c)}">
              ${icon.pin('style="width:12px;height:12px;margin-right:4px;vertical-align:-2px"')}${esc(c.split(',')[0])}
            </button>`,
          )
          .join('')}
      </div>

      <div class="row gap-8 scroll-x" style="padding-bottom:2px">
        ${KINDS.map(
          (k) => `<button class="chip${state.filters.kind === k.key ? ' active' : ''}" data-kind="${k.key}">
            ${icon[k.icon]('style="width:14px;height:14px"')}${esc(k.label)}
          </button>`,
        ).join('')}
      </div>

      <div class="between">
        <div class="tiny"><b class="strong" style="color:var(--ink)">${results.length}</b> homes available</div>
        <button class="tiny row gap-4 strong" data-sort style="color:var(--ink-55)">
          ${icon.sliders('style="width:13px;height:13px"')}
          ${esc({ recommended: 'Recommended', price_asc: 'Price: low', price_desc: 'Price: high', area: 'Largest', rating: 'Top rated' }[state.filters.sort])}
        </button>
      </div>

      ${
        results.length
          ? `<div class="stack gap-14" style="gap:14px">${results.map((p) => propertyCard(p)).join('')}</div>`
          : emptyState('No homes match', 'Try widening your budget or clearing a filter.', `<button class="btn btn-primary btn-sm" data-open-filters>Adjust filters</button>`)
      }
    </div>
    ${tabBar('explore')}
  </div>`
}

export const bindExplore = (root) => {
  root.querySelector('[data-explore-q]')?.addEventListener('input', (e) => {
    state.filters.q = e.target.value
    clearTimeout(window.__qT)
    window.__qT = setTimeout(() => {
      document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true, focusQ: true } }))
    }, 320)
  })
  root.querySelectorAll('[data-purpose]').forEach((b) =>
    b.addEventListener('click', () => {
      state.filters.purpose = b.dataset.purpose
      state.filters.minPrice = 0
      state.filters.maxPrice = 0
      document.dispatchEvent(new CustomEvent('refresh'))
    }),
  )
  root.querySelectorAll('[data-city]').forEach((b) =>
    b.addEventListener('click', () => {
      state.filters.city = b.dataset.city
      document.dispatchEvent(new CustomEvent('refresh'))
    }),
  )
  root.querySelectorAll('[data-kind]').forEach((b) =>
    b.addEventListener('click', () => {
      state.filters.kind = b.dataset.kind
      document.dispatchEvent(new CustomEvent('refresh'))
    }),
  )
  root.querySelector('[data-open-filters]')?.addEventListener('click', openFilterSheet)
  root.querySelector('[data-open-map]')?.addEventListener('click', openMapSheet)
  root.querySelector('[data-open-ai-search]')?.addEventListener('click', () =>
    document.dispatchEvent(new CustomEvent('open-ai', { detail: { focus: true } })),
  )
  root.querySelector('[data-sort]')?.addEventListener('click', () => {
    const order = ['recommended', 'price_asc', 'price_desc', 'area', 'rating']
    state.filters.sort = order[(order.indexOf(state.filters.sort) + 1) % order.length]
    document.dispatchEvent(new CustomEvent('refresh'))
  })
}

/* ---------------- filter sheet ---------------- */
export const openFilterSheet = () => {
  const f = { ...state.filters }
  const { lo, hi } = priceBounds(f.purpose)
  const values = state.properties.filter((p) => p.purpose === f.purpose).map((p) => p.price)
  const step = Math.max(1000, Math.round((hi - lo) / 100 / 1000) * 1000)
  const startMax = f.maxPrice || hi
  const startMin = f.minPrice || lo
  const pct = (v) => clamp(((v - lo) / Math.max(hi - lo, 1)) * 100, 0, 100)

  const body = `
    <div class="segmented" data-f-purpose style="margin-bottom:18px">
      <button class="${f.purpose !== 'rent' ? 'on' : ''}" data-v="buy">For sale</button>
      <button class="${f.purpose === 'rent' ? 'on' : ''}" data-v="rent">For rent</button>
    </div>

    <div class="h3" style="margin-bottom:10px">Home type</div>
    <div class="row gap-8 scroll-x" style="margin-bottom:20px">
      ${KINDS.map(
        (k) => `<button class="chip${f.kind === k.key ? ' active' : ''}" data-f-kind="${k.key}" style="flex:none">
          ${esc(k.label)}
        </button>`,
      ).join('')}
    </div>

    <div class="between" style="margin-bottom:10px">
      <div class="h3">Price range</div>
      <div class="tiny strong" data-price-readout>${compact(startMin)} – ${compact(startMax)}</div>
    </div>
    <div style="background:#fff;border-radius:16px;padding:14px 14px 10px;box-shadow:inset 0 0 0 1px var(--line);margin-bottom:6px">
      <div data-hist>${histogram(values, pct(startMin), pct(startMax), { height: 76 })}</div>
      <div style="margin-top:12px;display:flex;flex-direction:column;gap:6px">
        <div class="range-row"><span class="tiny" style="width:30px">Min</span><input type="range" data-min min="${lo}" max="${hi}" step="${step}" value="${startMin}" /></div>
        <div class="range-row"><span class="tiny" style="width:30px">Max</span><input type="range" data-max min="${lo}" max="${hi}" step="${step}" value="${startMax}" /></div>
      </div>
    </div>

    <div class="h3" style="margin:20px 0 10px">Home details</div>
    <div class="card" style="padding:6px 14px">
      ${[
        ['Bedrooms', 'beds', f.beds, 0, 6],
        ['Bathrooms', 'baths', f.baths, 0, 5],
        ['Parking', 'parking', f.parking, 0, 4],
      ]
        .map(
          ([label, key, val, min, max]) => `
        <div class="between" style="padding:11px 0;border-bottom:1px solid var(--line)">
          <span style="font-size:13.5px;font-weight:600">${label}</span>
          <div class="num-step" data-step="${key}">
            <button data-dec="${key}" aria-label="Decrease ${label}">${icon.minus()}</button>
            <span class="val" data-val="${key}">${val ? `${val}+` : 'Any'}</span>
            <button data-inc="${key}" aria-label="Increase ${label}">${icon.plus()}</button>
          </div>
        </div>`,
        )
        .join('')}
      <div style="padding:12px 0">
        <div class="tiny" style="margin-bottom:9px">Amenities</div>
        <div class="row gap-8 scroll-x">
          ${['Pool', 'Parking', 'Garden', 'Gym', 'WiFi', 'Sea View']
            .map(
              (a) => `<button class="chip sm${f.amenity === a ? ' active' : ''}" data-f-amenity="${esc(a)}" style="flex:none">${esc(a)}</button>`,
            )
            .join('')}
        </div>
      </div>
    </div>
  `

  const footer = `
    <div class="row gap-10">
      <button class="btn btn-ghost" data-clear-filters style="flex:1">Clear all</button>
      <button class="btn btn-primary" data-apply-filters style="flex:1.6">See <span data-f-count>${state.properties.filter(matchesFilters).length}</span> results</button>
    </div>`

  sheet(sheetShell('Filters', body, { footer }), {
    onMount: (panel, close) => {
      const ranges = panel.querySelector('[data-hist]')
      const readout = panel.querySelector('[data-price-readout]')
      const minInput = panel.querySelector('[data-min]')
      const maxInput = panel.querySelector('[data-max]')
      const countEl = panel.querySelector('[data-f-count]')

      const recount = () => {
        countEl.textContent = String(state.properties.filter(matchesFilters).length)
        readout.textContent = `${compact(f.minPrice || lo)} – ${compact(f.maxPrice || hi)}`
        if (ranges)
          ranges.innerHTML = histogram(values, pct(f.minPrice || lo), pct(f.maxPrice || hi), { height: 76 })
      }
      minInput?.addEventListener('input', () => {
        f.minPrice = Math.min(Number(minInput.value), Number(maxInput.value) - step)
        minInput.value = f.minPrice
        recount()
      })
      maxInput?.addEventListener('input', () => {
        f.maxPrice = Math.max(Number(maxInput.value), Number(minInput.value) + step)
        maxInput.value = f.maxPrice
        recount()
      })
      panel.querySelectorAll('[data-v]').forEach((b) =>
        b.addEventListener('click', () => {
          f.purpose = b.dataset.v
          f.minPrice = 0
          f.maxPrice = 0
          state.filters.purpose = f.purpose
          close()
          setTimeout(openFilterSheet, 320)
        }),
      )
      panel.querySelectorAll('[data-f-kind]').forEach((b) =>
        b.addEventListener('click', () => {
          f.kind = f.kind === b.dataset.fKind ? '' : b.dataset.fKind
          state.filters.kind = f.kind
          panel.querySelectorAll('[data-f-kind]').forEach((x) => x.classList.toggle('active', x.dataset.fKind === f.kind))
          recount()
        }),
      )
      panel.querySelectorAll('[data-f-amenity]').forEach((b) =>
        b.addEventListener('click', () => {
          f.amenity = f.amenity === b.dataset.fAmenity ? '' : b.dataset.fAmenity
          state.filters.amenity = f.amenity
          panel.querySelectorAll('[data-f-amenity]').forEach((x) => x.classList.toggle('active', x.dataset.fAmenity === f.amenity))
          recount()
        }),
      )
      panel.querySelectorAll('[data-inc],[data-dec]').forEach((b) =>
        b.addEventListener('click', () => {
          const key = b.dataset.inc ?? b.dataset.dec
          const max = key === 'beds' ? 6 : key === 'baths' ? 5 : 4
          let v = f[key] ?? 0
          v = b.dataset.inc ? Math.min(v + 1, max) : Math.max(v - 1, 0)
          f[key] = v
          state.filters[key] = v
          const label = panel.querySelector(`[data-val="${key}"]`)
          if (label) label.textContent = v ? `${v}+` : 'Any'
          recount()
        }),
      )
      panel.querySelector('[data-clear-filters]')?.addEventListener('click', () => {
        state.filters = { ...state.filters, kind: '', minPrice: 0, maxPrice: 0, beds: 0, baths: 0, parking: 0, amenity: '' }
        close()
        document.dispatchEvent(new CustomEvent('refresh'))
      })
      panel.querySelector('[data-apply-filters]')?.addEventListener('click', () => {
        state.filters = { ...state.filters, ...f }
        close()
        document.dispatchEvent(new CustomEvent('refresh'))
      })
    },
  })
}

/* ---------------- map sheet ---------------- */
export const openMapSheet = () => {
  const results = sortList(state.properties.filter(matchesFilters))
  const pins = results.map((p) => ({ id: p.id, slug: p.slug, lat: p.lat, lng: p.lng, purpose: p.purpose, price: p.price }))
  const first = results[0]

  const body = `
    <div style="position:relative;height:calc(100% - 0px);display:flex;flex-direction:column">
      <div class="map-wrap" style="flex:1">
        ${mapSvg(pins, { w: 400, h: 520, active: first?.id })}
        <div class="map-float" style="top:14px">
          <div class="search" style="height:52px;padding-left:16px">
            ${icon.search()}
            <input placeholder="Address, city, zip" value="${esc(state.filters.q)}" data-map-q aria-label="Search map" />
            <button class="icon-btn sm" data-open-filters aria-label="Filters" style="background:var(--ink-06);box-shadow:none">${icon.sliders()}</button>
          </div>
        </div>
        <div class="map-controls" style="top:80px">
          <button class="icon-btn" data-map-zoom="in" aria-label="Zoom in">${icon.plus()}</button>
          <button class="icon-btn" data-map-zoom="out" aria-label="Zoom out">${icon.minus()}</button>
          <button class="icon-btn" data-map-locate aria-label="My location">${icon.locate()}</button>
        </div>
        <div class="map-float" style="bottom:14px;display:flex;justify-content:space-between;align-items:flex-end">
          <span class="pill lg" style="background:rgba(255,255,255,.94)">${icon.pin('style="width:13px;height:13px"')}${results.length} homes in view</span>
          <button class="icon-btn dark" data-close aria-label="Close map">${icon.close()}</button>
        </div>
      </div>
      <div style="flex:none;background:var(--paper);padding:10px 0 calc(10px + var(--safe-b))">
        <div class="rail tight" style="padding:0 20px 2px">
          ${results
            .slice(0, 8)
            .map(
              (p) => `<button class="mini-card" data-slug="${esc(p.slug)}" style="width:250px">
                <img src="${esc(p.hero)}" alt="${esc(p.title)}" />
                <div class="grow">
                  <div class="tiny strong truncate">${esc(p.title)}</div>
                  <div class="price" style="font-size:14px;margin:2px 0">${priceLabel(p)}</div>
                  <div class="tiny" style="color:var(--ink-40)">${p.beds} bed · ${p.baths} bath</div>
                </div>
              </button>`,
            )
            .join('')}
        </div>
      </div>
    </div>`

  sheet(body, {
    full: true,
    onMount: (panel, close) => {
      let zoom = 1
      const canvas = panel.querySelector('.map-canvas')
      panel.querySelectorAll('[data-map-zoom]').forEach((b) =>
        b.addEventListener('click', () => {
          zoom = clamp(zoom + (b.dataset.mapZoom === 'in' ? 0.25 : -0.25), 0.85, 2)
          canvas.style.transform = `scale(${zoom})`
          canvas.style.transformOrigin = '50% 45%'
          canvas.style.transition = 'transform .25s ease'
        }),
      )
      panel.querySelector('[data-map-locate]')?.addEventListener('click', () => toast('Centred on your location'))
      panel.querySelector('[data-open-filters]')?.addEventListener('click', openFilterSheet)
    },
  })
}

/* ---------------- property detail ---------------- */
export const propertyDetail = async (slug) => {
  const data = await api.get(`/properties/${slug}`)
  const { property: p, history, agent, valuation, similar } = data
  const saved = state.saved.includes(p.id)
  const m2 = Math.round(p.area_sqft / 10.764)

  return `
  <div class="screen no-nav" data-screen="detail" data-slug="${esc(p.slug)}">
    <div class="aura"></div>
    <div class="hero-shot">
      <img src="${esc(p.images[0] || p.hero)}" alt="${esc(p.title)}" data-hero-img />
      <div class="hero-nav">
        <button class="icon-btn" data-back aria-label="Go back">${icon.chevronLeft()}</button>
        <div class="row gap-8">
          <button class="icon-btn" data-share aria-label="Share">${icon.share('style="width:18px;height:18px"')}</button>
          <button class="icon-btn" data-save="${esc(p.id)}" aria-label="Save" aria-pressed="${saved}">
            <span style="color:${saved ? '#ef4444' : 'var(--ink)'}">${saved ? icon.heartFill() : icon.heart()}</span>
          </button>
        </div>
      </div>
      <div class="fade"></div>
      <div style="position:absolute;bottom:16px;left:20px;right:20px;display:flex;gap:6px;flex-wrap:wrap">
        ${p.tags.map((t) => `<span class="pill dark">${esc(t)}</span>`).join('')}
        <span class="pill">${p.purpose === 'rent' ? 'For rent' : 'For sale'}</span>
      </div>
    </div>

    <div class="page" style="gap:16px;margin-top:-8px">
      <div>
        <div class="between" style="align-items:flex-start;gap:12px">
          <h1 class="h1" style="font-size:25px;flex:1">${esc(p.title)}</h1>
          <div style="text-align:right;flex:none">
            <div class="price" style="font-size:22px">${priceLabel(p)}</div>
            ${p.prev_price && p.prev_price > p.price ? `<div class="tiny" style="color:var(--green);font-weight:700">↓ ${compact(p.prev_price - p.price)} price cut</div>` : ''}
          </div>
        </div>
        <div class="row gap-8" style="margin-top:7px;flex-wrap:wrap">
          <span class="row gap-4 tiny" style="color:var(--ink-55)">${icon.pin('style="width:13px;height:13px"')}${esc(p.address)}</span>
          <span class="row gap-4">${icon.star('style="width:12px;height:12px;color:#f5a623"')}<span class="tiny strong">${p.rating}/5</span><span class="tiny" style="color:var(--ink-40)">(${p.reviews_count})</span></span>
        </div>
      </div>

      <div class="spec-grid">
        <div class="spec-tile"><div class="k row gap-4">${icon.area('style="width:12px;height:12px"')}Area</div><div class="v">${m2 >= 1000 ? `${(m2 / 1000).toFixed(1)}k m²` : `${m2} m²`}</div></div>
        <div class="spec-tile"><div class="k row gap-4">${icon.bed('style="width:12px;height:12px"')}Rooms</div><div class="v">${p.beds} Bed</div></div>
        <div class="spec-tile"><div class="k row gap-4">${icon.car('style="width:12px;height:12px"')}Parking</div><div class="v">${p.parking >= 2 ? 'Dual Garage' : `${p.parking} Spot`}</div></div>
      </div>

      <div>
        <div class="between" style="margin-bottom:9px">
          <div class="h3">Preview</div>
          <span class="tiny">${p.images.length} photos</span>
        </div>
        <div class="gallery-strip">
          ${p.images
            .map(
              (src, i) => `<img src="${esc(src)}" alt="Photo ${i + 1} of ${esc(p.title)}" data-gallery="${esc(src)}" class="${i === 0 ? 'on' : ''}" loading="lazy" />`,
            )
            .join('')}
        </div>
      </div>

      <button class="card" data-open-value style="padding:15px 16px;width:100%;text-align:left;display:flex;align-items:center;gap:13px">
        <span class="ico" style="width:40px;height:40px;border-radius:12px;background:var(--violet-soft);color:#5b3fd6;display:grid;place-items:center;flex:none">${icon.trend()}</span>
        <span class="grow">
          <span class="tiny" style="display:block;color:var(--ink-40)">AI estimated value</span>
          <span class="price" style="font-size:17px">${compact(valuation.estimate)}</span>
          <span class="tiny" style="display:block">${compact(valuation.low)} – ${compact(valuation.high)} · ${valuation.confidence}% confidence</span>
        </span>
        ${icon.chevronRight('style="width:18px;height:18px;color:var(--ink-40)"')}
      </button>

      <div>
        <div class="h3" style="margin-bottom:6px">Description</div>
        <p class="tiny" style="line-height:1.6" data-desc>${esc(p.description)}</p>
      </div>

      <div>
        <div class="h3" style="margin-bottom:9px">Amenities</div>
        <div class="row gap-8" style="flex-wrap:wrap">
          ${p.amenities.map((a) => `<span class="chip sm">${icon.check('style="width:13px;height:13px"')}${esc(a)}</span>`).join('')}
        </div>
      </div>

      ${
        agent
          ? `<button class="list-row" data-agent="${esc(agent.id)}">
              ${avatar(agent.avatar, 'avatar-44')}
              <span class="grow">
                <span class="h3" style="display:block;font-size:14px">${esc(agent.name)} ${icon.verified('style="width:14px;height:14px;color:var(--blue);vertical-align:-2px"')}</span>
                <span class="tiny">${esc(agent.agency)} · ${agent.deals} deals</span>
              </span>
              <span class="btn btn-ghost btn-xs" style="box-shadow:none;background:var(--ink-06)">${icon.chat('style="width:13px;height:13px"')} Chat</span>
            </button>`
          : ''
      }

      ${
        similar.length
          ? `<div>
              ${section('Similar homes', '')}
              <div class="rail tight">${similar.slice(0, 4).map((s) => `
                <button class="mini-card" data-slug="${esc(s.slug)}" style="width:250px">
                  <img src="${esc(s.hero)}" alt="${esc(s.title)}" loading="lazy" />
                  <div class="grow">
                    <div class="tiny strong truncate">${esc(s.title)}</div>
                    <div class="price" style="font-size:14px;margin:2px 0">${priceLabel(s)}</div>
                    <div class="tiny" style="color:var(--ink-40)">${s.beds} bed · ${s.city}</div>
                  </div>
                </button>`).join('')}</div>
            </div>`
          : ''
      }
    </div>

    <div style="position:sticky;bottom:0;z-index:20;padding:12px 20px calc(14px + var(--safe-b));background:linear-gradient(180deg,rgba(244,242,239,0) 0%,var(--paper) 30%)">
      <div class="row gap-10">
        <button class="btn btn-ghost" data-contact-agent style="flex:1">Contact agent</button>
        <button class="btn btn-primary" data-schedule="${esc(p.slug)}" style="flex:1.25">Schedule tour</button>
      </div>
    </div>
  </div>`
}

export const bindPropertyDetail = (root, slug) => {
  root.querySelectorAll('[data-gallery]').forEach((img) =>
    img.addEventListener('click', () => {
      root.querySelector('[data-hero-img]').src = img.dataset.gallery
      root.querySelectorAll('[data-gallery]').forEach((x) => x.classList.toggle('on', x === img))
    }),
  )
  root.querySelector('[data-schedule]')?.addEventListener('click', () => openScheduleSheet(slug))
  root.querySelector('[data-contact-agent]')?.addEventListener('click', openContactSheet)
  root.querySelector('[data-open-value]')?.addEventListener('click', () => openValueSheet(slug))
  root.querySelector('[data-share]')?.addEventListener('click', async () => {
    const url = `${location.origin}/?p=${slug}`
    try {
      if (navigator.share) await navigator.share({ title: 'EstateIQ listing', url })
      else {
        await navigator.clipboard.writeText(url)
        toast('Link copied')
      }
    } catch {
      toast('Share cancelled', false)
    }
  })
}

/* ---------------- estimated value sheet ---------------- */
export const openValueSheet = async (slug) => {
  const data = await api.get(`/properties/${slug}`)
  const { property: p, valuation, history } = data

  const body = `
    <div class="dark-card" style="padding:20px;margin-bottom:16px">
      <div class="row gap-8" style="color:rgba(255,255,255,.6);font-size:12px;font-weight:600">${icon.sparkles('style="width:14px;height:14px"')}AI Estimated Value</div>
      <div class="price" style="font-size:34px;margin:6px 0 2px">${money(valuation.estimate)}</div>
      <div class="tiny">Estimated sales range: ${compact(valuation.low)} – ${compact(valuation.high)}</div>
      <div class="row gap-8" style="margin-top:14px">
        <span class="pill green">${valuation.confidence}% confidence</span>
        <span class="pill">${history.values.length} yrs of data</span>
      </div>
    </div>

    <div class="card" style="padding:16px;margin-bottom:14px">
      <div class="h3" style="margin-bottom:12px">${p.purpose === 'rent' ? 'Rent history' : 'Estimate value history'}</div>
      ${lineChart(history.values)}
      <div class="row" style="justify-content:space-between;margin-top:8px">
        ${history.values.map((v) => `<span class="micro" style="font-size:10px">${esc(v.period)}</span>`).join('')}
      </div>
    </div>

    <div class="card" style="padding:16px;margin-bottom:14px">
      <div class="h3" style="margin-bottom:12px">What drives this estimate</div>
      <div class="stack gap-10">
        ${valuation.drivers
          .map(
            (d) => `<div class="between">
              <span class="tiny strong" style="color:var(--ink)">${esc(d.label)}</span>
              <span class="pill ${d.impact >= 0 ? 'green' : 'red'}">${d.impact >= 0 ? '+' : ''}${(d.impact * 100).toFixed(1)}%</span>
            </div>`,
          )
          .join('')}
        <div class="between">
          <span class="tiny strong" style="color:var(--ink)">${p.area_sqft.toLocaleString()} sqft · ${p.city}</span>
          <span class="pill blue">${compact(Math.round(p.price / p.area_sqft))}/sqft</span>
        </div>
      </div>
    </div>

    <div class="card" style="padding:16px">
      <div class="h3" style="margin-bottom:12px">Price history</div>
      <table class="cmp-table">
        <thead><tr><th style="text-align:left">Date</th><th>Event</th><th style="text-align:right">Price</th></tr></thead>
        <tbody>
          ${history.prices
            .map(
              (r) => `<tr>
                <td>${esc(r.date)}</td>
                <td style="color:var(--ink-55);font-weight:550">${esc(r.event)}</td>
                <td style="text-align:right">${compact(r.price)}</td>
              </tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </div>`

  sheet(sheetShell('Estimated value', body), {})
}

/* ---------------- schedule tour ---------------- */
const TIME_SLOTS = ['11:00 am', '11:30 am', '12:00 pm', '12:30 pm', '06:00 pm', '07:30 pm']

export const openScheduleSheet = (slug, mode = 'in_person') => {
  const p = state.properties.find((x) => x.slug === slug)
  if (!p) return
  const today = new Date()
  const days = Array.from({ length: 10 }, (_, i) => {
    const d = new Date(today.getTime() + i * 86400000)
    return {
      iso: d.toISOString().slice(0, 10),
      day: d.getDate(),
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    }
  })
  const sel = { date: days[1].iso, time: '11:30 am', mode }

  const body = `
    <div class="segmented" data-mode-seg style="margin-bottom:16px">
      <button class="${mode === 'in_person' ? 'on' : ''}" data-mode="in_person">In person</button>
      <button class="${mode === 'video' ? 'on' : ''}" data-mode="video">Video chat</button>
    </div>

    <button class="list-row" data-open-loc style="margin-bottom:16px;box-shadow:inset 0 0 0 1px var(--line)">
      <span class="ico">${icon.pin()}</span>
      <span class="grow"><span class="tiny" style="display:block;color:var(--ink-40)">Property</span>
      <span class="h3 truncate" style="display:block;font-size:13.5px">${esc(p.title)}</span></span>
      ${icon.chevronDown('style="width:16px;height:16px;color:var(--ink-40)"')}
    </button>

    <div class="between" style="margin-bottom:10px">
      <div class="h3">Select date</div>
      <span class="tiny">${days[0].month} ${days[0].day} – ${days[9].month} ${days[9].day}</span>
    </div>
    <div class="cal-strip" data-cal style="margin-bottom:18px">
      ${days
        .map(
          (d) => `<button class="cal-day${d.iso === sel.date ? ' on' : ''}" data-date="${d.iso}">
            <span class="d">${d.day}</span><span class="w">${d.weekday}</span>
          </button>`,
        )
        .join('')}
    </div>

    <div class="h3" style="margin-bottom:10px">Select time</div>
    <div class="time-grid" data-times style="margin-bottom:18px">
      ${TIME_SLOTS.map((t) => `<button class="time-chip${t === sel.time ? ' on' : ''}" data-time="${t}">${t}</button>`).join('')}
    </div>

    <div class="stack gap-10" style="margin-bottom:8px">
      <label class="field"><span>Name</span><input name="name" placeholder="${esc(state.user?.name ?? 'Your name')}" value="${esc(state.user?.name ?? '')}" /></label>
      <label class="field"><span>Phone</span><input name="phone" type="tel" placeholder="+1 (555) 000-0000" /></label>
    </div>
    <p class="tiny" style="line-height:1.5">Your tour is confirmed by the agent. You'll see its status in Saved → Tours and can reschedule any time.</p>`

  const footer = `<button class="btn btn-primary btn-block" data-book>Schedule tour</button>`

  sheet(sheetShell('Schedule tour', body, { footer }), {
    onMount: (panel, close) => {
      panel.querySelectorAll('[data-mode]').forEach((b) =>
        b.addEventListener('click', () => {
          sel.mode = b.dataset.mode
          panel.querySelectorAll('[data-mode]').forEach((x) => x.classList.toggle('on', x === b))
        }),
      )
      panel.querySelectorAll('[data-date]').forEach((b) =>
        b.addEventListener('click', () => {
          sel.date = b.dataset.date
          panel.querySelectorAll('[data-date]').forEach((x) => x.classList.toggle('on', x === b))
        }),
      )
      panel.querySelectorAll('[data-time]').forEach((b) =>
        b.addEventListener('click', () => {
          sel.time = b.dataset.time
          panel.querySelectorAll('[data-time]').forEach((x) => x.classList.toggle('on', x === b))
        }),
      )
      panel.querySelector('[data-book]')?.addEventListener('click', async (e) => {
        const btn = e.currentTarget
        btn.disabled = true
        btn.textContent = 'Booking…'
        try {
          await api.post('/tours', {
            propertyId: p.id,
            mode: sel.mode,
            date: sel.date,
            time: sel.time,
            name: panel.querySelector('input[name=name]')?.value,
            phone: panel.querySelector('input[name=phone]')?.value,
          })
          const data = await api.get('/tours')
          state.tours = data.results
          close()
          toast('Tour requested — check Saved → Tours')
          document.dispatchEvent(new CustomEvent('refresh'))
        } catch (ex) {
          btn.disabled = false
          btn.textContent = 'Schedule tour'
          if (ex.status === 401) {
            close()
            go('login')
            toast('Sign in to book a tour', false)
          } else toast(ex.message, false)
        }
      })
    },
  })
}

/* ---------------- contact agent ---------------- */
export const openContactSheet = () => {
  const agent = { name: 'Sarah Mitchell', phone: '+1 (212) 555-0182', email: 'agent@nestfind.com', avatar: '/static/img/agent-3.webp' }
  sheet(
    sheetShell('Contact agent', `
      <div class="stack gap-10">
        <div class="list-row" style="box-shadow:inset 0 0 0 1px var(--line)">
          ${avatar(agent.avatar, 'avatar-44')}
          <div class="grow"><div class="h3" style="font-size:14px">${esc(agent.name)}</div><div class="tiny">Furas Real Estate</div></div>
        </div>
        <a class="list-row" href="tel:${agent.phone.replace(/[^+\d]/g, '')}">
          <span class="ico">${icon.phone()}</span>
          <span class="grow"><span class="h3" style="display:block;font-size:14px">Call agent</span><span class="tiny">${esc(agent.phone)}</span></span>
          ${icon.chevronRight('style="width:16px;height:16px;color:var(--ink-40)"')}
        </a>
        <button class="list-row" data-chat-agent>
          <span class="ico violet">${icon.chat()}</span>
          <span class="grow"><span class="h3" style="display:block;font-size:14px">Send message</span><span class="tiny">Chat directly in app</span></span>
          ${icon.chevronRight('style="width:16px;height:16px;color:var(--ink-40)"')}
        </button>
        <a class="list-row" href="mailto:${agent.email}">
          <span class="ico green">${icon.mail()}</span>
          <span class="grow"><span class="h3" style="display:block;font-size:14px">Send email</span><span class="tiny">${esc(agent.email)}</span></span>
          ${icon.chevronRight('style="width:16px;height:16px;color:var(--ink-40)"')}
        </a>
      </div>`, { footer: '' }),
    {
      onMount: (panel, close) => {
        panel.querySelector('[data-chat-agent]')?.addEventListener('click', () => {
          close()
          go('ai', { prefill: 'Tell me about this property and arrange a viewing' })
        })
      },
    },
  )
}
