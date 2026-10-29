/* ==========================================================
   EstateIQ — onboarding, auth, home
   ========================================================== */
import { icon, esc, priceLabel, state, api, go, toast, sheet, sheetShell, clamp } from './core.js'
import { propertyCard, miniCard, section, topBar, tabBar, specRow, emptyState, mapSvg, orb } from './components.js'

/* ---------------- onboarding ---------------- */
const SLIDES = [
  {
    img: '/static/img/villa-ocean.webp',
    title: 'AI powered Real Estate',
    body: 'Find your perfect home with AI search, smart valuations & neighborhood insight',
  },
  {
    img: '/static/img/villa-aurora.webp',
    title: 'Search the way you speak',
    body: '“A 3-bed villa in Manhattan with a pool under $4,000” — the AI turns it into results',
  },
  {
    img: '/static/img/house-driveway.webp',
    title: 'Book a tour in seconds',
    body: 'Pick a day, pick a time, and track your tour from pending to confirmed',
  },
]

export const onboarding = (index = 0) => {
  const s = SLIDES[clamp(index, 0, SLIDES.length - 1)]
  return `
  <div class="screen no-nav" data-screen="onboarding">
    <div class="aura"></div>
    <div class="statusbar"><span>9:41</span><span class="sb-right">${icon.locate('style="width:13px;height:13px"')}•••</span></div>
    <div class="onboard-hero" style="margin-top:8px">
      <img src="${s.img}" alt="Featured luxury home" />
    </div>
    <div class="page" style="gap:16px;margin-top:-6px">
      <div class="row gap-8" style="justify-content:center">
        ${SLIDES.map((_, i) => `<i style="width:${i === index ? 18 : 6}px;height:6px;border-radius:999px;background:${i === index ? 'var(--ink)' : 'var(--ink-25)'};display:block"></i>`).join('')}
      </div>
      <div style="text-align:center;padding:0 6px">
        <h1 class="h-display" style="font-size:31px">${esc(s.title)}</h1>
        <p class="muted" style="margin-top:10px;font-size:13.5px;line-height:1.55">${esc(s.body)}</p>
      </div>
      <div class="stack gap-10" style="margin-top:6px">
        <button class="btn btn-primary btn-block" data-onboard-next>${index === SLIDES.length - 1 ? 'Get started' : 'Continue'}</button>
        <button class="btn btn-ghost btn-block" data-nav="login">Sign in</button>
      </div>
      <div class="row gap-6" style="justify-content:center;color:var(--ink-40);font-size:11px;margin-top:2px">
        ${icon.lock('style="width:12px;height:12px"')} Your data stays private
      </div>
    </div>
  </div>`
}

