/* ==========================================================
   EstateIQ — saved, compare, tours, tour status, cancel
   ========================================================== */
import { icon, esc, priceLabel, state, api, go, toast, sheet, sheetShell, compact, datePretty } from './core.js'
import { propertyCard, section, tabBar, topBar, emptyState } from './components.js'

let savedTab = 'saved'

export const saved = () => {
  const savedItems = state.properties.filter((p) => state.saved.includes(p.id))
  const tours = state.tours

  return `
  <div class="screen" data-screen="saved">
    <div class="aura"></div>
    <div class="statusbar"><span>9:41</span><span class="sb-right">•••</span></div>

    <div class="page" style="padding-top:6px;gap:16px">
      <header class="between">
        <div>
          <div class="tiny" style="color:var(--ink-40)">Your collection</div>
          <h1 class="h1" style="font-size:24px">Saved & Tours</h1>
        </div>
        <button class="icon-btn" data-compare-start aria-label="Compare homes">${icon.compare()}</button>
      </header>

      <div class="tabs">
        <button class="tab-item${savedTab === 'saved' ? ' on' : ''}" data-saved-tab="saved">Saved (${savedItems.length})</button>
        <button class="tab-item${savedTab === 'tours' ? ' on' : ''}" data-saved-tab="tours">Tours (${tours.length})</button>
      </div>

      ${
        savedTab === 'saved'
          ? savedItems.length
            ? `<div class="stack gap-12">
                 ${savedItems
                   .map(
                     (p) => `<div style="position:relative">
                        ${propertyCard(p)}
                        <button class="btn btn-ghost btn-xs" data-schedule="${esc(p.slug)}"
                          style="position:absolute;right:12px;bottom:12px;z-index:3;background:rgba(255,255,255,.94)">Schedule tour</button>
                      </div>`,
                   )
                   .join('')}
               </div>
               <button class="btn btn-ghost btn-block" data-compare-start style="margin-top:2px">${icon.compare('style="width:16px;height:16px"')} Compare saved homes</button>`
            : emptyState('Nothing saved yet', 'Tap the heart on any listing to keep it here.', `<button class="btn btn-primary btn-sm" data-nav="explore">Browse homes</button>`)
          : tours.length
            ? `<div class="stack gap-12">${tours.map(tourCard).join('')}</div>`
            : emptyState('No tours booked', 'Open any listing and tap Schedule tour to pick a day and time.', `<button class="btn btn-primary btn-sm" data-nav="explore">Find a home</button>`)
      }
    </div>
    ${tabBar('saved')}
  </div>`
}

const tourCard = (t) => {
  const statusMap = {
    pending: { label: 'Pending', cls: 'amber' },
    confirmed: { label: 'Confirmed', cls: 'green' },
    cancelled: { label: 'Cancelled', cls: 'red' },
    rescheduled: { label: 'Rescheduled', cls: 'violet' },
  }
  const s = statusMap[t.status] ?? statusMap.pending
  return `
  <article class="card" style="overflow:hidden">
    <button class="thumb" data-slug="${esc(t.slug)}" style="display:block;width:100%;aspect-ratio:2/.92;position:relative;background:#ddd">
      <img src="${esc(t.hero)}" alt="${esc(t.title)}" style="width:100%;height:100%;object-fit:cover" loading="lazy" />
      <span class="pill ${s.cls}" style="position:absolute;top:10px;left:10px">${esc(s.label)} · ${esc(datePretty(t.tour_date))}</span>
      <span class="icon-btn sm" style="position:absolute;top:8px;right:8px;color:#ef4444">${icon.heartFill()}</span>
    </button>
    <div style="padding:13px 15px 15px">
      <div class="between gap-8" style="align-items:flex-start">
        <div class="grow">
          <div class="price" style="font-size:16px">${priceLabel({ price: t.price, price_unit: t.price_unit })}</div>
          <div class="tiny truncate" style="margin-top:2px">${esc(t.address)}</div>
        </div>
        <span class="pill">${t.mode === 'video' ? 'Video chat' : 'In person'}</span>
      </div>
      <div class="specs" style="margin-top:9px">
        <span class="spec">${icon.bath()}${t.baths} baths</span>
        <span class="spec">${icon.bed()}${t.beds} beds</span>
        <span class="spec">${icon.area()}${t.area_sqft.toLocaleString()} sqft</span>
      </div>
      <div class="row gap-10" style="margin-top:12px">
        <button class="btn btn-ghost btn-sm" data-tour-status="${esc(t.id)}" style="flex:1">View tour status</button>
        <button class="btn btn-primary btn-sm" data-tour-open="${esc(t.id)}" style="flex:none;width:44px;padding:0">${icon.arrowRight()}</button>
      </div>
    </div>
  </article>`
}

