/* ==========================================================
   XpropertyHub — Explore (map + filters), property detail
   ========================================================== */
import { icon, esc, priceLabel, state, api, go, toast, sheet, sheetShell, money, compact, fullKyat, datePretty, timePretty, clamp, closeSheet, elapsed } from './core.js'
import {
  propertyCard, rowCard, section, topBar, tabBar, specRow, emptyState, mapSvg, histogram,
  lineChart, statTile, verifyChip, stepper, radioGroup, segmented, progress,
} from './components.js'

export const KINDS = [
  { value: '', label: 'All types' },
  { value: 'house', label: 'House' },
  { value: 'villa', label: 'Villa' },
  { value: 'apartment', label: 'Condo' },
  { value: 'land', label: 'Land' },
  { value: 'commercial', label: 'Commercial' },
]

export const matchesFilters = (p) => {
  const f = state.filters
  if (f.purpose !== 'all' && p.purpose !== f.purpose) return false
  if (f.kind && p.kind !== f.kind) return false
  if (f.township && p.township !== f.township) return false
  if (f.minPrice && p.price < f.minPrice) return false
  if (f.maxPrice && p.price > f.maxPrice) return false
  if (f.beds && p.beds < f.beds) return false
  if (f.baths && p.baths < f.baths) return false
  if (f.parking && p.parking < f.parking) return false
  if (f.amenity && !p.amenities.some((a) => a.toLowerCase().includes(f.amenity.toLowerCase()))) return false
  if (f.q) {
    const hay = `${p.title} ${p.title_mm ?? ''} ${p.township ?? ''} ${p.address} ${p.kind}`.toLowerCase()
    if (!hay.includes(f.q.toLowerCase())) return false
  }
  return true
}

export const sortList = (list) => {
  const s = state.filters.sort
  const out = [...list]
  if (s === 'price_asc') out.sort((a, b) => a.price - b.price)
  else if (s === 'price_desc') out.sort((a, b) => b.price - a.price)
  else if (s === 'area') out.sort((a, b) => b.area_sqft - a.area_sqft)
  else if (s === 'rating') out.sort((a, b) => b.rating - a.rating)
  else if (s === 'yield') out.sort((a, b) => (b.roi_percent ?? 0) - (a.roi_percent ?? 0))
  else out.sort((a, b) => b.featured - a.featured || b.rating - a.rating)
  return out
}

const activeFilterCount = () => {
  const f = state.filters
  let n = 0
  if (f.purpose !== 'all') n++
  if (f.kind) n++
  if (f.township) n++
  if (f.minPrice || f.maxPrice) n++
  if (f.beds) n++
  if (f.baths) n++
  if (f.parking) n++
  if (f.amenity) n++
  return n
}

export const explore = () => {
  const list = sortList(state.properties.filter(matchesFilters))
  const pins = list.slice(0, 24)
  const n = activeFilterCount()

  return `
  <div class="screen" data-screen="explore">
    <div class="map-stage">
      ${mapSvg(pins, { dark: true, w: 420, h: 640 })}
      <div class="map-top">
        <div class="brand-pill">
          <span class="mark">${icon.pin()}</span>
          <span class="grow">
            <b>XpropertyHub</b>
            <i>Mandalay · ${state.properties.filter((p) => p.verify_status === 'verified').length} verified parcels</i>
          </span>
        </div>
        <button class="icon-btn glass" data-alerts aria-label="Alerts">${icon.bell()}</button>
      </div>

      <div class="map-search">
        <span class="search">
          ${icon.search('style="color:var(--ink-45)"')}
          <input data-map-q placeholder="Search township, parcel no…" value="${esc(state.filters.q)}" />
          ${state.filters.q ? `<button class="icon-btn sm" data-clear-q>${icon.close()}</button>` : ''}
        </span>
        <button class="filter-btn${n ? ' on' : ''}" data-filter>
          ${icon.sliders()}<span>${n ? n : ''}</span>
        </button>
      </div>

      <div class="map-chips">
        ${[
          { v: 'all', l: 'All' },
          { v: 'buy', l: 'For sale' },
          { v: 'rent', l: 'For rent' },
        ]
          .map(
            (c) => `<button class="chip-btn${state.filters.purpose === c.v ? ' on' : ''}" data-purpose="${c.v}">${c.l}</button>`,
          )
          .join('')}
        ${KINDS.slice(1)
          .map(
            (k) => `<button class="chip-btn${state.filters.kind === k.value ? ' on' : ''}" data-kind="${k.value}">${k.label}</button>`,
          )
          .join('')}
      </div>

      <div class="map-controls">
        <button class="icon-btn glass" data-map-zoom="in" aria-label="Zoom in">${icon.plus()}</button>
        <button class="icon-btn glass" data-map-zoom="out" aria-label="Zoom out">${icon.minus()}</button>
        <button class="icon-btn glass" data-map-locate aria-label="My location">${icon.locate()}</button>
        <button class="icon-btn glass" data-nav="tour-reels" aria-label="Tour reels">${icon.reel()}</button>
      </div>

      <button class="list-pill" data-list-view>
        ${icon.rows()} List view · ${list.length}
      </button>
    </div>
    ${tabBar('explore')}
  </div>`
}

export const bindExplore = (root) => {
  const q = root.querySelector('[data-map-q]')
  let timer = null
  q?.addEventListener('input', () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      state.filters.q = q.value.trim()
      document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
      root.querySelector('[data-map-q]')?.focus()
    }, 320)
  })
  root.querySelector('[data-clear-q]')?.addEventListener('click', () => {
    state.filters.q = ''
    document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
  })
  root.querySelector('[data-filter]')?.addEventListener('click', openFilterSheet)
  root.querySelector('[data-list-view]')?.addEventListener('click', openListView)
  root.querySelectorAll('[data-purpose]').forEach((b) =>
    b.addEventListener('click', () => {
      state.filters.purpose = b.dataset.purpose
      document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
    }),
  )
  root.querySelectorAll('[data-kind]').forEach((b) =>
    b.addEventListener('click', () => {
      state.filters.kind = state.filters.kind === b.dataset.kind ? '' : b.dataset.kind
      document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
    }),
  )
  root.querySelector('[data-map-locate]')?.addEventListener('click', () => toast('Centred on Mandalay city centre'))
  root.querySelectorAll('[data-map-zoom]').forEach((b) =>
    b.addEventListener('click', () => toast(b.dataset.mapZoom === 'in' ? 'Zoomed in' : 'Zoomed out')),
  )
  root.querySelector('[data-alerts]')?.addEventListener('click', () => go('queries'))
  root.querySelectorAll('.map-pin').forEach((pin) =>
    pin.addEventListener('click', () => go('detail', { slug: pin.dataset.pin })),
  )
}

