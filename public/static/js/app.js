/* ==========================================================
   EstateIQ — router & global event wiring
   ========================================================== */
import { state, api, go, back, toast, el, qsa, closeSheet } from './core.js'
import { onboarding, login, home, bindHome, bindLogin, bootstrapData, openCityPicker } from './screens-home.js'
import { explore, bindExplore, propertyDetail, bindPropertyDetail, openScheduleSheet, openContactSheet, openValueSheet } from './screens-explore.js'
import { saved, bindSaved, openTourStatus } from './screens-saved.js'
import { aiScreen, bindAi, openPhotoAnalysis } from './screens-ai.js'
import { profile, bindProfile, openAgentProfile } from './screens-profile.js'

const app = el('app')
let currentQuery = ''

const SCREENS = {
  onboarding: { render: (p) => onboarding(p?.index ?? 0), bind: bindOnboarding, nav: false },
  login: { render: (p) => login(p?.mode ?? 'signin'), bind: bindLogin, nav: false },
  signup: { render: () => login('signup'), bind: bindLogin, nav: false },
  home: { render: home, bind: bindHome, nav: true, tab: 'home' },
  explore: { render: explore, bind: bindExplore, nav: true, tab: 'explore' },
  saved: { render: saved, bind: bindSaved, nav: true, tab: 'saved' },
  ai: { render: aiScreen, bind: bindAi, nav: false },
  profile: { render: profile, bind: bindProfile, nav: true, tab: 'profile' },
}

function bindOnboarding(root) {
  root.querySelector('[data-onboard-next]')?.addEventListener('click', () => {
    const cur = Number(state.onboardIndex ?? 0)
    if (cur >= 2) {
      state.seenOnboarding = true
      state.onboardIndex = 0
      go('login')
    } else {
      state.onboardIndex = cur + 1
      render({ replace: true })
    }
  })
}

const render = async (opts = {}) => {
  const { name, params } = state.route
  const scrollEl = app.querySelector('.screen')
  const prevScroll = scrollEl?.scrollTop ?? 0
  const prevName = app.dataset.route

  let html = ''
  try {
    if (name === 'detail') {
      html = await propertyDetail(params.slug)
    } else {
      const screen = SCREENS[name] ?? SCREENS.home
      html = screen.render(params)
    }
  } catch (ex) {
    html = `<div class="screen"><div class="page" style="padding-top:80px;text-align:center">
      <div class="h2">Something went wrong</div>
      <p class="tiny" style="margin:10px 0 18px">${ex.message}</p>
      <button class="btn btn-primary btn-sm" data-nav="home">Back to home</button>
    </div></div>`
  }

  app.innerHTML = html
  app.dataset.route = name

  const root = app
  const binders = { onboarding: bindOnboarding, login: bindLogin, signup: bindLogin, home: bindHome, explore: bindExplore, saved: bindSaved, ai: bindAi, profile: bindProfile }
  try {
    if (name === 'detail') bindPropertyDetail(root, params.slug)
    else binders[name]?.(root)
  } catch (ex) {
    console.error('bind failed', ex)
  }
  bindGlobal(root)

  const scroller = app.querySelector('.screen')
  if (scroller) {
    if (opts.keepScroll && prevName === name) scroller.scrollTop = prevScroll
    else if (opts.scrollBottom) scroller.scrollTop = scroller.scrollHeight
    else scroller.scrollTop = 0
  }
  if (opts.focusQ) app.querySelector('[data-explore-q]')?.focus()
}

/* global delegated handlers */
const bindGlobal = (root) => {
  root.querySelectorAll('[data-nav]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.stopPropagation()
      const target = b.dataset.nav
      if (target === 'ai') openAi({})
      else go(target)
    }),
  )
  root.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => back()))
  root.querySelectorAll('[data-slug]').forEach((b) => {
    if (b.tagName === 'BUTTON' || b.getAttribute('role') === 'button')
      b.addEventListener('click', (e) => {
        if (e.target.closest('[data-save]')) return
        go('detail', { slug: b.dataset.slug })
      })
  })
  root.querySelectorAll('[data-save]').forEach((b) =>
    b.addEventListener('click', async (e) => {
      e.stopPropagation()
      e.preventDefault()
      await toggleSave(b.dataset.save)
    }),
  )
  root.querySelectorAll('[data-tour-status],[data-tour-open]').forEach((b) => {
    if (b.dataset.bound) return
    b.dataset.bound = '1'
    b.addEventListener('click', () => openTourStatus(b.dataset.tourStatus ?? b.dataset.tourOpen))
  })
  root.querySelectorAll('[data-agent]').forEach((b) =>
    b.addEventListener('click', () => openAgentProfile(b.dataset.agent)),
  )
  root.querySelectorAll('[data-close-ai]').forEach((b) =>
    b.addEventListener('click', () => go(state.lastTab ?? 'home')),
  )
}

export const toggleSave = async (id) => {
  if (!state.user?.id) {
    go('login')
    toast('Sign in to save homes', false)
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
  state.lastTab = SCREENS[state.route.name]?.tab ?? 'home'
  if (params.prefill) state.aiPrefill = params.prefill
  go('ai', params)
}

/* ---------------- events ---------------- */
document.addEventListener('route', (e) => render(e.detail))
document.addEventListener('refresh', (e) => render({ keepScroll: true, ...e.detail }))
document.addEventListener('open-ai', (e) => openAi(e.detail ?? {}))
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

  // deep link: /?p=slug
  if (params.get('p')) {
    state.history = [{ name: 'home', params: {} }]
    go('detail', { slug: params.get('p') })
    return
  }
  const tab = params.get('tab')
  if (tab && SCREENS[tab]) {
    state.history = [{ name: 'home', params: {} }]
    go(tab)
    return
  }
  if (params.get('screen') === 'onboard') {
    go('onboarding', { index: 0 })
    return
  }

  if (state.user?.id) {
    state.history = [{ name: 'home', params: {} }]
    go('home')
  } else {
    state.history = []
    go('onboarding', { index: 0 })
  }
}

boot()

/* expose for debugging in console */
window.__estateiq = { state, go, api }
