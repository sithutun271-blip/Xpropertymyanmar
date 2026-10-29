/* ==========================================================
   EstateIQ — profile, agent profile, settings
   ========================================================== */
import { icon, esc, priceLabel, state, api, go, toast, sheet, sheetShell, compact, elapsed } from './core.js'
import { tabBar, topBar, section, avatar, emptyState } from './components.js'
import { openPhotoAnalysis, tenantDashboard, bindTenant } from './screens-ai.js'

let profileTab = 'overview'

export const profile = () => {
  const savedItems = state.properties.filter((p) => state.saved.includes(p.id))
  const tours = state.tours
  const user = state.user
  const initials = (user?.name ?? 'Guest User')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return `
  <div class="screen" data-screen="profile">
    <div class="aura"></div>
    <div class="statusbar"><span>9:41</span><span class="sb-right">•••</span></div>

    <div class="page" style="padding-top:6px;gap:16px">
      <header class="row gap-12">
        <div style="position:relative;flex:none">
          ${
            user?.avatar
              ? `<img class="avatar avatar-44" src="${esc(user.avatar)}" alt="Your profile" />`
              : `<span class="avatar avatar-44" style="display:grid;place-items:center;background:var(--ink);color:#fff;font-weight:800;font-size:14px">${esc(initials)}</span>`
          }
        </div>
        <div class="grow">
          <div class="tiny" style="color:var(--ink-40)">Good morning,</div>
          <h1 class="h2" style="font-size:19px">${esc(user?.name ?? 'Guest User')} 👋</h1>
        </div>
        <button class="icon-btn" data-settings aria-label="Settings">${icon.settings('style="width:18px;height:18px"')}</button>
      </header>

      ${tenantDashboard()}

      <div class="tabs">
        ${['overview', 'saved', 'tours']
          .map(
            (t) => `<button class="tab-item${profileTab === t ? ' on' : ''}" data-profile-tab="${t}">
              ${t === 'overview' ? 'Overview' : t === 'saved' ? `Saved (${savedItems.length})` : `Tours (${tours.length})`}
            </button>`,
          )
          .join('')}
      </div>

      ${
        profileTab === 'overview'
          ? `<div class="stack gap-8">
              ${[
                { ico: 'heart', cls: '', t: 'Saved homes', s: `${savedItems.length} properties`, act: 'saved' },
                { ico: 'calendar', cls: 'violet', t: 'My tours', s: `${tours.length} booked`, act: 'tours' },
                { ico: 'wrench', cls: 'amber', t: 'Maintenance reports', s: `${state.reports.length} open`, act: 'reports' },
                { ico: 'sparkles', cls: 'green', t: 'AI photo analysis', s: 'Diagnose an issue', act: 'analyse' },
                { ico: 'phone', cls: 'blue', t: 'Contact my agent', s: 'Sarah Mitchell', act: 'agent' },
                { ico: 'doc', cls: '', t: 'Documents', s: 'Lease & receipts', act: 'docs' },
              ]
                .map(
                  (r) => `<button class="list-row" data-quick="${r.act}">
                    <span class="ico ${r.cls}">${icon[r.ico]()}</span>
                    <span class="grow">
                      <span class="h3" style="display:block;font-size:13.5px">${esc(r.t)}</span>
                      <span class="tiny">${esc(r.s)}</span>
                    </span>
                    ${icon.chevronRight('style="width:16px;height:16px;color:var(--ink-25)"')}
                  </button>`,
                )
                .join('')}
            </div>

            <button class="dark-card" data-signout style="padding:16px;width:100%;display:flex;align-items:center;gap:12px;margin-top:4px">
              <span style="width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.12);display:grid;place-items:center;color:#fff">${icon.logout('style="width:17px;height:17px"')}</span>
              <span class="grow" style="text-align:left">
                <span class="h3" style="display:block;color:#fff;font-size:13.5px">Sign out</span>
                <span class="tiny">${user?.is_guest ? 'You are browsing as a guest' : esc(user?.email ?? '')}</span>
              </span>
            </button>`
          : profileTab === 'saved'
            ? savedItems.length
              ? `<div class="stack gap-12">${savedItems
                  .map(
                    (p) => `<button class="list-row" data-slug="${esc(p.slug)}" style="padding:9px">
                      <img src="${esc(p.hero)}" alt="" style="width:66px;height:66px;border-radius:13px;object-fit:cover;flex:none" loading="lazy" />
                      <span class="grow"><span class="h3 truncate" style="display:block;font-size:13.5px">${esc(p.title)}</span>
                      <span class="tiny">${priceLabel(p)} · ${esc(p.city)}</span></span>
                      ${icon.chevronRight('style="width:16px;height:16px;color:var(--ink-25)"')}
                    </button>`,
                  )
                  .join('')}</div>`
              : emptyState('No saved homes', 'Tap the heart on a listing to keep it here.')
            : tours.length
              ? `<div class="stack gap-10">${tours
                  .map(
                    (t) => `<button class="list-row" data-tour-status="${esc(t.id)}">
                      <img src="${esc(t.hero)}" alt="" style="width:58px;height:58px;border-radius:12px;object-fit:cover;flex:none" loading="lazy" />
                      <span class="grow"><span class="h3 truncate" style="display:block;font-size:13px">${esc(t.title)}</span>
                      <span class="tiny">${esc(t.tour_date)} · ${esc(t.tour_time)}</span></span>
                      <span class="pill ${t.status === 'confirmed' ? 'green' : t.status === 'cancelled' ? 'red' : 'amber'}">${esc(t.status)}</span>
                    </button>`,
                  )
                  .join('')}</div>`
              : emptyState('No tours yet', 'Schedule a tour from any listing.')
      }
    </div>
    ${tabBar('profile')}
  </div>`
}