/* ---------------- list view sheet ---------------- */
const openListView = () => {
  const list = sortList(state.properties.filter(matchesFilters))
  sheet(
    sheetShell(
      'Listings',
      list.length
        ? `<div class="stack gap-8">${list.map(rowCard).join('')}</div>`
        : emptyState('No parcels match', 'Try widening the filters or clearing the search.'),
      {
        full: true,
        footer: `<button class="btn btn-primary btn-block" data-filter>${icon.sliders()} Filters</button>`,
      },
    ),
    {
      onMount: (panel, close) => {
        panel.querySelectorAll('[data-slug]').forEach((b) =>
          b.addEventListener('click', (e) => {
            if (e.target.closest('[data-save]')) return
            close()
            go('detail', { slug: b.dataset.slug })
          }),
        )
        panel.querySelector('[data-filter]')?.addEventListener('click', () => {
          close()
          openFilterSheet()
        })
      },
    },
  )
}

/* ---------------- filter sheet (histogram + steppers) ---------------- */
export const openFilterSheet = () => {
  const buys = state.properties.filter((p) => p.purpose === 'buy').map((p) => p.price)
  const lo = 0
  const hi = Math.max(...buys, 1_000_000_000)
  const f = { ...state.filters }
  const local = { ...f }

  const body = () => `
    <div class="stack gap-16">
      <div>
        <div class="label">Price distribution</div>
        ${histogram(buys, (local.minPrice / hi) * 100, (local.maxPrice || hi) / hi * 100, { height: 72 })}
        <div class="between tiny" style="margin-top:6px">
          <span>${money(local.minPrice || 0)}</span>
          <span>${local.maxPrice ? money(local.maxPrice) : 'No max'}</span>
        </div>
        <div class="range-row">
          <label class="range">
            <span>Min</span>
            <input type="range" min="0" max="${hi}" step="${Math.round(hi / 60)}" value="${local.minPrice}" data-range="minPrice" />
          </label>
          <label class="range">
            <span>Max</span>
            <input type="range" min="0" max="${hi}" step="${Math.round(hi / 60)}" value="${local.maxPrice || hi}" data-range="maxPrice" />
          </label>
        </div>
      </div>

      <div>
        <div class="label">Purpose</div>
        ${segmented('purpose', [
          { value: 'all', label: 'All' },
          { value: 'buy', label: 'Buy' },
          { value: 'rent', label: 'Rent' },
        ], local.purpose)}
      </div>

      <div>
        <div class="label">Bedrooms</div>
        <div class="stepper-row" data-stepper="beds">
          <span class="step-label">${icon.bed('style="width:15px;height:15px"')} Beds · <b data-val="beds">${local.beds || 'Any'}</b></span>
          <span class="step-ctrl">
            <button data-step="beds" data-dir="-1">${icon.minus()}</button>
            <button data-step="beds" data-dir="1">${icon.plus()}</button>
          </span>
        </div>
        <div class="stepper-row" data-stepper="baths">
          <span class="step-label">${icon.bath('style="width:15px;height:15px"')} Baths · <b data-val="baths">${local.baths || 'Any'}</b></span>
          <span class="step-ctrl">
            <button data-step="baths" data-dir="-1">${icon.minus()}</button>
            <button data-step="baths" data-dir="1">${icon.plus()}</button>
          </span>
        </div>
        <div class="stepper-row" data-stepper="parking">
          <span class="step-label">${icon.car('style="width:15px;height:15px"')} Parking · <b data-val="parking">${local.parking || 'Any'}</b></span>
          <span class="step-ctrl">
            <button data-step="parking" data-dir="-1">${icon.minus()}</button>
            <button data-step="parking" data-dir="1">${icon.plus()}</button>
          </span>
        </div>
      </div>

      <div>
        <div class="label">Township</div>
        <div class="wrap-chips">
          <button class="chip-btn${!local.township ? ' on' : ''}" data-town="">All</button>
          ${state.townships.map((t) => `<button class="chip-btn${local.township === t ? ' on' : ''}" data-town="${esc(t)}">${esc(t)}</button>`).join('')}
        </div>
      </div>

      <div>
        <div class="label">Amenities</div>
        <div class="wrap-chips">
          ${['Pool', 'Parking', 'Garden', 'Lift', 'Backup power', 'River view']
            .map(
              (a) => `<button class="chip-btn${local.amenity === a ? ' on' : ''}" data-amenity="${esc(a)}">${esc(a)}</button>`,
            )
            .join('')}
        </div>
      </div>

      <div>
        <div class="label">Sort by</div>
        <div class="wrap-chips">
          ${[
            ['recommended', 'Recommended'],
            ['price_asc', 'Price ↑'],
            ['price_desc', 'Price ↓'],
            ['area', 'Largest'],
            ['rating', 'Top rated'],
            ['yield', 'Best yield'],
          ]
            .map(([v, l]) => `<button class="chip-btn${local.sort === v ? ' on' : ''}" data-sort="${v}">${l}</button>`)
            .join('')}
        </div>
      </div>
    </div>`

  const html = sheetShell('Filters', body(), {
    full: true,
    footer: `<div class="row gap-10">
      <button class="btn btn-ghost" data-reset>Reset</button>
      <button class="btn btn-primary grow" data-apply>Show results</button>
    </div>`,
  })

  sheet(html, {
    onMount: (panel, close) => {
      const repaint = () => {
        const scroll = panel.querySelector('.sheet-body').scrollTop
        panel.querySelector('.sheet-body').innerHTML = body()
        wire()
        panel.querySelector('.sheet-body').scrollTop = scroll
      }
      const wire = () => {
        panel.querySelectorAll('[data-range]').forEach((r) =>
          r.addEventListener('input', () => {
            local[r.dataset.range] = Number(r.value)
            panel.querySelector('.sheet-body').querySelectorAll('.between span')[r.dataset.range === 'minPrice' ? 0 : 1].textContent =
              r.dataset.range === 'minPrice' ? money(Number(r.value)) : money(Number(r.value))
          }),
        )
        panel.querySelectorAll('[data-seg-item]').forEach((b) =>
          b.addEventListener('click', () => {
            local.purpose = b.dataset.value
            repaint()
          }),
        )
        panel.querySelectorAll('[data-step]').forEach((b) =>
          b.addEventListener('click', () => {
            const key = b.dataset.step
            const dir = Number(b.dataset.dir)
            const next = clamp((local[key] || 0) + dir, 0, 6)
            local[key] = next
            panel.querySelector(`[data-val="${key}"]`).textContent = next || 'Any'
          }),
        )
        panel.querySelectorAll('[data-town]').forEach((b) =>
          b.addEventListener('click', () => {
            local.township = b.dataset.town
            repaint()
          }),
        )
        panel.querySelectorAll('[data-amenity]').forEach((b) =>
          b.addEventListener('click', () => {
            local.amenity = local.amenity === b.dataset.amenity ? '' : b.dataset.amenity
            repaint()
          }),
        )
        panel.querySelectorAll('[data-sort]').forEach((b) =>
          b.addEventListener('click', () => {
            local.sort = b.dataset.sort
            repaint()
          }),
        )
      }
      wire()
      panel.querySelector('[data-reset]')?.addEventListener('click', () => {
        Object.assign(local, {
          purpose: 'all', kind: '', township: '', minPrice: 0, maxPrice: 0,
          beds: 0, baths: 0, parking: 0, amenity: '', sort: 'recommended', q: '',
        })
        repaint()
      })
      panel.querySelector('[data-apply]')?.addEventListener('click', () => {
        Object.assign(state.filters, local)
        close()
        document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
        toast(`${state.properties.filter(matchesFilters).length} parcels match`)
      })
    },
  })
}

