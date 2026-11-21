/* ==========================================================
   XpropertyHub — Dashboard, saved, tours, compare
   ========================================================== */
import {
  icon, esc, state, api, go, toast, sheet, sheetShell, money, priceLabel, fullKyat,
  datePretty, timePretty, clamp, compact,
} from './core.js'
import {
  topBar, tabBar, section, emptyState, statTile, propertyCard, rowCard, progress,
  stepper, radioGroup, verifyChip, lineChart, segmented,
} from './components.js'

let dashTab = 'Overview'
const TABS = ['Overview', 'Saved', 'Tours', 'Fractional', 'Parcels']

const myListings = () => {
  const name = state.user?.name
  return state.properties.filter((p) => name && p.poster_name === name)
}
const savedList = () => state.properties.filter((p) => state.saved.includes(p.id))
const likedList = () => state.properties.filter((p) => state.liked.includes(p.id))
const fractionalValue = () =>
  (state.fractional ?? []).reduce((s, f) => s + f.units * f.unit_price, 0)

export const dashboard = () => {
  const u = state.user
  const portfolio = fractionalValue()
  const mine = myListings()

  return `
  <div class="screen" data-screen="dashboard">
    <div class="aura"></div>
    <div class="page" style="padding-top:10px;gap:15px">
      <header class="row gap-12">
        <img class="avatar avatar-52" src="${esc(u?.avatar || '/static/img/agent-3.webp')}" alt="Your profile" />
        <div class="grow" style="min-width:0">
          <div class="h2" style="font-size:16px">${esc(u?.name ?? 'Guest')} ${u ? icon.verified('style="width:14px;height:14px;color:var(--gold);display:inline-block;vertical-align:-2px"') : ''}</div>
          <div class="tiny">${esc(u?.role === 'owner' ? 'Parcel owner' : u?.role === 'agent' ? 'Agent' : 'Buyer')} · ${esc(u?.township ?? 'Mandalay')} · Level ${u?.level ?? 1}</div>
        </div>
        <button class="icon-btn" data-settings aria-label="Settings">${icon.settings('style="width:18px;height:18px"')}</button>
      </header>

      <div class="portfolio-card">
        <div class="between">
          <div>
            <div class="tiny" style="color:var(--gold)">Portfolio value</div>
            <div class="h-display" style="font-size:26px;color:#fff;margin-top:2px">${money(portfolio || 46500000)}</div>
            <div class="tiny" style="color:rgba(255,255,255,.55);margin-top:2px">
              ${icon.trend('style="width:11px;height:11px"')} +6.4% YTD · ${(state.fractional ?? []).length} positions
            </div>
          </div>
          <span class="chip gold">${icon.verified('style="width:10px;height:10px"')}Verified</span>
        </div>
        <div class="portfolio-stats">
          <div><b>${mine.length}</b><span>my listings</span></div>
          <div><b>${state.saved.length}</b><span>saved</span></div>
          <div><b>${(state.fractional ?? []).length}</b><span>fractional</span></div>
          <div><b>${(state.parcels ?? []).length}</b><span>parcels</span></div>
        </div>
      </div>

      <div class="quick-row">
        ${[
          { k: 'newlisting', l: 'New listing', g: 'plusCircle' },
          { k: 'tours', l: 'Tour reels', g: 'reel' },
          { k: 'verifications', l: 'Verify', g: 'shield' },
          { k: 'ai', l: 'Ask AI', g: 'sparkles' },
        ]
          .map(
            (q) => `<button class="quick" data-nav="${q.k}">
              <span class="ico">${icon[q.g]('style="width:17px;height:17px"')}</span>
              <span>${q.l}</span>
            </button>`,
          )
          .join('')}
      </div>

      <div class="seg-row scroll">
        ${TABS.map((t) => `<button class="seg-tab${dashTab === t ? ' on' : ''}" data-dash-tab="${t}">${t}${
          t === 'Saved' && state.saved.length ? ` ${state.saved.length}` : ''
        }${t === 'Tours' && state.tours.length ? ` ${state.tours.length}` : ''}</button>`).join('')}
      </div>

      ${dashContent()}
    </div>
    ${tabBar('dashboard')}
  </div>`
}