export const bindProfile = (root) => {
  bindTenant(root)
  root.querySelectorAll('[data-profile-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      profileTab = b.dataset.profileTab
      document.dispatchEvent(new CustomEvent('refresh'))
    }),
  )
  root.querySelectorAll('[data-quick]').forEach((b) =>
    b.addEventListener('click', () => {
      const act = b.dataset.quick
      if (act === 'saved') {
        profileTab = 'saved'
        document.dispatchEvent(new CustomEvent('refresh'))
      } else if (act === 'tours') {
        profileTab = 'tours'
        document.dispatchEvent(new CustomEvent('refresh'))
      } else if (act === 'analyse') openPhotoAnalysis()
      else if (act === 'agent') openAgentProfile('a1')
      else if (act === 'reports') {
        const r = state.reports[0]
        if (!r) return toast('No reports yet')
        toast(`${state.reports.length} report(s), latest: ${r.issue}`)
      } else if (act === 'docs') {
        sheet(sheetShell('Documents', `
          <div class="stack gap-8">${['Tenancy agreement 2026.pdf', 'Move-in inspection.pdf', 'Rent receipts.zip']
            .map((d) => `<button class="list-row" data-close><span class="ico">${icon.doc()}</span>
              <span class="grow"><span class="h3" style="display:block;font-size:13.5px">${esc(d)}</span><span class="tiny">Tap to download</span></span>
              ${icon.external('style="width:16px;height:16px;color:var(--ink-40)"')}</button>`).join('')}</div>`))
      }
    }),
  )
  root.querySelector('[data-settings]')?.addEventListener('click', openSettings)
  root.querySelector('[data-signout]')?.addEventListener('click', async () => {
    try {
      await api.post('/auth/logout')
    } catch {}
    state.user = null
    state.saved = []
    state.tours = []
    state.reports = []
    profileTab = 'overview'
    document.dispatchEvent(new CustomEvent('refresh'))
    go('login')
    toast('Signed out')
  })
}

const openSettings = () => {
  sheet(
    sheetShell('Settings', `
      <div class="stack gap-8">
        ${[
          ['Notifications', 'Tour and price alerts', 'bell', true],
          ['Price drop alerts', 'Get told when saved homes fall', 'trend', true],
          ['AI personalisation', 'Use my searches to tune results', 'sparkles', true],
        ]
          .map(
            ([t, s, ic, on]) => `<div class="list-row">
              <span class="ico">${icon[ic]()}</span>
              <span class="grow"><span class="h3" style="display:block;font-size:13.5px">${esc(t)}</span><span class="tiny">${esc(s)}</span></span>
              <button class="switch${on ? ' on' : ''}" role="switch" aria-checked="${on}" data-switch><span class="knob"></span></button>
            </div>`,
          )
          .join('')}
        <div class="list-row">
          <span class="ico">${icon.globe()}</span>
          <span class="grow"><span class="h3" style="display:block;font-size:13.5px">Currency</span><span class="tiny">USD ($)</span></span>
          ${icon.chevronRight('style="width:16px;height:16px;color:var(--ink-40)"')}
        </div>
        <div class="list-row">
          <span class="ico">${icon.info()}</span>
          <span class="grow"><span class="h3" style="display:block;font-size:13.5px">About EstateIQ</span><span class="tiny">Version 1.0.0</span></span>
        </div>
      </div>`),
    {
      onMount: (panel) => {
        panel.querySelectorAll('[data-switch]').forEach((s) =>
          s.addEventListener('click', () => {
            s.classList.toggle('on')
            s.setAttribute('aria-checked', s.classList.contains('on'))
          }),
        )
      },
    },
  )
}