/* ---------------- futuristic & legally valid specs dossier ----------------
   Reference: futuristic_legally_valid_property_detail_specifications_system.tsx
   Three stacked blocks — legal classification, smart specs (with ledger
   digest), and the amber legal notice. Collapsible, defaults open. */
const dossierCard = (p, parcel) => {
  const classification =
    p.legal_classification ??
    (p.land_class ? `${p.land_class}${p.parcel_no ? ` — Mapa ${esc(p.parcel_no)} linked` : ''}` : 'Residential / mixed use plot — classification pending registry review')
  const rightsScope =
    p.legal_rights_scope ??
    (p.land_rights ? `${p.land_rights} · subject to official cadastre check` : 'Owner-claimed interest · subject to official cadastre check')
  const mapaRef = parcel?.mapa_ref ?? p.parcel_no ?? '—'
  const transfers = parcel?.transfers?.length ?? 0

  const smartGrid = p.smart_grid ?? 'Smart breaker panel & solar inverter conduit ready'
  const telemetry = p.telemetry ?? 'Digital sub-metering & environmental sensors ready'
  const structure = p.structure_profile ?? `${p.area_sqft.toLocaleString()} ft² · ${isLandParcel(p) ? 'level plot' : 'reinforced frame'}`
  const ledger = p.ledger_hash ?? `XP-HSH-${(p.parcel_no ?? p.id).replace(/[^A-Za-z0-9]/g, '').slice(-8)}`

  return `
  <section class="dossier" data-dossier>
    <header class="dossier-head">
      <div class="grow">
        <span class="dossier-kicker">Futuristic &amp; Legally Valid Specs</span>
        <h3>Smart infrastructure &amp; legal classification</h3>
      </div>
      <button class="dossier-toggle" data-dossier-toggle aria-expanded="true">Hide</button>
    </header>

    <div class="dossier-body" data-dossier-body>
      <div class="dossier-block">
        <p class="dossier-label gold">Legal classification &amp; rights status</p>
        <p class="dossier-line"><b>Category:</b> ${esc(classification)}</p>
        <p class="dossier-line"><b>Rights scope:</b> ${esc(rightsScope)}</p>
        <p class="dossier-muted">
          <b>Mapa / registry ref:</b> ${esc(String(mapaRef))} · Transfers on record: ${transfers}
        </p>
      </div>

      <div class="dossier-block">
        <p class="dossier-label ok">Futuristic smart &amp; sustainable specs</p>
        <p class="dossier-line">• <b>Power &amp; grid:</b> ${esc(smartGrid)}</p>
        <p class="dossier-line">• <b>Sensors &amp; telemetry:</b> ${esc(telemetry)}</p>
        <p class="dossier-line">• <b>Structural / plot profile:</b> ${esc(structure)}</p>
        <p class="dossier-ledger">Ledger digest: ${esc(ledger)}</p>
      </div>

      <p class="legal-note">
        Legal notice: digital parcel records, smart-readiness tags, and AI valuations do not constitute an official
        government title deed, cadastral boundary survey, or guarantee of zoning conversion without statutory
        authority approval.
      </p>
    </div>
  </section>`
}

const isLandParcel = (p) => p.kind === 'land'

/* ---------------- property Q&A ----------------
   Backed by GET/POST /properties/:slug/questions */
const qaCard = (p, questions) => `
  <section class="qa-card" data-qa>
    <h4 class="qa-head">
      ${icon.chat('style="width:14px;height:14px"')}
      <span>Questions · <b data-qa-count>${questions.length}</b></span>
    </h4>
    <div class="qa-list" data-qa-list>
      ${
        questions.length
          ? questions
              .map(
                (q) => `<article class="qa-item">
                  <div class="between">
                    <span class="qa-author">${esc(q.author)}</span>
                    <span class="qa-time">${esc(elapsed(q.created_at))}</span>
                  </div>
                  <p class="qa-body">${esc(q.body)}</p>
                </article>`,
              )
              .join('')
          : `<p class="tiny" style="opacity:.65">No questions yet. Ask about the title, boundaries, or a viewing.</p>`
      }
    </div>
    <div class="qa-form">
      <input type="text" data-qa-input maxlength="500" placeholder="Ask about the title, boundaries, or viewing..." />
      <button class="btn btn-primary btn-sm" data-qa-send>Ask</button>
    </div>
  </section>`