export const bindSaved = (root) => {
  root.querySelectorAll('[data-saved-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      savedTab = b.dataset.savedTab
      document.dispatchEvent(new CustomEvent('refresh'))
    }),
  )
  root.querySelectorAll('[data-tour-status],[data-tour-open]').forEach((b) =>
    b.addEventListener('click', () => openTourStatus(b.dataset.tourStatus ?? b.dataset.tourOpen)),
  )
  root.querySelector('[data-compare-start]')?.addEventListener('click', openComparePicker)
}

/* ---------------- tour status ---------------- */
export const openTourStatus = (id) => {
  const t = state.tours.find((x) => x.id === id)
  if (!t) return
  const steps = ['pending', 'confirmed']
  const idx = t.status === 'confirmed' ? 2 : t.status === 'cancelled' ? 0 : 1
  const body = `
    <div class="hero-shot" style="height:220px;border-radius:20px;overflow:hidden;margin-bottom:16px">
      <img src="${esc(t.hero)}" alt="${esc(t.title)}" style="width:100%;height:100%;object-fit:cover" />
    </div>

    <div class="dark-card" style="padding:18px;margin-bottom:14px">
      <div class="stepper" style="margin-bottom:20px">
        ${['Pending', 'Paired', 'Confirmed']
          .map(
            (label, i) => `
          <div class="node ${i + 1 < idx ? 'done' : ''} ${i + 1 === idx ? 'now' : ''}">
            <div class="bubble">${i + 1 < idx ? icon.check('style="width:14px;height:14px"') : i + 1}</div>
            <div class="lbl">${label}</div>
          </div>
          ${i < 2 ? '<div class="track"></div>' : ''}`,
          )
          .join('')}
      </div>
      <div class="between" style="align-items:flex-start;gap:12px">
        <div>
          <div class="h3" style="color:#fff">${esc(datePretty(t.tour_date))}</div>
          <div class="tiny" style="margin-top:2px">${esc(t.tour_time)} · ${t.mode === 'video' ? 'Video chat' : 'In person'}</div>
        </div>
        <button class="btn btn-white btn-xs" data-resched>Reschedule</button>
      </div>
      <div class="hr-soft" style="background:rgba(255,255,255,.12);margin:14px 0"></div>
      <div class="specs">
        <span class="spec" style="color:rgba(255,255,255,.85)">${icon.bath()}${t.baths} baths</span>
        <span class="spec" style="color:rgba(255,255,255,.85)">${icon.bed()}${t.beds} beds</span>
        <span class="spec" style="color:rgba(255,255,255,.85)">${icon.area()}${t.area_sqft.toLocaleString()} sqft</span>
      </div>
      <div class="h3" style="margin:14px 0 3px;color:#fff">${esc(t.address)}</div>
      <div class="tiny">${esc(t.city)}</div>
    </div>

    <div class="card" style="overflow:hidden;margin-bottom:14px">
      <div style="height:190px;position:relative">
        ${mapMini(t)}
        <div style="position:absolute;bottom:12px;left:12px;display:flex;gap:8px">
          <button class="btn btn-white btn-xs" data-directions>Directions</button>
          <button class="btn btn-white btn-xs" data-streetview>Street view</button>
        </div>
      </div>
    </div>

    <div class="stack gap-10">
      <div class="list-row">
        <span class="ico">${icon.calendar()}</span>
        <div class="grow"><div class="h3" style="font-size:14px">${esc(datePretty(t.tour_date))}</div><div class="tiny">${esc(t.tour_time)}</div></div>
      </div>
      <div class="list-row">
        <span class="ico violet">${icon.phone()}</span>
        <div class="grow"><div class="h3" style="font-size:14px">${esc(t.contact_name || 'Agent will call you')}</div><div class="tiny">${esc(t.contact_phone || 'Contact details confirmed after pairing')}</div></div>
      </div>
    </div>`

  const footer = `<button class="btn btn-ghost btn-block" data-cancel-tour style="color:var(--red)">Cancel tour</button>`

  sheet(sheetShell('Tour status', body, { footer }), {
    onMount: (panel, close) => {
      panel.querySelector('[data-resched]')?.addEventListener('click', () => {
        close()
        setTimeout(() => openReschedule(t), 320)
      })
      panel.querySelector('[data-cancel-tour]')?.addEventListener('click', () => {
        close()
        setTimeout(() => openCancelTour(t), 320)
      })
      panel.querySelector('[data-directions]')?.addEventListener('click', () => toast('Opening directions…'))
      panel.querySelector('[data-streetview]')?.addEventListener('click', () => toast('Street view unavailable in demo'))
    },
  })
}