/* ---------------- login / signup ---------------- */
export const login = (mode = 'signin') => {
  const isSignup = mode === 'signup'
  return `
  <div class="screen no-nav" data-screen="login">
    <div class="aura"></div>
    <div class="statusbar"><span>9:41</span><span class="sb-right">•••</span></div>
    ${topBar({ back: true })}
    <div class="page" style="gap:18px">
      <div style="text-align:center">
        <div class="row gap-6" style="justify-content:center;margin-bottom:14px">
          <span style="width:46px;height:46px;border-radius:14px;background:var(--ink);color:#fff;display:grid;place-items:center">${icon.building('style="width:24px;height:24px"')}</span>
        </div>
        <h1 class="h1" style="font-size:27px">${isSignup ? 'Create your account' : 'Welcome back'}</h1>
        <p class="tiny" style="margin-top:7px">${isSignup ? "We'll personalise your experience." : 'Sign in to pick up where you left off.'}</p>
      </div>

      <form class="stack gap-12" data-auth-form="${isSignup ? 'signup' : 'login'}" novalidate>
        ${isSignup ? `<label class="field"><span>Name</span><input name="name" type="text" placeholder="John Carter" autocomplete="name" /></label>` : ''}
        <label class="field"><span>Email</span><input name="email" type="email" placeholder="john@gmail.com" autocomplete="email" required /></label>
        <label class="field">
          <span>Password</span>
          <div style="position:relative">
            <input name="password" type="password" placeholder="At least 6 characters" autocomplete="${isSignup ? 'new-password' : 'current-password'}" required style="padding-right:52px" />
            <button type="button" data-toggle-pw aria-label="Show password" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);width:40px;height:40px;display:grid;place-items:center;color:var(--ink-40)">${icon.eye('style="width:19px;height:19px"')}</button>
          </div>
        </label>
        <div class="row" style="justify-content:flex-end">
          <button type="button" class="tiny strong" data-forgot style="color:var(--ink-55)">Forgot password?</button>
        </div>
        <p class="tiny" data-auth-error style="color:var(--red);display:none"></p>
        <button class="btn btn-primary btn-block" type="submit">${isSignup ? 'Create account' : 'Sign in'}</button>
      </form>

      <div class="row gap-12" style="color:var(--ink-40);font-size:11.5px">
        <span class="divider" style="flex:1"></span>OR<span class="divider" style="flex:1"></span>
      </div>

      <div class="stack gap-10">
        <button class="social-btn" data-guest>${icon.google()} Continue with Google</button>
        <button class="social-btn" data-guest>${icon.apple()} Continue with Apple</button>
        <button class="social-btn" data-guest>${icon.globe('style="width:19px;height:19px"')} Continue as guest</button>
      </div>

      <p class="tiny" style="text-align:center;margin-top:4px">
        ${isSignup ? 'Already have an account?' : 'Not a member?'}
        <button class="strong" data-nav="${isSignup ? 'login' : 'signup'}" style="text-decoration:underline">${isSignup ? 'Sign in' : 'Register'}</button>
      </p>
    </div>
  </div>`
}

export const bindLogin = (root) => {
  const form = root.querySelector('[data-auth-form]')
  const err = root.querySelector('[data-auth-error]')
  const showErr = (m) => {
    err.textContent = m
    err.style.display = m ? 'block' : 'none'
  }
  root.querySelector('[data-toggle-pw]')?.addEventListener('click', (e) => {
    const input = form.querySelector('input[name=password]')
    input.type = input.type === 'password' ? 'text' : 'password'
    e.currentTarget.innerHTML = input.type === 'password' ? icon.eye() : icon.close()
  })
  root.querySelector('[data-forgot]')?.addEventListener('click', () =>
    toast('Password reset link sent to your email (demo).'),
  )
  form?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const btn = form.querySelector('button[type=submit]')
    const data = Object.fromEntries(new FormData(form))
    btn.disabled = true
    btn.textContent = 'Please wait…'
    try {
      const endpoint = form.dataset.authForm === 'signup' ? '/auth/signup' : '/auth/login'
      const res = await api.post(endpoint, data)
      state.user = res.user
      await bootstrapData()
      document.dispatchEvent(new CustomEvent('auth', { detail: res.user }))
      go('home')
      toast(`Welcome, ${res.user.name.split(' ')[0]}!`)
    } catch (ex) {
      showErr(ex.message)
      btn.disabled = false
      btn.textContent = form.dataset.authForm === 'signup' ? 'Create account' : 'Sign in'
    }
  })
  root.querySelectorAll('[data-guest]').forEach((b) =>
    b.addEventListener('click', async () => {
      try {
        const res = await api.post('/auth/guest')
        state.user = res.user
        await bootstrapData()
        document.dispatchEvent(new CustomEvent('auth', { detail: res.user }))
        go('home')
        toast('Browsing as a guest')
      } catch (ex) {
        toast(ex.message, false)
      }
    }),
  )
}

export const bootstrapData = async () => {
  const data = await api.get('/bootstrap')
  state.properties = data.properties
  state.saved = data.saved
  state.tours = data.tours
  state.reports = data.reports
  state.cities = data.cities
  state.user = data.user
  return data
}