/* ---------------- property detail ---------------- */
export const propertyDetail = async (slug) => {
  const data = await api.get(`/properties/${slug}`)
  const { property: p, agent, valuation, history, parcel, similar, related } = data
  const questions = data.questions ?? []
  const saved = state.saved.includes(p.id)
  const liked = state.liked.includes(p.id)
  const isLand = p.kind === 'land'
  const photos = (p.images?.length ? p.images : [p.hero]).filter(Boolean)

  return `
  <div class="screen" data-screen="detail">
    <div class="detail-hero">
      <img src="${esc(photos[0])}" alt="${esc(p.title)}" data-hero-img />
      <div class="detail-hero-top">
        <button class="icon-btn glass" data-back aria-label="Back">${icon.chevronLeft()}</button>
        <div class="row gap-8">
          <button class="icon-btn glass" data-share="${esc(p.slug)}" aria-label="Share">${icon.share()}</button>
          <button class="icon-btn glass" data-save="${esc(p.id)}" aria-label="Save">
            <span style="color:${saved ? 'var(--danger)' : 'currentColor'}">${saved ? icon.heartFill() : icon.heart()}</span>
          </button>
        </div>
      </div>
      <div class="detail-hero-badges">
        <span class="pill dark">${p.purpose === 'rent' ? 'For rent' : 'For sale'}</span>
        ${verifyChip(p.verify_status)}
        ${p.roi_percent ? `<span class="pill gold">${p.roi_percent}% ROI</span>` : ''}
      </div>
      <span class="pill dark" style="position:absolute;bottom:12px;right:12px" data-photo-counter>${icon.camera('style="width:12px;height:12px"')} 1/${photos.length} · ${photos.length} photos</span>
    </div>

    ${
      photos.length > 1
        ? `<div class="photo-rail" data-photo-rail>
            ${photos
              .map(
                (src, i) => `<button class="photo-thumb${i === 0 ? ' on' : ''}" data-photo="${i}" aria-label="View photo ${i + 1}">
                  <img src="${esc(src)}" alt="" />
                </button>`,
              )
              .join('')}
          </div>`
        : ''
    }

    <div class="page" style="padding-top:14px;gap:16px">
      <div>
        <div class="between" style="align-items:flex-start;gap:10px">
          <div class="grow" style="min-width:0">
            <h1 class="h1" style="font-size:21px;line-height:1.25">${esc(p.title)}</h1>
            ${p.title_mm ? `<div class="mm" style="margin-top:2px">${esc(p.title_mm)}</div>` : ''}
            <div class="tiny row gap-4" style="margin-top:6px">${icon.pin('style="width:12px;height:12px"')}${esc(p.address)}</div>
          </div>
          <div style="text-align:right;flex:none">
            <div class="price" style="font-size:20px">${priceLabel(p)}</div>
            ${p.prev_price && p.prev_price > p.price ? `<div class="tiny" style="text-decoration:line-through;opacity:.6">${money(p.prev_price)}</div>` : ''}
          </div>
        </div>
      </div>

      <div class="spec-grid">
        ${
          isLand
            ? `${statTile('Land', `${(p.land_acres ?? 0).toFixed(2)} ac`)}${statTile('Parcel', esc(p.parcel_no ?? '—'))}${statTile('Zoning', 'Residential')}`
            : `${statTile('Beds', p.beds)}${statTile('Baths', p.baths)}${statTile('Area', `${p.area_sqft.toLocaleString()} ft²`)}`
        }
        ${statTile('Parking', p.parking)}
      </div>

      <button class="value-card" data-value="${esc(p.slug)}">
        <div class="grow">
          <div class="tiny" style="color:var(--gold)">${icon.sparkles('style="width:12px;height:12px"')} AI estimate</div>
          <div class="h2" style="margin-top:3px;font-size:20px">${money(valuation.estimate)}</div>
          <div class="tiny" style="margin-top:2px">${money(valuation.low)} – ${money(valuation.high)} · ${valuation.confidence}% confidence</div>
        </div>
        <span class="chev">${icon.chevronRight()}</span>
      </button>

      <div>
        ${section('Overview')}
        <p class="body-text">${esc(p.description ?? '')}</p>
      </div>

      <div>
        ${section('Amenities')}
        <div class="wrap-chips">
          ${p.amenities.map((a) => `<span class="chip">${esc(a)}</span>`).join('')}
        </div>
      </div>

      ${
        parcel
          ? `<div>
              ${section('Parcel record', `<button class="more" data-parcel="${esc(parcel.parcel_no)}">History ${icon.chevronRight()}</button>`)}
              <div class="card" style="padding:14px">
                <div class="between">
                  <div>
                    <div class="tiny">Parcel number</div>
                    <div class="h3" style="font-family:ui-monospace,monospace;font-size:13px">${esc(parcel.parcel_no)}</div>
                  </div>
                  ${verifyChip(parcel.status)}
                </div>
                <div class="hr-soft" style="margin:11px 0"></div>
                <div class="between tiny">
                  <span>Holder</span><b>${esc(parcel.holder)} · ${esc(parcel.holder_role)}</b>
                </div>
                <div class="between tiny" style="margin-top:6px">
                  <span>Transfers on record</span><b>${parcel.transfers.length}</b>
                </div>
                <div class="between tiny" style="margin-top:6px">
                  <span>Mapa reference</span><b>${esc(parcel.mapa_ref ?? '—')}</b>
                </div>
              </div>
            </div>`
          : ''
      }

      ${
        p.fractional_units_total
          ? `<div>
              ${section('Fractional ownership')}
              <div class="card" style="padding:15px">
                <div class="between">
                  <div>
                    <div class="tiny">Per unit</div>
                    <div class="h2" style="font-size:19px">${money(p.fractional_unit_price)}</div>
                  </div>
                  <span class="pill gold">${p.roi_percent}% target yield</span>
                </div>
                <div style="margin:12px 0 6px">
                  ${progress(((p.fractional_units_sold ?? 0) / p.fractional_units_total) * 100)}
                </div>
                <div class="between tiny">
                  <span>${p.fractional_units_sold ?? 0} of ${p.fractional_units_total} units funded</span>
                  <span>${p.fractional_units_total - (p.fractional_units_sold ?? 0)} left</span>
                </div>
                <button class="btn btn-primary btn-block" style="margin-top:13px" data-fractional="${esc(p.slug)}">
                  ${icon.wallet()} Invest from ${money(p.fractional_unit_price)}
                </button>
              </div>
            </div>`
          : ''
      }

      <div>
        ${section('Location')}
        <div style="height:170px;border-radius:20px;overflow:hidden;position:relative">
          ${mapSvg([p], { dark: true, w: 400, h: 200, active: p.id })}
          <span class="pill dark" style="position:absolute;bottom:10px;left:10px">${esc(p.township ?? p.city)} · ${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}</span>
        </div>
      </div>

      ${dossierCard(p, parcel)}

      ${
        agent
          ? `<div>
              ${section('Listed by')}
              <button class="agent-card" data-agent="${esc(agent.id)}">
                <img class="avatar avatar-52" src="${esc(agent.avatar)}" alt="${esc(agent.name)}" />
                <div class="grow" style="min-width:0">
                  <div class="h3" style="font-size:14px">${esc(agent.name)}</div>
                  <div class="tiny">${esc(agent.agency)}</div>
                  <div class="row gap-8" style="margin-top:4px">
                    <span class="tiny" style="color:var(--gold);display:inline-flex;align-items:center;gap:3px">${icon.star('style="width:11px;height:11px"')}${agent.rating}</span>
                    <span class="tiny">${agent.deals} deals · ${agent.years} yrs</span>
                  </div>
                </div>
                ${icon.chevronRight('style="width:16px;height:16px;color:var(--ink-30)"')}
              </button>
            </div>`
          : ''
      }

      <button class="btn btn-ghost btn-block" data-report="${esc(p.slug)}">
        ${icon.info('style="width:15px;height:15px"')} Report a problem · မှတ်တမ်းတင်ရန်
      </button>

      ${
        parcel
          ? `<button class="parcel-ref" data-registry="${esc(parcel.parcel_no)}">
              <span class="parcel-ref-ico">${icon.layers()}</span>
              <span class="grow" style="min-width:0;text-align:left">
                <span class="parcel-ref-no">${esc(parcel.parcel_no)}</span>
                <span class="tiny" style="display:block;margin-top:2px">
                  ${esc(parcel.holder ?? '')}${parcel.holder_role ? ` · ${esc(parcel.holder_role)}` : ''} · ${esc(parcel.township ?? '')} · ${parcel.transfers.length} transfer${parcel.transfers.length === 1 ? '' : 's'}
                </span>
              </span>
              ${icon.chevronRight('style="width:16px;height:16px;color:var(--ink-30)"')}
            </button>`
          : ''
      }

      ${qaCard(p, questions)}

      ${
        related?.length
          ? `<div>
              ${section('More in this township')}
              <div class="rail tight">${related.map((r) => rowCard(r)).join('')}</div>
            </div>`
          : ''
      }
    </div>

    <div class="sticky-actions">
      <button class="icon-btn lg" data-like="${esc(p.id)}" aria-label="Like" style="color:${liked ? 'var(--danger)' : 'var(--ink-40)'}">
        ${liked ? icon.heartFill() : icon.heart()}
      </button>
      <button class="btn btn-ghost grow" data-contact="${esc(p.slug)}">${icon.phone()} Contact</button>
      <button class="btn btn-primary grow" data-schedule="${esc(p.slug)}">${icon.calendar()} Schedule tour</button>
    </div>
  </div>`
}