const mapMini = (t) => `
  <div class="map-wrap tall" data-mini-map>
    <div class="map-canvas" style="width:100%;height:100%;background:
      repeating-linear-gradient(38deg, #1a1f27 0 2px, transparent 2px 46px),
      repeating-linear-gradient(-52deg, #1a1f27 0 2px, transparent 2px 62px),
      radial-gradient(circle at 50% 45%, #232a35 0%, #10141a 75%)"></div>
    <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)">
      <span style="width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid #2563eb;display:block;box-shadow:0 0 0 8px rgba(37,99,235,.22)"></span>
    </div>
    <div style="position:absolute;inset:0;display:grid;place-items:center;color:rgba(255,255,255,.18);font-size:11px;font-weight:700;letter-spacing:.14em">WOODHAVEN</div>
  </div>`

export const openReschedule = (t) => {
  const today = new Date()
  const days = Array.from({ length: 10 }, (_, i) => {
    const d = new Date(today.getTime() + i * 86400000)
    return { iso: d.toISOString().slice(0, 10), day: d.getDate(), weekday: d.toLocaleDateString('en-US', { weekday: 'short' }) }
  })
  const sel = { date: t.tour_date, time: t.tour_time }
  const slots = ['11:00 am', '11:30 am', '12:00 pm', '12:30 pm', '06:00 pm', '07:30 pm']

  sheet(
    sheetShell('Reschedule tour', `
      <div class="cal-strip" data-cal style="margin-bottom:16px">
        ${days.map((d) => `<button class="cal-day${d.iso === sel.date ? ' on' : ''}" data-date="${d.iso}"><span class="d">${d.day}</span><span class="w">${d.weekday}</span></button>`).join('')}
      </div>
      <div class="time-grid" data-times>
        ${slots.map((s) => `<button class="time-chip${s === sel.time ? ' on' : ''}" data-time="${s}">${s}</button>`).join('')}
      </div>`, { footer: `<button class="btn btn-primary btn-block" data-save-resched>Confirm new time</button>` }),
    {
      onMount: (panel, close) => {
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
        panel.querySelector('[data-save-resched]')?.addEventListener('click', async () => {
          try {
            await api.patch(`/tours/${t.id}`, { date: sel.date, time: sel.time, note: 'Rescheduled by guest' })
            const data = await api.get('/tours')
            state.tours = data.results
            close()
            toast('Tour rescheduled')
            document.dispatchEvent(new CustomEvent('refresh'))
          } catch (ex) {
            toast(ex.message, false)
          }
        })
      },
    },
  )
}

const CANCEL_REASONS = [
  'I have a scheduling conflict',
  'I have my own agent',
  "I'm no longer interested",
  'I saw this home at an open house',
  'Other',
]

