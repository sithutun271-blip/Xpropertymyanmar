/* ==========================================================
   XpropertyHub Myanmar — router & global event wiring
   ========================================================== */
import { state, api, go, back, toast, el, closeSheet } from './core.js'
import { onboarding, login, bindLogin, bootstrapData } from './screens-home.js'
import {
  explore, bindExplore, propertyDetail, bindPropertyDetail,
  openScheduleSheet, openContactSheet, openValueSheet, openFilterSheet, openReportSheet,
} from './screens-explore.js'
import { registry, bindRegistry } from './screens-registry.js'
import { feed, bindFeed } from './screens-feed.js'
import { tours, bindTours } from './screens-tours.js'
import { directory, bindDirectory } from './screens-directory.js'
import { verifications, bindVerifications } from './screens-verifications.js'
import { aiScreen, bindAi, openPhotoAnalysis } from './screens-ai.js'
import {
  dashboard, bindDashboard, registerSchedule, openTourStatus,
  openCancelTour, openComparePicker, openCompare, saved, bindSaved,
} from './screens-dashboard.js'
import { queries, bindQueries, chatScreen, bindChat } from './screens-queries.js'
import { newListing, bindNewListing } from './screens-newlisting.js'

const app = el('app')

/* the tour-status stepper lives in the dashboard but the schedule sheet
   lives in explore — wire them without a circular import */
registerSchedule(openScheduleSheet)

/* ---------------- onboarding ---------------- */
const bindOnboarding = (root) => {
  root.querySelector('[data-onboard-next]')?.addEventListener('click', () => {
    const cur = Number(state.onboardIndex ?? 0)
    if (cur >= 2) {
      state.seenOnboarding = true
      state.onboardIndex = 0
      go('login')
    } else {
      state.onboardIndex = cur + 1
      render()
    }
  })
}

/* ---------------- screen registry ---------------- */
const SCREENS = {
  onboarding: { render: (p) => onboarding(p?.index ?? 0), bind: bindOnboarding },
  login: { render: (p) => login(p?.mode ?? 'signin'), bind: bindLogin },
  signup: { render: () => login('signup'), bind: bindLogin },

  explore: { render: explore, bind: bindExplore, tab: 'explore' },
  feed: { render: feed, bind: bindFeed, tab: 'feed' },
  tours: { render: tours, bind: bindTours, tab: 'tours' },
  directory: { render: directory, bind: bindDirectory, tab: 'directory' },
  verifications: { render: verifications, bind: bindVerifications, tab: 'verifications' },
  ai: { render: aiScreen, bind: bindAi, tab: 'ai' },
  dashboard: { render: dashboard, bind: bindDashboard, tab: 'dashboard' },
  queries: { render: queries, bind: bindQueries, tab: 'queries' },
  newlisting: { render: newListing, bind: bindNewListing, tab: 'newlisting' },
  registry: { render: (p) => registry(p ?? {}), bind: bindRegistry, tab: 'verifications' },

  saved: { render: saved, bind: bindSaved, tab: 'dashboard' },
  detail: { render: (p) => propertyDetail(p.slug), bind: (root, p) => bindPropertyDetail(root, p.slug) },
  chat: {
    render: (p) => chatScreen(p.thread, p.messages ?? []),
    bind: (root, p) => bindChat(root, p.thread, p.messages ?? []),
  },
}

const TABS = new Set(['explore', 'feed', 'tours', 'directory', 'verifications', 'ai', 'dashboard', 'queries', 'newlisting'])

/* ---------------- render ---------------- */
const render = async (opts = {}) => {
  const { name, params = {} } = state.route
  const screen = SCREENS[name] ?? SCREENS.explore

  const scrollEl = app.querySelector('.screen')
  const prevScroll = scrollEl?.scrollTop ?? 0
  const prevName = app.dataset.route

  let html = ''
  try {
    html = await screen.render(params)
  } catch (ex) {
    console.error('render failed', ex)
    html = `<div class="screen"><div class="page" style="padding-top:80px;text-align:center">
      <div class="h2">Something went wrong</div>
      <p class="tiny" style="margin:10px 0 18px">${ex.message}</p>
      <button class="btn btn-primary btn-sm" data-nav="explore">Back to the map</button>
    </div></div>`
  }

  app.innerHTML = html
  app.dataset.route = name
  if (TABS.has(name)) state.lastTab = name

  try {
    screen.bind?.(app, params)
  } catch (ex) {
    console.error('bind failed', ex)
  }
  bindGlobal(app)

  const scroller = app.querySelector('.screen')
  if (scroller) {
    if (opts.keepScroll && prevName === name) scroller.scrollTop = prevScroll
    else if (opts.scrollBottom) scroller.scrollTop = scroller.scrollHeight
    else scroller.scrollTop = 0
  }
  if (opts.focusQ) app.querySelector('[data-map-q]')?.focus()
}