/* ---------------- agent profile ---------------- */
export const openAgentProfile = async (id) => {
  const agent = await api.get(`/agents/${id}`)
  const body = `
    <div class="stack" style="align-items:center;text-align:center;gap:6px;margin-bottom:18px">
      <img class="avatar avatar-88" src="${esc(agent.avatar)}" alt="${esc(agent.name)}" />
      <div class="h2" style="margin-top:8px;display:flex;align-items:center;gap:6px">
        ${esc(agent.name)} ${icon.verified('style="width:17px;height:17px;color:var(--blue)"')}
      </div>
      <div class="tiny">${esc(agent.agency)}</div>
    </div>

    <div class="card stat-strip" style="padding:15px 6px;margin-bottom:14px">
      <div><div class="v">${agent.properties_count}</div><div class="k">Properties</div></div>
      <div class="sep"></div>
      <div><div class="v">${agent.deals}</div><div class="k">Deals</div></div>
      <div class="sep"></div>
      <div><div class="v">${agent.years}</div><div class="k">Years</div></div>
    </div>

    <div class="row gap-10" style="margin-bottom:18px">
      <a class="btn btn-ghost" href="tel:${agent.phone.replace(/[^+\d]/g, '')}" style="flex:1">${icon.phone('style="width:16px;height:16px"')} Call</a>
      <button class="btn btn-primary" data-chat-agent style="flex:1.2">${icon.chat('style="width:16px;height:16px"')} Message</button>
    </div>

    <p class="tiny" style="line-height:1.6;margin-bottom:18px">${esc(agent.bio)}</p>

    <div class="between" style="margin-bottom:9px">
      <div class="h3">Active listings</div>
      <span class="tiny">${agent.listings.length}</span>
    </div>
    <div class="row gap-10 scroll-x" style="margin-bottom:18px">
      ${agent.listings
        .slice(0, 6)
        .map(
          (l) => `<button class="mini-card" data-slug="${esc(l.slug)}" style="width:210px;display:block;padding:8px">
            <div style="position:relative">
              <img src="${esc(l.hero)}" alt="${esc(l.title)}" style="width:100%;height:112px;border-radius:11px;object-fit:cover" loading="lazy" />
              <span class="icon-btn sm" style="position:absolute;top:6px;right:6px;width:26px;height:26px;color:#ef4444">${icon.heartFill('style="width:12px;height:12px"')}</span>
            </div>
            <div style="padding:7px 2px 2px">
              <div class="tiny strong truncate">${esc(l.title)}</div>
              <div class="tiny" style="color:var(--ink-40);font-size:10.5px">${esc(l.city)}</div>
              <div class="price" style="font-size:13px;margin-top:2px">${priceLabel(l)}</div>
            </div>
          </button>`,
        )
        .join('')}
    </div>

    <div class="between" style="margin-bottom:9px">
      <div class="h3">Reviews</div>
      <span class="row gap-4 pill amber">${icon.star('style="width:11px;height:11px"')} ${agent.rating}</span>
    </div>
    <div class="stack gap-8">
      ${agent.reviews
        .map(
          (r) => `<div class="card" style="padding:14px">
            <div class="row gap-10" style="margin-bottom:7px">
              ${r.avatar ? `<img class="avatar avatar-30" src="${esc(r.avatar)}" alt="" />` : ''}
              <div class="grow">
                <div class="tiny strong" style="color:var(--ink)">${esc(r.author)}</div>
                <div class="tiny" style="font-size:11px">${esc(r.created_at)}</div>
              </div>
              <span class="pill amber">${icon.star('style="width:10px;height:10px"')} ${r.rating}</span>
            </div>
            <p class="tiny" style="line-height:1.55">${esc(r.body)}</p>
          </div>`,
        )
        .join('')}
    </div>`

  sheet(sheetShell('Agent profile', body, { left: 'back' }), {
    onMount: (panel, close) => {
      panel.querySelector('[data-chat-agent]')?.addEventListener('click', () => {
        close()
        go('ai', { prefill: `I'd like to speak with ${agent.name} about a viewing` })
      })
    },
  })
}