export const openCancelTour = (t) => {
  let reason = CANCEL_REASONS[0]
  const body = `
    <div style="display:flex;justify-content:center;margin:6px 0 18px">
      <svg viewBox="0 0 200 150" style="width:220px">
        <rect x="18" y="78" width="88" height="52" rx="10" fill="#f8d7d7"/>
        <path d="M18 80 62 44l44 36Z" fill="#f3b4b4"/>
        <rect x="100" y="66" width="82" height="64" rx="10" fill="#ef8f8f"/>
        <path d="M100 68 141 36l41 32Z" fill="#e27373"/>
        <rect x="150" y="98" width="22" height="32" rx="4" fill="#d95f5f"/>
        <rect x="38" y="96" width="24" height="20" rx="3" fill="#fff"/>
        <rect x="76" y="96" width="24" height="20" rx="3" fill="#fff"/>
        <circle cx="142" cy="18" r="15" fill="#ef4444"/>
        <path d="M136 12l12 12M148 12l-12 12" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="52" cy="24" r="16" fill="#fbe0cf"/>
        <circle cx="150" cy="26" r="16" fill="#dfe9ff"/>
      </svg>
    </div>
    <h3 class="h2" style="font-size:19px;margin-bottom:14px">Please let us know why you're canceling</h3>
    <div class="stack gap-8" data-reasons>
      ${CANCEL_REASONS.map(
        (r, i) => `<button class="radio-row${i === 0 ? ' on' : ''}" data-reason="${esc(r)}">
          <span>${esc(r)}</span><span class="radio"></span>
        </button>`,
      ).join('')}
    </div>`

  sheet(
    sheetShell('Cancel tour', body, { footer: `<button class="btn btn-danger btn-block" data-confirm-cancel>Cancel tour</button>` }),
    {
      onMount: (panel, close) => {
        panel.querySelectorAll('[data-reason]').forEach((b) =>
          b.addEventListener('click', () => {
            reason = b.dataset.reason
            panel.querySelectorAll('[data-reason]').forEach((x) => x.classList.toggle('on', x === b))
          }),
        )
        panel.querySelector('[data-confirm-cancel]')?.addEventListener('click', async () => {
          try {
            await api.patch(`/tours/${t.id}`, { status: 'cancelled', note: reason })
            const data = await api.get('/tours')
            state.tours = data.results
            close()
            toast('Tour cancelled')
            document.dispatchEvent(new CustomEvent('refresh'))
          } catch (ex) {
            toast(ex.message, false)
          }
        })
      },
    },
  )
}

/* ---------------- compare ---------------- */
export const openComparePicker = () => {
  const items = state.properties.filter((p) => state.saved.includes(p.id))
  if (items.length < 2) {
    if (state.properties.length >= 2) {
      toast('Save at least 2 homes to compare', false)
      sheet(
        sheetShell('Pick homes to compare', comparePickerBody(state.properties.slice(0, 6))),
        { onMount: (panel, close) => bindComparePicker(panel, close) },
      )
      return
    }
    toast('Not enough homes to compare', false)
    return
  }
  sheet(sheetShell('Compare homes', comparePickerBody(items)), {
    onMount: (panel, close) => bindComparePicker(panel, close),
  })
}

const comparePickerBody = (items) => `
  <p class="tiny" style="margin-bottom:14px">Select any two homes to see price, size and running costs side by side.</p>
  <div class="stack gap-10" data-pick-list>
    ${items
      .map(
        (p) => `<button class="list-row" data-pick="${esc(p.slug)}" data-id="${esc(p.id)}" style="box-shadow:inset 0 0 0 1px var(--line)">
          <img src="${esc(p.hero)}" alt="" style="width:56px;height:56px;border-radius:12px;object-fit:cover;flex:none" loading="lazy" />
          <span class="grow">
            <span class="h3 truncate" style="display:block;font-size:13.5px">${esc(p.title)}</span>
            <span class="tiny">${priceLabel(p)} · ${p.beds} bed · ${esc(p.city)}</span>
          </span>
          <span class="check" style="width:22px;height:22px;border-radius:7px;box-shadow:inset 0 0 0 1.6px var(--ink-25);display:grid;place-items:center;color:transparent;flex:none">${icon.check('style="width:14px;height:14px"')}</span>
        </button>`,
      )
      .join('')}
  </div>
  <div style="margin-top:16px">
    <button class="btn btn-primary btn-block" data-do-compare disabled>Compare</button>
  </div>`