export const bindPropertyDetail = (root, slug) => {
  root.querySelectorAll('[data-schedule]').forEach((b) =>
    b.addEventListener('click', () => openScheduleSheet(slug)),
  )
  root.querySelectorAll('[data-contact]').forEach((b) =>
    b.addEventListener('click', () => openContactSheet(slug)),
  )
  root.querySelectorAll('[data-value]').forEach((b) =>
    b.addEventListener('click', () => openValueSheet(b.dataset.value)),
  )
  root.querySelectorAll('[data-fractional]').forEach((b) =>
    b.addEventListener('click', () => openFractionalSheet(b.dataset.fractional)),
  )
  root.querySelectorAll('[data-parcel]').forEach((b) =>
    b.addEventListener('click', () => openParcelSheet(b.dataset.parcel)),
  )
  root.querySelectorAll('[data-registry]').forEach((b) =>
    b.addEventListener('click', () => go('registry', { parcel: b.dataset.registry })),
  )
  root.querySelectorAll('[data-report]').forEach((b) =>
    b.addEventListener('click', () => openReportSheet(b.dataset.report)),
  )

  /* dossier collapse */
  const dossierBody = root.querySelector('[data-dossier-body]')
  const dossierBtn = root.querySelector('[data-dossier-toggle]')
  dossierBtn?.addEventListener('click', () => {
    const open = dossierBody.style.display !== 'none'
    dossierBody.style.display = open ? 'none' : ''
    dossierBtn.textContent = open ? 'Show' : 'Hide'
    dossierBtn.setAttribute('aria-expanded', String(!open))
  })

  /* photo carousel */
  const heroImg = root.querySelector('[data-hero-img]')
  const counter = root.querySelector('[data-photo-counter]')
  const thumbs = [...root.querySelectorAll('[data-photo]')]
  thumbs.forEach((t) =>
    t.addEventListener('click', () => {
      const i = Number(t.dataset.photo)
      const src = t.querySelector('img')?.getAttribute('src')
      if (heroImg && src) heroImg.setAttribute('src', src)
      thumbs.forEach((x) => x.classList.toggle('on', x === t))
      if (counter) {
        counter.innerHTML = `${icon.camera('style="width:12px;height:12px"')} ${i + 1}/${thumbs.length} · ${thumbs.length} photos`
      }
    }),
  )

  /* Q&A */
  const qaSend = root.querySelector('[data-qa-send]')
  const qaInput = root.querySelector('[data-qa-input]')
  const qaList = root.querySelector('[data-qa-list]')
  const qaCount = root.querySelector('[data-qa-count]')
  const submitQuestion = async () => {
    const text = (qaInput?.value ?? '').trim()
    if (!text) return
    try {
      const res = await api.post(`/properties/${slug}/questions`, { body: text })
      const q = res.question
      qaInput.value = ''
      const blank = qaList.querySelector('p.tiny')
      if (blank) blank.remove()
      qaList.insertAdjacentHTML(
        'beforeend',
        `<article class="qa-item">
          <div class="between">
            <span class="qa-author">${esc(q.author)}</span>
            <span class="qa-time">Just now</span>
          </div>
          <p class="qa-body">${esc(q.body)}</p>
        </article>`,
      )
      if (qaCount) qaCount.textContent = String(Number(qaCount.textContent) + 1)
      toast('Question posted')
    } catch (ex) {
      toast(ex.message, false)
    }
  }
  qaSend?.addEventListener('click', submitQuestion)
  qaInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitQuestion()
  })

  root.querySelectorAll('[data-like]').forEach((b) =>
    b.addEventListener('click', async () => {
      if (!state.user?.id) {
        toast('Sign in to like parcels', false)
        go('login')
        return
      }
      try {
        const res = await api.post(`/liked/${b.dataset.like}`)
        if (res.liked) state.liked = [...new Set([...state.liked, b.dataset.like])]
        else state.liked = state.liked.filter((x) => x !== b.dataset.like)
        b.style.color = res.liked ? 'var(--danger)' : 'var(--ink-40)'
        b.innerHTML = res.liked ? icon.heartFill() : icon.heart()
      } catch (ex) {
        toast(ex.message, false)
      }
    }),
  )
  root.querySelectorAll('[data-share]').forEach((b) =>
    b.addEventListener('click', async () => {
      const url = `${location.origin}/?p=${b.dataset.share}`
      try {
        if (navigator.share) await navigator.share({ title: 'XpropertyHub parcel', url })
        else {
          await navigator.clipboard.writeText(url)
          toast('Link copied')
        }
      } catch {
        toast('Link ready to copy', false)
      }
    }),
  )
}