/* ---------------- home ---------------- */
export const home = () => {
  const properties = state.properties
  const featured = properties.find((p) => p.tags?.includes('Prime Rent')) ?? properties[0]
  const recs = properties.filter((p) => p.purpose === 'buy').slice(0, 5)
  const nearby = properties.filter((p) => p.city === 'New York').slice(0, 4)
  const firstName = (state.user?.name ?? 'there').split(' ')[0]

  return `
  <div class="screen" data-screen="home">
    <div class="aura"></div>
    <div class="statusbar"><span>9:40 PM</span><span class="sb-right">${icon.locate('style="width:12px;height:12px"')}•••<b style="font-size:10px">100%</b></span></div>

    <div class="page" style="padding-top:8px;gap:16px">
      <header class="row gap-12">
        <button class="icon-btn" data-location aria-label="Change location">${icon.pin()}</button>
        <div class="grow">
          <div class="tiny" style="color:var(--ink-40)">Location</div>
          <button class="row gap-4" data-location style="font-family:var(--font-head);font-weight:800;font-size:15px;letter-spacing:-.02em">
            ${esc(state.filters.city || 'New York, NY')} ${icon.chevronDown('style="width:14px;height:14px"')}
          </button>
        </div>
        <button class="icon-btn" data-alerts aria-label="Notifications">${icon.bell('style="width:18px;height:18px"')}</button>
        <button data-nav="profile" aria-label="Your profile" style="flex:none">
          <img class="avatar avatar-44" src="${esc(state.user?.avatar || '/static/img/agent-3.webp')}" alt="Your profile" />
        </button>
      </header>

      <h1 class="h-display">AI Knows Your<br/>Next Home</h1>

      <button class="search" data-open-ai-search>
        ${icon.sparkles('style="color:var(--violet)"')}
        <span class="grow" style="text-align:left;color:var(--ink-40);font-size:14.5px;font-weight:500">AI Search properties…</span>
        ${icon.sliders('style="color:var(--ink-55)"')}
      </button>

      ${
        featured
          ? `<article class="prop-card" style="border-radius:var(--r-xl)" data-slug="${esc(featured.slug)}" role="button" tabindex="0">
              <div class="thumb" style="aspect-ratio:1/.86">
                <img src="${esc(featured.hero)}" alt="${esc(featured.title)}" />
                <span class="pill" style="position:absolute;top:12px;left:12px">${icon.flame('style="width:12px;height:12px"')} ${esc(featured.tags?.[0] ?? 'Prime Rent')}</span>
                <span class="icon-btn dark" style="position:absolute;top:10px;right:10px;width:38px;height:38px">${icon.arrowUpRight('style="width:17px;height:17px"')}</span>
                <div style="position:absolute;left:12px;right:12px;bottom:12px;background:rgba(255,255,255,.86);backdrop-filter:blur(18px);border-radius:20px;padding:12px 6px;display:flex;align-items:center;box-shadow:0 10px 24px -14px rgba(13,15,18,.6)">
                  <div style="flex:1;text-align:center">
                    <div class="row gap-4" style="justify-content:center;color:var(--ink-55);font-size:11px;font-weight:600">${icon.area('style="width:13px;height:13px"')}Area</div>
                    <div style="font-weight:750;font-size:13px;margin-top:2px">${featured.area_sqft >= 10000 ? `${Math.round(featured.area_sqft / 10.764)} m²` : `${featured.area_sqft.toLocaleString()} sqft`}</div>
                  </div>
                  <span style="width:1px;height:30px;background:var(--line)"></span>
                  <div style="flex:1;text-align:center">
                    <div class="row gap-4" style="justify-content:center;color:var(--ink-55);font-size:11px;font-weight:600">${icon.bed('style="width:13px;height:13px"')}Rooms</div>
                    <div style="font-weight:750;font-size:13px;margin-top:2px">${featured.beds} Bed</div>
                  </div>
                  <span style="width:1px;height:30px;background:var(--line)"></span>
                  <div style="flex:1;text-align:center">
                    <div class="row gap-4" style="justify-content:center;color:var(--ink-55);font-size:11px;font-weight:600">${icon.car('style="width:13px;height:13px"')}Parking</div>
                    <div style="font-weight:750;font-size:13px;margin-top:2px">${featured.parking >= 2 ? 'Dual Garage' : `${featured.parking} Spot`}</div>
                  </div>
                </div>
              </div>
            </article>`
          : ''
      }

      <div>
        ${section('Recommendation', `<button class="more" data-nav="explore">See all ${icon.chevronRight()}</button>`)}
        <div class="rail tight">
          ${recs.map(miniCard).join('')}
        </div>
      </div>

      <div>
        ${section('Explore by category', `<button class="more" data-nav="explore">Filters ${icon.sliders()}</button>`)}
        <div class="cat-grid">
          ${[
            { label: 'New Listing', kind: 'house', img: '/static/img/house-suburban.webp' },
            { label: 'New Project', kind: 'villa', img: '/static/img/villa-sunset.webp' },
            { label: 'Open House', kind: 'apartment', img: '/static/img/kitchen-1.webp' },
            { label: 'Price Reduced', kind: '', img: '/static/img/house-classic.webp' },
          ]
            .map(
              (c) => `<button class="cat-card" data-category="${c.kind}" data-cat-label="${esc(c.label)}">
                <img src="${c.img}" alt="${esc(c.label)}" loading="lazy" />
                <span class="shade"></span>
                <span class="meta"><span>${esc(c.label)}</span><i>${icon.arrowUpRight()}</i></span>
              </button>`,
            )
            .join('')}
        </div>
      </div>

      <div>
        ${section('Homes near you', `<span class="tiny">${nearby.length} nearby</span>`)}
        <div class="stack gap-12">${nearby.slice(0, 2).map((p) => propertyCard(p)).join('')}</div>
      </div>

      <button class="dark-card" data-nav="ai" style="padding:18px;width:100%;text-align:left;display:flex;align-items:center;gap:14px">
        <span class="ai-orb-hero xs"></span>
        <span class="grow">
          <span class="h3" style="display:block;color:#fff">AI Finds Your Perfect Place</span>
          <span class="tiny" style="display:block;margin-top:3px">Ask in plain English — get matched homes</span>
        </span>
        ${icon.arrowRight('style="width:18px;height:18px;color:rgba(255,255,255,.7)"')}
      </button>
    </div>
    ${tabBar('home')}
  </div>`
}