const bindComparePicker = (panel, close) => {
  const picked = new Set()
  const btn = panel.querySelector('[data-do-compare]')
  panel.querySelectorAll('[data-pick]').forEach((b) =>
    b.addEventListener('click', () => {
      const slug = b.dataset.pick
      const check = b.querySelector('.check')
      if (picked.has(slug)) {
        picked.delete(slug)
        check.style.background = 'transparent'
        check.style.color = 'transparent'
        check.style.boxShadow = 'inset 0 0 0 1.6px var(--ink-25)'
      } else {
        if (picked.size >= 2) {
          toast('Pick only two homes', false)
          return
        }
        picked.add(slug)
        check.style.background = 'var(--ink)'
        check.style.color = '#fff'
        check.style.boxShadow = 'none'
      }
      btn.disabled = picked.size !== 2
      btn.textContent = picked.size === 2 ? 'Compare 2 homes' : `Compare${picked.size ? ` (${picked.size})` : ''}`
    }),
  )
  btn?.addEventListener('click', async () => {
    close()
    await openCompare([...picked])
  })
}

export const openCompare = async (slugs) => {
  const data = await api.post('/compare', { slugs })
  const [a, b] = data.items
  if (!a || !b) return
  const row = (label, va, vb, highlight = false) => `
    <tr>
      <td>${esc(label)}</td>
      <td style="${highlight ? 'font-weight:750' : ''}">${va}</td>
      <td style="${highlight ? 'font-weight:750' : ''}">${vb}</td>
    </tr>`

  const body = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
      ${[a, b]
        .map(
          (p) => `<button data-slug="${esc(p.slug)}" style="text-align:left">
            <img src="${esc(p.hero)}" alt="${esc(p.title)}" style="width:100%;aspect-ratio:1/.82;object-fit:cover;border-radius:14px" loading="lazy" />
            <div class="tiny strong truncate" style="margin-top:8px">${esc(p.title)}</div>
            <div class="price" style="font-size:14px">${priceLabel(p)}</div>
            <div class="tiny" style="color:var(--ink-40)">${esc(p.city)}</div>
          </button>`,
        )
        .join('')}
    </div>

    <table class="cmp-table">
      <tbody>
        ${row('Price', `${moneyFull(a.price, a.price_unit)}`, `${moneyFull(b.price, b.price_unit)}`, true)}
        ${row('Purpose', a.purpose === 'rent' ? 'For rent' : 'For sale', b.purpose === 'rent' ? 'For rent' : 'For sale')}
        ${row('Type', cap(a.kind), cap(b.kind))}
        ${row('Beds', a.beds, b.beds)}
        ${row('Baths', a.baths, b.baths)}
        ${row('Parking', a.parking, b.parking)}
        ${row('Area', `${a.area_sqft.toLocaleString()} sqft`, `${b.area_sqft.toLocaleString()} sqft`)}
        ${row('Price / sqft', compact(a.pricePerSqft), compact(b.pricePerSqft))}
        ${row('AI estimate', compact(a.valuation.estimate), compact(b.valuation.estimate))}
        ${row('Year built', a.year_built ?? '—', b.year_built ?? '—')}
        ${row('Rating', `${a.rating} (${a.reviews_count})`, `${b.rating} (${b.reviews_count})`)}
        ${row('Amenities', a.amenities.length, b.amenities.length)}
      </tbody>
    </table>

    <div class="card" style="padding:15px;margin-top:16px">
      <div class="h3" style="margin-bottom:8px">${icon.sparkles('style="width:15px;height:15px;vertical-align:-2px"')} AI verdict</div>
      <p class="tiny" style="line-height:1.6">${verdict(a, b)}</p>
    </div>`

  sheet(sheetShell('Detail comparison', body), {})
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const moneyFull = (n, unit) => `${'$' + n.toLocaleString('en-US')}${unit === 'month' ? '/mo' : ''}`

const verdict = (a, b) => {
  const cheaper = a.price < b.price ? a : b
  const bigger = a.area_sqft > b.area_sqft ? a : b
  const betterValue = a.pricePerSqft < b.pricePerSqft ? a : b
  const parts = []
  parts.push(`${cheaper.title} is ${compact(Math.abs(a.price - b.price))} cheaper.`)
  if (bigger.id !== cheaper.id) parts.push(`${bigger.title} gives you ${Math.abs(a.area_sqft - b.area_sqft).toLocaleString()} sqft more space.`)
  parts.push(`On price per square foot, ${betterValue.title} is the better value at ${compact(Math.min(a.pricePerSqft, b.pricePerSqft))}/sqft.`)
  return esc(parts.join(' '))
}

/* ---------------- tours screen alias ---------------- */
export const toursScreen = () => saved()