/* ---------------- global delegated handlers ---------------- */
const bindGlobal = (root) => {
  root.querySelectorAll('[data-nav]').forEach((b) => {
    if (b.dataset.bound === 'nav') return
    b.dataset.bound = 'nav'
    b.addEventListener('click', (e) => {
      e.stopPropagation()
      const target = b.dataset.nav
      if (target === 'ai') openAi()
      else if (target === 'saved') go('saved')
      else go(target)
    })
  })

  root.querySelectorAll('[data-back]').forEach((b) => {
    if (b.dataset.bound === 'back') return
    b.dataset.bound = 'back'
    b.addEventListener('click', () => back())
  })

  root.querySelectorAll('[data-slug]').forEach((b) => {
    if (b.dataset.bound === 'slug') return
    b.dataset.bound = 'slug'
    if (b.tagName === 'BUTTON' || b.tagName === 'A' || b.getAttribute('role') === 'button')
      b.addEventListener('click', (e) => {
        if (e.target.closest('[data-save]')) return
        e.preventDefault()
        go('detail', { slug: b.dataset.slug })
      })
  })

  root.querySelectorAll('[data-save]').forEach((b) => {
    if (b.dataset.bound === 'save') return
    b.dataset.bound = 'save'
    b.addEventListener('click', async (e) => {
      e.stopPropagation()
      e.preventDefault()
      await toggleSave(b.dataset.save)
    })
  })

  root.querySelectorAll('[data-filter-open]').forEach((b) => {
    if (b.dataset.bound === 'filt') return
    b.dataset.bound = 'filt'
    b.addEventListener('click', () => openFilterSheet())
  })
}

export const toggleSave = async (id) => {
  if (!state.user?.id) {
    go('login')
    toast('Sign in to save parcels', false)
    return
  }
  try {
    const res = await api.post(`/saved/${id}`)
    if (res.saved) state.saved = [...new Set([...state.saved, id])]
    else state.saved = state.saved.filter((x) => x !== id)
    toast(res.saved ? 'Saved to your list' : 'Removed from saved')
    document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
  } catch (ex) {
    toast(ex.message, false)
  }
}

/* AI opens as a route so the nav orb feels native */
const openAi = (params = {}) => {
  state.lastTab = TABS.has(state.route.name) ? state.route.name : (state.lastTab ?? 'explore')
  if (params.prefill) state.aiPrefill = params.prefill
  go('ai', params)
}

/* ---------------- events ---------------- */
document.addEventListener('route', (e) => render(e.detail?.opts ?? {}))
document.addEventListener('refresh', (e) => render({ keepScroll: true, ...(e.detail ?? {}) }))
document.addEventListener('open-ai', (e) => openAi(e.detail ?? {}))
document.addEventListener('go-thread', (e) => {
  const { thread, messages } = e.detail ?? {}
  state.route = { name: 'chat', params: { thread, messages } }
  state.history.push(state.route)
  render()
})
document.addEventListener('open-tour-status', (e) => openTourStatus(e.detail?.id))
document.addEventListener('open-cancel-tour', (e) => openCancelTour(e.detail?.id))
document.addEventListener('open-compare-picker', () => openComparePicker())
document.addEventListener('open-compare', (e) => openCompare(e.detail?.slugs ?? []))
document.addEventListener('open-schedule', (e) => openScheduleSheet(e.detail?.slug, e.detail?.tour))
document.addEventListener('open-contact', (e) => openContactSheet(e.detail?.slug))
document.addEventListener('open-value', (e) => openValueSheet(e.detail?.slug))
document.addEventListener('open-photo-analysis', () => openPhotoAnalysis())
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSheet()
})

/* ---------------- boot ---------------- */
const boot = async () => {
  const params = new URLSearchParams(location.search)

  try {
    await bootstrapData()
  } catch (ex) {
    console.error('bootstrap failed', ex)
    app.innerHTML = `<div class="screen"><div class="page" style="padding-top:90px;text-align:center">
      <div class="h2">Can't reach the server</div>
      <p class="tiny" style="margin-top:8px">${ex.message}</p>
      <button class="btn btn-primary btn-sm" style="margin-top:18px" onclick="location.reload()">Retry</button>
    </div></div>`
    return
  }

  const startTab = state.user?.id ? 'explore' : 'onboarding'

  if (params.get('screen') === 'onboard') {
    state.history = []
    go('onboarding', { index: 0 })
    return
  }
  if (params.get('p')) {
    state.history = [{ name: startTab, params: {} }]
    go('detail', { slug: params.get('p') })
    return
  }
  const tab = params.get('tab')
  if (tab && SCREENS[tab]) {
    state.history = [{ name: startTab, params: {} }]
    go(tab)
    return
  }

  state.history = []
  go(startTab)
}

boot()

/* expose for debugging in the console */
window.__xpropertyhub = { state, go, api, render }