export const bindHome = (root) => {
  root.querySelector('[data-open-ai-search]')?.addEventListener('click', () =>
    document.dispatchEvent(new CustomEvent('open-ai', { detail: { focus: true } })),
  )
  root.querySelectorAll('[data-category]').forEach((b) =>
    b.addEventListener('click', () => {
      state.filters.kind = b.dataset.category
      state.filters.q = ''
      go('explore')
    }),
  )
  root.querySelector('[data-location]')?.addEventListener('click', openCityPicker)
  root.querySelector('[data-alerts]')?.addEventListener('click', () =>
    toast(`${state.tours.length} tour${state.tours.length === 1 ? '' : 's'} · ${state.reports.length} open report(s)`),
  )
}

export const openCityPicker = () => {
  const cities = ['All cities', ...state.cities]
  sheet(
    sheetShell(
      'Choose location',
      `<div class="stack gap-8">${cities
        .map(
          (c) => `<button class="list-row" data-pick-city="${esc(c)}">
        <span class="ico">${icon.pin()}</span>
        <span class="grow"><span class="h3" style="display:block;font-size:14px">${esc(c)}</span>
        <span class="tiny">${c === 'All cities' ? 'Every listing' : `${state.properties.filter((p) => p.city === c).length} homes`}</span></span>
        ${state.filters.city === c || (!state.filters.city && c === 'All cities') ? icon.check('style="width:18px;height:18px"') : ''}
      </button>`,
        )
        .join('')}</div>`,
    ),
    {
      onMount: (panel, close) => {
        panel.querySelectorAll('[data-pick-city]').forEach((b) =>
          b.addEventListener('click', () => {
            state.filters.city = b.dataset.pickCity === 'All cities' ? '' : b.dataset.pickCity
            close()
            document.dispatchEvent(new CustomEvent('refresh'))
          }),
        )
      },
    },
  )
}