/* ---------------- value estimate sheet ---------------- */
export const openValueSheet = async (slug) => {
  const data = await api.post('/ai/valuate', { slug })
  const { property: p, valuation, history } = data
  const values = history.values ?? []
  const prices = history.prices ?? []
  const growth = values.length >= 2
    ? ((values[values.length - 1].value - values[0].value) / values[0].value) * 100
    : 0

  sheet(
    sheetShell(
      'Estimated value',
      `<div class="stack gap-16">
        <div style="text-align:center">
          <div class="tiny">${esc(p.title)}</div>
          <div class="h-display" style="font-size:31px;margin:5px 0 2px">${money(valuation.estimate)}</div>
          <div class="tiny">Range ${money(valuation.low)} – ${money(valuation.high)}</div>
          <div class="row gap-6" style="justify-content:center;margin-top:9px">
            <span class="chip ok">${icon.verified('style="width:11px;height:11px"')}${valuation.confidence}% confidence</span>
            ${growth ? `<span class="chip ${growth >= 0 ? 'ok' : 'warn'}">${icon.trend('style="width:11px;height:11px"')}${growth >= 0 ? '+' : ''}${growth.toFixed(1)}% since 2024</span>` : ''}
          </div>
        </div>

        ${
          values.length
            ? `<div class="card" style="padding:12px 12px 6px">
                <div class="between tiny" style="margin-bottom:4px"><span>Value history</span><span>${money(values[0].value)} → ${money(values[values.length - 1].value)}</span></div>
                ${lineChart(values)}
                <div class="between tiny" style="margin-top:2px"><span>${esc(values[0].period)}</span><span>${esc(values[values.length - 1].period)}</span></div>
              </div>`
            : ''
        }

        ${
          valuation.drivers?.length
            ? `<div>
                <div class="label">What moves this estimate</div>
                <div class="stack gap-8">
                  ${valuation.drivers
                    .map(
                      (d) => `<div class="driver-row">
                        <span class="grow">${esc(d.label)}</span>
                        <b class="${d.impact >= 0 ? 'up' : 'down'}">${d.impact >= 0 ? '+' : ''}${(d.impact * 100).toFixed(1)}%</b>
                      </div>`,
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }

        ${
          prices.length
            ? `<div>
                <div class="label">Price history</div>
                <div class="table">
                  <div class="tr th"><span>Date</span><span>Event</span><span style="text-align:right">Price</span></div>
                  ${prices
                    .slice()
                    .reverse()
                    .map(
                      (r) => `<div class="tr"><span class="tiny">${datePretty(r.date)}</span><span class="tiny">${esc(r.event)}</span><span class="tiny" style="text-align:right;font-weight:700">${money(r.price)}</span></div>`,
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }

        <p class="tiny" style="line-height:1.55;opacity:.75">
          The estimate compares this parcel against ${p.township} listings of the same type and purpose, then adjusts for
          configuration, amenities, build age, verification status and rating. It is not a formal valuation.
        </p>
      </div>`,
      { footer: `<button class="btn btn-primary btn-block" data-simg>${icon.calendar()} Book a formal valuation</button>` },
    ),
    {
      onMount: (panel, close) =>
        panel.querySelector('[data-simg]')?.addEventListener('click', () => {
          close()
          toast('A surveyor will contact you to arrange a valuation')
        }),
    },
  )
}

/* ---------------- fractional sheet ---------------- */
const openFractionalSheet = (slug) => {
  const p = state.properties.find((x) => x.slug === slug)
  if (!p) return
  let units = 1
  const unit = p.fractional_unit_price ?? 0
  sheet(
    sheetShell(
      'Invest fractionally',
      `<div class="stack gap-14">
        <div class="card" style="padding:13px;display:flex;gap:11px">
          <img src="${esc(p.hero)}" alt="" style="width:64px;height:64px;border-radius:12px;object-fit:cover;flex:none" />
          <div class="grow" style="min-width:0">
            <div class="h3" style="font-size:13px">${esc(p.title)}</div>
            <div class="tiny">${esc(p.township)} · ${p.roi_percent}% target yield</div>
          </div>
        </div>
        <div class="stepper-row">
          <span class="step-label">Units</span>
          <span class="step-ctrl">
            <button data-fstep="-1">${icon.minus()}</button>
            <b data-funits style="min-width:26px;text-align:center">1</b>
            <button data-fstep="1">${icon.plus()}</button>
          </span>
        </div>
        <div class="value-line">
          <span>Total cost</span><b data-fcost>${money(unit)}</b>
        </div>
        <p class="tiny" style="line-height:1.5;opacity:.75">
          Each unit represents a proportional share of the parcel and its rental income. Demo flow — no payment is taken.
        </p>
      </div>`,
      { footer: `<button class="btn btn-primary btn-block" data-fbuy>Confirm investment</button>` },
    ),
    {
      onMount: (panel, close) => {
        const repaint = () => {
          panel.querySelector('[data-funits]').textContent = units
          panel.querySelector('[data-fcost]').textContent = money(unit * units)
        }
        panel.querySelectorAll('[data-fstep]').forEach((b) =>
          b.addEventListener('click', () => {
            units = clamp(units + Number(b.dataset.fstep), 1, 50)
            repaint()
          }),
        )
        panel.querySelector('[data-fbuy]').addEventListener('click', async () => {
          try {
            await api.post(`/fractional/${slug}`, { units })
            close()
            toast(`${units} unit${units > 1 ? 's' : ''} reserved`)
          } catch (ex) {
            toast(ex.message, false)
          }
        })
      },
    },
  )
}

/* ---------------- parcel history sheet ---------------- */
const openParcelSheet = async (parcelNo) => {
  const parcel = await api.get(`/parcels/${parcelNo}`)
  sheet(
    sheetShell(
      'Parcel history',
      `<div class="stack gap-14">
        <div class="card" style="padding:14px">
          <div class="tiny">Parcel</div>
          <div class="h3" style="font-family:ui-monospace,monospace;font-size:14px">${esc(parcel.parcel_no)}</div>
          <div class="tiny" style="margin-top:3px">${esc(parcel.title)} · ${esc(parcel.township)}</div>
          <div class="row gap-6" style="margin-top:9px">${verifyChip(parcel.status)}<span class="chip">${(parcel.acres ?? 0).toFixed(2)} acres</span></div>
        </div>
        <div>
          <div class="label">Transfers on record</div>
          <div class="timeline">
            ${parcel.transfers
              .map(
                (t) => `<div class="tl-item">
                  <span class="tl-dot"></span>
                  <div class="grow">
                    <div class="tiny" style="font-weight:700">${datePretty(t.event_date)}</div>
                    <div class="tiny" style="margin-top:2px">${esc(t.from_holder)} → ${esc(t.to_holder)}</div>
                    <div class="tiny" style="opacity:.65;margin-top:1px">${esc(t.note ?? '')}${t.amount ? ` · ${money(t.amount)}` : ''}</div>
                  </div>
                </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>`,
      { subtitle: `${parcel.transfers.length} verified transfers` },
    ),
  )
}

/* ---------------- schedule tour ---------------- */
export const openScheduleSheet = (slug, tour = null) => {
  const p = state.properties.find((x) => x.slug === slug)
  if (!p) return
  const days = Array.from({ length: 10 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i + 1)
    return d
  })
  const slots = ['09:00', '10:00', '11:30', '14:00', '15:30', '17:00']
  let dayIdx = 0
  let slot = '10:00'
  let mode = tour?.mode ?? 'in_person'

  const body = () => `
    <div class="stack gap-16">
      <div class="card" style="padding:11px;display:flex;gap:10px">
        <img src="${esc(p.hero)}" alt="" style="width:58px;height:58px;border-radius:11px;object-fit:cover;flex:none" />
        <div class="grow" style="min-width:0">
          <div class="h3" style="font-size:12.5px">${esc(p.title)}</div>
          <div class="tiny">${esc(p.township)} · ${priceLabel(p)}</div>
        </div>
      </div>

      <div>
        <div class="label">Tour type</div>
        <div class="segmented">
          <button class="seg${mode === 'in_person' ? ' on' : ''}" data-mode="in_person">${icon.pin('style="width:13px;height:13px"')} In person</button>
          <button class="seg${mode === 'video' ? ' on' : ''}" data-mode="video">${icon.reel('style="width:13px;height:13px"')} Video chat</button>
        </div>
      </div>

      <div>
        <div class="label">Pick a day</div>
        <div class="date-strip">
          ${days
            .map((d, i) => {
              const on = i === dayIdx
              return `<button class="date-chip${on ? ' on' : ''}" data-day="${i}">
                <span>${d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                <b>${d.getDate()}</b>
                <i>${d.toLocaleDateString('en-GB', { month: 'short' })}</i>
              </button>`
            })
            .join('')}
        </div>
      </div>

      <div>
        <div class="label">Available times</div>
        <div class="slot-grid">
          ${slots
            .map(
              (s) => `<button class="time-chip${s === slot ? ' on' : ''}" data-slot="${s}">${timePretty(s)}</button>`,
            )
            .join('')}
        </div>
      </div>

      <div class="stack gap-10">
        <label class="field"><span>Your name</span><input name="name" type="text" value="${esc(state.user?.name ?? '')}" placeholder="Full name" /></label>
        <label class="field"><span>Phone</span><input name="phone" type="tel" placeholder="+95 9 ..." /></label>
      </div>
    </div>`

  sheet(
    sheetShell('Schedule a tour', body(), {
      full: true,
      footer: `<button class="btn btn-primary btn-block" data-confirm>${tour ? 'Reschedule tour' : 'Request tour'}</button>`,
    }),
    {
      onMount: (panel, close) => {
        const repaint = () => {
          panel.querySelector('.sheet-body').innerHTML = body()
          wire()
        }
        const wire = () => {
          panel.querySelectorAll('[data-mode]').forEach((b) =>
            b.addEventListener('click', () => {
              mode = b.dataset.mode
              repaint()
            }),
          )
          panel.querySelectorAll('[data-day]').forEach((b) =>
            b.addEventListener('click', () => {
              dayIdx = Number(b.dataset.day)
              repaint()
            }),
          )
          panel.querySelectorAll('[data-slot]').forEach((b) =>
            b.addEventListener('click', () => {
              slot = b.dataset.slot
              repaint()
            }),
          )
          panel.querySelector('[data-confirm]').addEventListener('click', async () => {
            const name = panel.querySelector('input[name=name]').value.trim()
            const phone = panel.querySelector('input[name=phone]').value.trim()
            if (!state.user?.id) {
              close()
              toast('Sign in to book a tour', false)
              go('login')
              return
            }
            const date = days[dayIdx].toISOString().slice(0, 10)
            try {
              if (tour) {
                await api.patch(`/tours/${tour.id}`, { date, time: slot })
                toast('Tour rescheduled')
              } else {
                await api.post('/tours', {
                  propertyId: p.id, mode, date, time: slot, name, phone,
                })
                toast('Tour requested — track it in Saved')
              }
              const fresh = await api.get('/tours').catch(() => ({ results: state.tours }))
              state.tours = fresh.results
              close()
              document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
            } catch (ex) {
              toast(ex.message, false)
            }
          })
        }
        wire()
      },
    },
  )
}

/* ---------------- contact agent ---------------- */
export const openContactSheet = (slug) => {
  const p = state.properties.find((x) => x.slug === slug)
  if (!p) return
  sheet(
    sheetShell(
      'Contact agent',
      `<div class="stack gap-14">
        <div class="card" style="padding:13px;display:flex;gap:11px">
          <img src="${esc(p.hero)}" alt="" style="width:58px;height:58px;border-radius:11px;object-fit:cover;flex:none" />
          <div class="grow" style="min-width:0">
            <div class="h3" style="font-size:12.5px">${esc(p.title)}</div>
            <div class="tiny">${esc(p.township)} · ${priceLabel(p)}</div>
          </div>
        </div>
        <button class="list-row" data-contact-act="call">
          <span class="ico">${icon.phone()}</span>
          <span class="grow"><span class="h3" style="display:block;font-size:13.5px">Call</span><span class="tiny">Speak to ${esc(p.poster_name ?? 'the agent')}</span></span>
          ${icon.chevronRight('style="width:16px;height:16px;color:var(--ink-30)"')}
        </button>
        <button class="list-row" data-contact-act="message">
          <span class="ico">${icon.chat()}</span>
          <span class="grow"><span class="h3" style="display:block;font-size:13.5px">Message</span><span class="tiny">Ask about the parcel or book a viewing</span></span>
          ${icon.chevronRight('style="width:16px;height:16px;color:var(--ink-30)"')}
        </button>
        <button class="list-row" data-contact-act="email">
          <span class="ico">${icon.mail()}</span>
          <span class="grow"><span class="h3" style="display:block;font-size:13.5px">Email</span><span class="tiny">Request documents and the survey report</span></span>
          ${icon.chevronRight('style="width:16px;height:16px;color:var(--ink-30)"')}
        </button>
      </div>`,
    ),
    {
      onMount: (panel, close) => {
        panel.querySelectorAll('[data-contact-act]').forEach((b) =>
          b.addEventListener('click', () => {
            const act = b.dataset.contactAct
            close()
            if (act === 'message') go('queries')
            else toast(act === 'call' ? `Calling ${p.poster_name ?? 'agent'}…` : 'Email draft opened')
          }),
        )
      },
    },
  )
}

/* ---------------- report a problem ----------------
   Reasons match the reference app exactly (Myanmar copy). */
export const REPORT_REASONS = [
  'ဈေးနှုန်း မှားယွင်းသည်',
  'ရောင်းပြီး / ငှားပြီး ဖြစ်နေသည်',
  'ပုံများ လိမ်လည်သည်',
  'ထပ်နေသော စာရင်း',
  'ပိုင်ဆိုင်မှု သံသယ ရှိသည်',
  'အတည်ပြုစစ်ဆေးရန် တောင်းဆိုသည်',
]

export const openReportSheet = (slug) => {
  const p = state.properties.find((x) => x.slug === slug)
  let reason = ''

  const body = () => `
    <div class="stack gap-14">
      <div class="card" style="padding:12px">
        <div class="tiny" style="font-weight:700">${esc(p?.title ?? 'This listing')}</div>
        <div class="tiny" style="opacity:.7;margin-top:2px">Reports go to the verification team. False reports are reviewed too.</div>
      </div>

      <div>
        <div class="label">What is wrong?</div>
        <div class="choice-list">
          ${REPORT_REASONS.map(
            (r) => `<button class="choice-card tight${reason === r ? ' on' : ''}" data-report-reason="${esc(r)}">
              <span class="grow" style="text-align:left"><b class="mm" style="font-size:12.5px">${esc(r)}</b></span>
              <span class="radio-dot"></span>
            </button>`,
          ).join('')}
        </div>
      </div>

      <label class="field">
        <span>Anything else (optional)</span>
        <textarea name="detail" rows="3" placeholder="Add the details that help us check this listing…"></textarea>
      </label>

      <div class="note-box warn">
        ${icon.info('style="width:13px;height:13px"')}
        <span>Reporting never deletes or changes the listing. A moderator reviews the record and only then updates its status.</span>
      </div>
    </div>`

  sheet(
    sheetShell('Report a problem', body(), {
      full: true,
      subtitle: 'မှတ်တမ်းတင်ရန်',
      footer: `<button class="btn btn-primary btn-block" data-report-send>Send report</button>`,
    }),
    {
      onMount: (panel, close) => {
        const repaint = () => {
          panel.querySelector('.sheet-body').innerHTML = body()
          wire()
        }
        const wire = () => {
          panel.querySelectorAll('[data-report-reason]').forEach((b) =>
            b.addEventListener('click', () => {
              reason = b.dataset.reportReason
              repaint()
            }),
          )
        }
        wire()
        panel.querySelector('[data-report-send]').addEventListener('click', async () => {
          if (!reason) {
            toast('Choose what is wrong first', false)
            return
          }
          if (!state.user?.id) {
            close()
            toast('Sign in to send a report', false)
            go('login')
            return
          }
          const detail = panel.querySelector('textarea[name=detail]')?.value?.trim() ?? ''
          try {
            await api.post('/reports', {
              issue: reason,
              category: 'listing',
              location: p?.township ?? 'Mandalay',
              propertyId: p?.id,
              note: detail,
            })
            close()
            toast('Report logged — the verification team will review it')
            state.reports = [...(state.reports ?? []), { issue: reason }]
          } catch (ex) {
            toast(ex.message, false)
          }
        })
      },
    },
  )
}