const dashContent = () => {
  if (dashTab === 'Overview') {
    const liked = likedList()
    return `
      <div>
        ${section('Recent activity', `<span class="tiny">${state.tours.length} tour${state.tours.length === 1 ? '' : 's'}</span>`)}
        ${
          state.tours.length
            ? `<div class="stack gap-9">${state.tours.slice(0, 2).map(tourCard).join('')}</div>`
            : `<div class="card" style="padding:13px">
                <div class="tiny">No tours booked yet</div>
                <button class="btn btn-primary btn-sm btn-block" style="margin-top:9px" data-nav="explore">Browse parcels</button>
              </div>`
        }
      </div>

      <div>
        ${section('My listings', `<button class="more" data-nav="newlisting">Add ${icon.plus()}</button>`)}
        ${
          myListings().length
            ? `<div class="stack gap-9">${myListings().map((p) => rowCard(p)).join('')}</div>`
            : `<div class="card" style="padding:13px">
                <div class="tiny">You haven't listed a parcel yet. Listing is free and takes about two minutes.</div>
                <button class="btn btn-primary btn-sm btn-block" style="margin-top:9px" data-nav="newlisting">Create a listing</button>
              </div>`
        }
      </div>

      <div>
        ${section('Liked parcels', `<span class="tiny">${liked.length}</span>`)}
        ${
          liked.length
            ? `<div class="stack gap-9">${liked.slice(0, 3).map((p) => rowCard(p)).join('')}</div>`
            : `<div class="tiny" style="padding:4px 2px">Tap the heart on any parcel to keep it here.</div>`
        }
      </div>`
  }

  if (dashTab === 'Saved') {
    const list = savedList()
    return list.length
      ? `<div class="row gap-8">
           <button class="btn btn-ghost btn-sm grow" data-compare-open>${icon.compare()} Compare</button>
           <button class="btn btn-ghost btn-sm grow" data-nav="explore">${icon.search()} Browse</button>
         </div>
         <div class="stack gap-11">${list.map((p) => propertyCard(p)).join('')}</div>`
      : emptyState('No saved parcels', 'Save a parcel from the map or a listing to keep it here.', `<button class="btn btn-primary btn-sm" data-nav="explore">Explore the map</button>`, 'heart')
  }

  if (dashTab === 'Tours') {
    return state.tours.length
      ? `<div class="stack gap-10">${state.tours.map(tourCard).join('')}</div>`
      : emptyState('No tours booked', 'Schedule a viewing and track it here from pending to confirmed.', `<button class="btn btn-primary btn-sm" data-nav="explore">Find a parcel</button>`, 'calendar')
  }

  if (dashTab === 'Fractional') {
    const pos = state.fractional ?? []
    const offers = state.properties.filter((p) => p.fractional_units_total)
    return `
      ${
        pos.length
          ? `<div>
              ${section('My positions', `<span class="tiny">${money(fractionalValue())}</span>`)}
              <div class="stack gap-9">
                ${pos
                  .map(
                    (f) => `<article class="card" style="padding:12px;display:flex;gap:11px">
                      <img src="${esc(f.hero)}" alt="" style="width:56px;height:56px;border-radius:11px;object-fit:cover;flex:none" />
                      <div class="grow" style="min-width:0">
                        <div class="h3 truncate" style="font-size:12.5px">${esc(f.title)}</div>
                        <div class="tiny">${f.units} unit${f.units > 1 ? 's' : ''} · ${esc(f.township)}</div>
                        <div class="row gap-8" style="margin-top:3px">
                          <span class="price" style="font-size:12.5px">${money(f.units * f.unit_price)}</span>
                          <span class="chip ok" style="padding:0 5px;font-size:8.5px">${f.yield_percent}% yield</span>
                        </div>
                      </div>
                    </article>`,
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }
      <div>
        ${section('Open offerings', `<span class="tiny">${offers.length}</span>`)}
        <div class="stack gap-9">
          ${offers
            .map(
              (p) => `<button class="card" style="padding:12px;display:flex;gap:11px;text-align:left" data-slug="${esc(p.slug)}">
                <img src="${esc(p.hero)}" alt="" style="width:56px;height:56px;border-radius:11px;object-fit:cover;flex:none" />
                <div class="grow" style="min-width:0">
                  <div class="h3 truncate" style="font-size:12.5px">${esc(p.title)}</div>
                  <div class="tiny">${esc(p.township)} · ${money(p.fractional_unit_price)}/unit · ${p.roi_percent}% target</div>
                  <div style="margin-top:6px">${progress(((p.fractional_units_sold ?? 0) / (p.fractional_units_total || 1)) * 100)}</div>
                </div>
              </button>`,
            )
            .join('')}
        </div>
      </div>`
  }

  const parcels = state.parcels ?? []
  return parcels.length
    ? `<div class="stack gap-9">${parcels
        .map(
          (p) => `<article class="parcel-row" data-parcel-open="${esc(p.parcel_no)}">
            <div class="between">
              <div style="min-width:0">
                <div class="tiny" style="font-family:ui-monospace,monospace;font-weight:700">${esc(p.parcel_no)}</div>
                <div class="h3" style="font-size:12.5px;margin-top:2px">${esc(p.title)}</div>
              </div>
              ${verifyChip(p.status)}
            </div>
            <div class="hr-soft" style="margin:9px 0"></div>
            <div class="row gap-12 tiny">
              <span>${icon.pin('style="width:11px;height:11px"')} ${esc(p.township)}</span>
              <span>${icon.area('style="width:11px;height:11px"')} ${(p.acres ?? 0).toFixed(2)} ac</span>
              <span>${icon.receipt('style="width:11px;height:11px"')} ${p.transfers} transfers</span>
            </div>
          </article>`,
        )
        .join('')}</div>`
    : emptyState('No parcels claimed', 'Claim a parcel from Verifications to see its record here.', `<button class="btn btn-primary btn-sm" data-nav="verifications">Claim a parcel</button>`, 'shield')
}

/* ---------------- tour card + status stepper ---------------- */
const TOUR_STEPS = [
  { key: 'pending', label: 'Pending', hint: 'Awaiting the agent' },
  { key: 'paired', label: 'Paired', hint: 'Agent assigned' },
  { key: 'confirmed', label: 'Confirmed', hint: 'Locked in' },
]

export const tourCard = (t) => {
  const statusLabel = { pending: 'Pending', paired: 'Paired', confirmed: 'Confirmed', cancelled: 'Cancelled', done: 'Completed' }[t.status] ?? t.status
  const cls = t.status === 'confirmed' ? 'ok' : t.status === 'cancelled' ? 'warn' : ''
  return `
  <button class="tour-card" data-tour-open="${esc(t.id)}">
    <img src="${esc(t.hero)}" alt="" />
    <div class="grow" style="min-width:0">
      <div class="between" style="gap:6px">
        <span class="h3 truncate" style="font-size:12.5px">${esc(t.title)}</span>
        <span class="chip ${cls}" style="flex:none;padding:1px 6px;font-size:9px">${esc(statusLabel)}</span>
      </div>
      <div class="tiny" style="margin-top:2px">${esc(t.township ?? t.city)} · ${t.mode === 'video' ? 'Video chat' : 'In person'}</div>
      <div class="row gap-5" style="margin-top:5px">
        <span class="chip" style="padding:1px 6px;font-size:9.5px">${icon.calendar('style="width:9px;height:9px"')} ${datePretty(t.tour_date)}</span>
        <span class="chip" style="padding:1px 6px;font-size:9.5px">${icon.clock('style="width:9px;height:9px"')} ${timePretty(t.tour_time)}</span>
      </div>
    </div>
  </button>`
}

export const openTourStatus = (id) => {
  const t = state.tours.find((x) => x.id === id)
  if (!t) return
  const cancelled = t.status === 'cancelled'
  sheet(
    sheetShell(
      'Tour status',
      `<div class="stack gap-16">
        <div class="card" style="padding:12px;display:flex;gap:11px">
          <img src="${esc(t.hero)}" alt="" style="width:58px;height:58px;border-radius:11px;object-fit:cover;flex:none" />
          <div class="grow" style="min-width:0">
            <div class="h3 truncate" style="font-size:12.5px">${esc(t.title)}</div>
            <div class="tiny">${esc(t.township ?? t.city)} · ${priceLabel(t)}</div>
          </div>
        </div>

        ${
          cancelled
            ? `<div class="card" style="padding:14px;text-align:center">
                <span class="chip warn">Cancelled</span>
                <p class="tiny" style="margin-top:8px">This tour was cancelled. You can book a new time whenever you're ready.</p>
              </div>`
            : stepper(TOUR_STEPS, t.status)
        }

        <div class="stack gap-9">
          <div class="kv"><span>Date</span><b>${datePretty(t.tour_date)}</b></div>
          <div class="kv"><span>Time</span><b>${timePretty(t.tour_time)}</b></div>
          <div class="kv"><span>Type</span><b>${t.mode === 'video' ? 'Video chat' : 'In person'}</b></div>
          <div class="kv"><span>Agent</span><b>${esc(t.agent_name || 'To be assigned')}</b></div>
        </div>
      </div>`,
      {
        footer: cancelled
          ? `<button class="btn btn-primary btn-block" data-tour-rebook>Book a new time</button>`
          : `<div class="row gap-8">
              <button class="btn btn-ghost grow" data-tour-cancel>${icon.close()} Cancel</button>
              <button class="btn btn-primary grow" data-tour-reschedule>${icon.calendar()} Reschedule</button>
            </div>`,
      },
    ),
    {
      onMount: (panel, close) => {
        panel.querySelector('[data-tour-reschedule]')?.addEventListener('click', () => {
          close()
          const prop = state.properties.find((p) => p.id === t.property_id)
          if (prop) openScheduleFor(prop.slug, t)
        })
        panel.querySelector('[data-tour-rebook]')?.addEventListener('click', () => {
          close()
          const prop = state.properties.find((p) => p.id === t.property_id)
          if (prop) openScheduleFor(prop.slug, null)
        })
        panel.querySelector('[data-tour-cancel]')?.addEventListener('click', () => {
          close()
          openCancelTour(t.id)
        })
      },
    },
  )
}

/* Cancel tour with reason radios (ported reference flow) */
const CANCEL_REASONS = [
  { value: 'schedule', label: 'My schedule changed' },
  { value: 'found', label: 'I found another parcel' },
  { value: 'agent', label: 'The agent is unresponsive' },
  { value: 'price', label: 'The price changed' },
  { value: 'other', label: 'Another reason' },
]

export const openCancelTour = (id) => {
  let reason = ''
  sheet(
    sheetShell(
      'Cancel tour',
      `<div class="stack gap-14">
        <p class="tiny" style="line-height:1.55">
          Letting the agent know why helps keep viewing slots available for other buyers.
        </p>
        ${radioGroup('reason', CANCEL_REASONS, reason)}
        <label class="field"><span>Anything else? (optional)</span><textarea data-cancel-note rows="2" placeholder="Add a short note"></textarea></label>
      </div>`,
      { footer: `<button class="btn btn-danger btn-block" data-cancel-confirm>Cancel this tour</button>` },
    ),
    {
      onMount: (panel, close) => {
        panel.querySelectorAll('[data-radio]').forEach((b) =>
          b.addEventListener('click', () => {
            reason = b.dataset.value
            panel.querySelectorAll('.radio-row').forEach((r) => r.classList.toggle('on', r.dataset.value === reason))
          }),
        )
        panel.querySelector('[data-cancel-confirm]').addEventListener('click', async () => {
          if (!reason) {
            toast('Pick a reason first', false)
            return
          }
          try {
            await api.patch(`/tours/${id}`, { status: 'cancelled', note: reason })
            const fresh = await api.get('/tours').catch(() => ({ results: state.tours }))
            state.tours = fresh.results
            close()
            toast('Tour cancelled')
            document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
          } catch (ex) {
            toast(ex.message, false)
          }
        })
      },
    },
  )
}

/* imported lazily to avoid a circular import with screens-explore */
let openScheduleFor = () => {}
export const registerSchedule = (fn) => {
  openScheduleFor = fn
}

export const bindDashboard = (root) => {
  root.querySelectorAll('[data-dash-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      dashTab = b.dataset.dashTab
      document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
    }),
  )
  root.querySelectorAll('[data-tour-open]').forEach((b) =>
    b.addEventListener('click', () => openTourStatus(b.dataset.tourOpen)),
  )
  root.querySelectorAll('[data-parcel-open]').forEach((b) =>
    b.addEventListener('click', () => go('verifications')),
  )
  root.querySelector('[data-compare-open]')?.addEventListener('click', () => openComparePicker())
  root.querySelector('[data-settings]')?.addEventListener('click', openSettings)
  root.querySelector('[data-pay-rent]')?.addEventListener('click', () => toast('Rent payment opens the payout sheet'))
  root.querySelectorAll('[data-slug]').forEach((b) =>
    b.addEventListener('click', (e) => {
      if (e.target.closest('[data-save]')) return
      go('detail', { slug: b.dataset.slug })
    }),
  )
}

/* ---------------- settings ---------------- */
export const openSettings = () => {
  sheet(
    sheetShell(
      'Settings',
      `<div class="stack gap-8">
        ${[
          ['Account', 'Name, phone, NRC'],
          ['Notifications', 'Price drops, tour updates'],
          ['Parcel alerts', 'New listings in your township'],
          ['Saved searches', '3 active'],
          ['Payment methods', 'For rent and fractional'],
          ['Privacy', 'Who can see your parcels'],
        ]
          .map(
            ([t, s]) => `<button class="list-row" data-setting="${esc(t)}">
              <span class="grow"><span class="h3" style="display:block;font-size:13px">${t}</span><span class="tiny">${s}</span></span>
              ${icon.chevronRight('style="width:16px;height:16px;color:var(--ink-30)"')}
            </button>`,
          )
          .join('')}
        <button class="list-row" data-signout style="color:var(--danger)">
          <span class="ico">${icon.logout()}</span>
          <span class="grow"><span class="h3" style="display:block;font-size:13px">Sign out</span></span>
        </button>
        <div class="tiny" style="text-align:center;margin-top:6px;opacity:.6">XpropertyHub Myanmar · v1.0.0</div>
      </div>`,
    ),
    {
      onMount: (panel, close) => {
        panel.querySelectorAll('[data-setting]').forEach((b) =>
          b.addEventListener('click', () => toast(`${b.dataset.setting} — coming soon`, false)),
        )
        panel.querySelector('[data-signout]').addEventListener('click', async () => {
          await api.post('/auth/logout').catch(() => {})
          state.user = null
          state.saved = []
          state.liked = []
          state.tours = []
          close()
          go('login')
          toast('Signed out')
        })
      },
    },
  )
}

/* ---------------- compare picker + table ---------------- */
let comparePick = []

export const openComparePicker = () => {
  const list = savedList()
  if (list.length < 2) {
    toast('Save at least two parcels to compare', false)
    return
  }
  comparePick = state.compare.length ? [...state.compare] : []
  sheet(
    sheetShell(
      'Compare parcels',
      `<div class="stack gap-8">
        ${list
          .map(
            (p) => `<button class="list-row" data-cmp-pick="${esc(p.slug)}">
              <img src="${esc(p.hero)}" alt="" style="width:46px;height:46px;border-radius:10px;object-fit:cover;flex:none" />
              <span class="grow" style="min-width:0">
                <span class="h3 truncate" style="display:block;font-size:12.5px">${esc(p.title)}</span>
                <span class="tiny">${esc(p.township)} · ${priceLabel(p)}</span>
              </span>
              <span class="pick-dot" data-pickdot="${esc(p.slug)}">${comparePick.includes(p.slug) ? icon.check('style="width:11px;height:11px"') : ''}</span>
            </button>`,
          )
          .join('')}
      </div>`,
      { full: true, footer: `<button class="btn btn-primary btn-block" data-cmp-go>Compare ${comparePick.length || ''}</button>` },
    ),
    {
      onMount: (panel, close) => {
        const repaint = () => {
          panel.querySelectorAll('[data-pickdot]').forEach((d) => {
            const on = comparePick.includes(d.dataset.pickdot)
            d.classList.toggle('on', on)
            d.innerHTML = on ? icon.check('style="width:11px;height:11px"') : ''
          })
          panel.querySelector('[data-cmp-go]').textContent = `Compare${comparePick.length ? ` ${comparePick.length}` : ''}`
        }
        panel.querySelectorAll('[data-cmp-pick]').forEach((b) =>
          b.addEventListener('click', () => {
            const slug = b.dataset.cmpPick
            if (comparePick.includes(slug)) comparePick = comparePick.filter((s) => s !== slug)
            else if (comparePick.length < 3) comparePick = [...comparePick, slug]
            else toast('Up to 3 parcels', false)
            repaint()
          }),
        )
        repaint()
        panel.querySelector('[data-cmp-go]').addEventListener('click', () => {
          if (comparePick.length < 2) {
            toast('Pick at least two parcels', false)
            return
          }
          close()
          openCompare(comparePick)
        })
      },
    },
  )
}

export const openCompare = async (slugs) => {
  const data = await api.post('/compare', { slugs })
  const items = data.items ?? []
  const best = items.reduce((a, b) => (a.valuation.estimate > b.valuation.estimate ? a : b), items[0])

  sheet(
    sheetShell(
      'Comparison',
      `<div class="stack gap-14">
        <div class="cmp-grid" style="grid-template-columns:repeat(${items.length},1fr)">
          ${items
            .map(
              (p) => `<div class="cmp-col">
                <img src="${esc(p.hero)}" alt="" />
                <div class="h3" style="font-size:11px;margin-top:6px;line-height:1.3">${esc(p.title)}</div>
                <div class="tiny">${esc(p.township)}</div>
              </div>`,
            )
            .join('')}
        </div>
        <div class="cmp-table">
          ${cmpRow('Price', items.map((p) => money(p.price)), items.map((p) => p.price))}
          ${cmpRow('AI estimate', items.map((p) => money(p.valuation.estimate)), items.map((p) => p.valuation.estimate))}
          ${cmpRow('Beds', items.map((p) => (p.kind === 'land' ? '—' : p.beds)), items.map((p) => p.beds))}
          ${cmpRow('Baths', items.map((p) => (p.kind === 'land' ? '—' : p.baths)), items.map((p) => p.baths))}
          ${cmpRow('Area', items.map((p) => (p.kind === 'land' ? `${(p.land_acres ?? 0).toFixed(2)} ac` : `${p.area_sqft.toLocaleString()} ft²`)), items.map((p) => p.area_sqft))}
          ${cmpRow('Parking', items.map((p) => p.parking), items.map((p) => p.parking))}
          ${cmpRow('Yield', items.map((p) => (p.roi_percent ? `${p.roi_percent}%` : '—')), items.map((p) => p.roi_percent ?? 0))}
          ${cmpRow('Verified', items.map((p) => (p.verify_status === 'verified' ? 'Yes' : 'No')), items.map((p) => (p.verify_status === 'verified' ? 1 : 0)))}
        </div>
        <div class="ai-verdict">
          <div class="row gap-6">${icon.sparkles('style="width:13px;height:13px;color:var(--gold)"')}<b class="tiny">AI verdict</b></div>
          <p class="tiny" style="margin-top:6px;line-height:1.55">
            <b>${esc(best.title)}</b> carries the strongest estimate at ${money(best.valuation.estimate)}
            (${best.valuation.confidence}% confidence).
            ${best.roi_percent ? `It also shows a ${best.roi_percent}% target yield.` : 'It has no published yield.'}
            The gap between the highest and lowest estimate is
            ${money(Math.max(...items.map((p) => p.valuation.estimate)) - Math.min(...items.map((p) => p.valuation.estimate)))}.
          </p>
        </div>
      </div>`,
      { full: true },
    ),
  )
}

const cmpRow = (label, cells, numeric) => {
  const max = Math.max(...numeric.map((n) => Number(n) || 0))
  return `<div class="cmp-row">
    <div class="cmp-label">${esc(label)}</div>
    <div class="cmp-cells" style="grid-template-columns:repeat(${cells.length},1fr)">
      ${cells
        .map((c, i) => {
          const n = Number(numeric[i]) || 0
          const isBest = n === max && max > 0
          return `<div class="cmp-cell${isBest ? ' best' : ''}">${esc(String(c))}</div>`
        })
        .join('')}
    </div>
  </div>`
}

/* ---------------- saved screen (route alias) ---------------- */
export const saved = () => {
  dashTab = 'Saved'
  return dashboard()
}
export const bindSaved = (root) => bindDashboard(root)
