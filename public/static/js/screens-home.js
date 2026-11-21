/* ==========================================================
   XpropertyHub — onboarding, auth, data bootstrap
   ========================================================== */
import { icon, esc, state, api, go, toast, sheet, sheetShell, clamp } from './core.js'
import { topBar } from './components.js'

/* ---------------- onboarding ---------------- */
const SLIDES = [
  {
    img: '/static/img/villa-aurora.webp',
    tag: 'Satellite parcel map',
    title: 'Every parcel, on the map',
    mm: 'မြေကွက်တိုင်း မြေပုံပေါ်မှာ',
    body: 'Browse Mandalay by township with verified parcel pins, drawn boundaries and holder-only transfer history.',
  },
  {
    img: '/static/img/house-classic.webp',
    tag: 'Verified registry',
    title: 'Check the deed before you buy',
    mm: 'မဝယ်ခင် ဂရန်စာချုပ် စစ်ဆေးပါ',
    body: 'Claim your parcel, upload the grant deed and let the registry show every transfer on record.',
  },
  {
    img: '/static/img/villa-ocean.webp',
    tag: 'AI assistant',
    title: 'Ask in Burmese or English',
    mm: 'မြန်မာလို အင်္ဂလိပ်လို မေးနိုင်ပါတယ်',
    body: '“ချမ်းအေးသာစံမှာ သိန်း ၄၀၀၀ အောက် အိမ်” — the assistant turns it into a ranked shortlist.',
  },
]

export const onboarding = (index = 0) => {
  const i = clamp(index, 0, SLIDES.length - 1)
  const s = SLIDES[i]
  return `
  <div class="screen no-nav" data-screen="onboarding">
    <div class="aura"></div>
    <div class="statusbar"><span>9:41</span><span class="sb-right">${icon.locate('style="width:13px;height:13px"')}•••</span></div>
    <div class="onboard-hero">
      <img src="${s.img}" alt="Mandalay property" />
      <span class="pill dark" style="position:absolute;top:14px;left:14px">${esc(s.tag)}</span>
    </div>
    <div class="page" style="gap:15px;margin-top:-4px">
      <div class="row gap-6" style="justify-content:center">
        ${SLIDES.map((_, n) => `<i style="width:${n === i ? 18 : 6}px;height:6px;border-radius:999px;background:${n === i ? 'var(--gold)' : 'rgba(11,20,32,.2)'};display:block"></i>`).join('')}
      </div>
      <div style="text-align:center;padding:0 4px">
        <h1 class="h-display" style="font-size:28px;line-height:1.15">${esc(s.title)}</h1>
        <div class="mm" style="margin-top:6px">${esc(s.mm)}</div>
        <p class="muted" style="margin-top:9px;font-size:13px;line-height:1.55">${esc(s.body)}</p>
      </div>
      <div class="stack gap-10" style="margin-top:4px">
        <button class="btn btn-primary btn-block" data-onboard-next>${i === SLIDES.length - 1 ? 'Get started' : 'Continue'}</button>
        <button class="btn btn-ghost btn-block" data-nav="login">I already have an account</button>
      </div>
      <div class="row gap-6" style="justify-content:center;color:var(--ink-40);font-size:11px">
        ${icon.lock('style="width:12px;height:12px"')} Holder records stay private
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
    <div class="page" style="gap:16px">
      <div style="text-align:center">
        <div class="row" style="justify-content:center;margin-bottom:12px">
          <span class="brand-mark">${icon.pin()}</span>
        </div>
        <h1 class="h1" style="font-size:25px">${isSignup ? 'Create your account' : 'Welcome back'}</h1>
        <div class="mm" style="margin-top:4px">${isSignup ? 'အကောင့်ဖွင့်ပါ' : 'ပြန်လည်ဝင်ရောက်ပါ'}</div>
      </div>

      <form class="stack gap-11" data-auth-form="${isSignup ? 'signup' : 'login'}" novalidate>
        ${isSignup ? `<label class="field"><span>Full name</span><input name="name" type="text" placeholder="Daw Su Mon" autocomplete="name" /></label>` : ''}
        <label class="field"><span>Email</span><input name="email" type="email" placeholder="you@example.com" autocomplete="email" required /></label>
        <label class="field">
          <span>Password</span>
          <div style="position:relative">
            <input name="password" type="password" placeholder="At least 6 characters" autocomplete="${isSignup ? 'new-password' : 'current-password'}" required style="padding-right:50px" />
            <button type="button" data-toggle-pw aria-label="Show password" class="pw-toggle">${icon.eye('style="width:18px;height:18px"')}</button>
          </div>
        </label>
        ${
          isSignup
            ? `<label class="field"><span>Township</span>
                <select name="township">
                  ${state.townships.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
                  <option value="Mandalay">Elsewhere in Mandalay</option>
                </select>
              </label>
              <label class="field"><span>I am a</span>
                <select name="role">
                  <option value="buyer">Buyer / renter</option>
                  <option value="owner">Parcel owner</option>
                  <option value="agent">Agent / broker</option>
                </select>
              </label>`
            : ''
        }
        <p class="tiny" data-auth-error style="color:var(--danger);display:none"></p>
        <button class="btn btn-primary btn-block" type="submit" style="margin-top:2px">${isSignup ? 'Create account' : 'Sign in'}</button>
      </form>

      <div class="row gap-10" style="color:var(--ink-35);font-size:11px">
        <span class="divider" style="flex:1"></span>OR<span class="divider" style="flex:1"></span>
      </div>

      <div class="stack gap-9">
        <button class="social-btn" data-guest>${icon.google()} Continue with Google</button>
        <button class="social-btn" data-guest>${icon.apple()} Continue with Apple</button>
        <button class="social-btn" data-guest>${icon.globe('style="width:18px;height:18px"')} Continue as guest</button>
      </div>

      <p class="tiny" style="text-align:center">
        ${isSignup ? 'Already have an account?' : 'New to XpropertyHub?'}
        <button class="strong" data-nav="${isSignup ? 'login' : 'signup'}" style="text-decoration:underline">${isSignup ? 'Sign in' : 'Register'}</button>
      </p>
    </div>
  </div>`
}

export const bindLogin = (root) => {
  const form = root.querySelector('[data-auth-form]')
  const err = root.querySelector('[data-auth-error]')
  const showErr = (m) => {
    if (!err) return
    err.textContent = m
    err.style.display = m ? 'block' : 'none'
  }
  root.querySelector('[data-toggle-pw]')?.addEventListener('click', (e) => {
    const input = form.querySelector('input[name=password]')
    input.type = input.type === 'password' ? 'text' : 'password'
    e.currentTarget.innerHTML = input.type === 'password' ? icon.eye() : icon.close()
  })
  form?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const btn = form.querySelector('button[type=submit]')
    const data = Object.fromEntries(new FormData(form))
    btn.disabled = true
    const label = btn.textContent
    btn.textContent = 'Please wait…'
    try {
      const endpoint = form.dataset.authForm === 'signup' ? '/auth/signup' : '/auth/login'
      const res = await api.post(endpoint, data)
      state.user = res.user
      await bootstrapData()
      go('explore')
      toast(`Welcome, ${String(res.user.name).split(' ').slice(-1)[0]}!`)
    } catch (ex) {
      showErr(ex.message)
      btn.disabled = false
      btn.textContent = label
    }
  })
  root.querySelectorAll('[data-guest]').forEach((b) =>
    b.addEventListener('click', async () => {
      try {
        const res = await api.post('/auth/guest')
        state.user = res.user
        await bootstrapData()
        go('explore')
        toast('Browsing as a guest')
      } catch (ex) {
        toast(ex.message, false)
      }
    }),
  )
}

export const bootstrapData = async () => {
  const data = await api.get('/bootstrap')
  state.properties = data.properties ?? []
  state.saved = data.saved ?? []
  state.liked = data.liked ?? []
  state.tours = data.tours ?? []
  state.reports = data.reports ?? []
  state.threads = data.threads ?? []
  state.verifications = data.verifications ?? []
  state.parcels = data.parcels ?? []
  state.fractional = data.fractional ?? []
  state.townships = data.townships ?? []
  state.user = data.user
  return data
}

/* ---------------- township picker ---------------- */
export const openTownshipPicker = () => {
  const options = ['All townships', ...state.townships]
  sheet(
    sheetShell(
      'Choose township',
      `<div class="stack gap-7">${options
        .map((t) => {
          const count = t === 'All townships' ? state.properties.length : state.properties.filter((p) => p.township === t).length
          const on = t === 'All townships' ? !state.filters.township : state.filters.township === t
          return `<button class="list-row" data-pick-town="${esc(t)}">
            <span class="ico">${icon.pin()}</span>
            <span class="grow">
              <span class="h3" style="display:block;font-size:13.5px">${esc(t)}</span>
              <span class="tiny">${count} parcel${count === 1 ? '' : 's'}</span>
            </span>
            ${on ? icon.check('style="width:17px;height:17px;color:var(--gold)"') : ''}
          </button>`
        })
        .join('')}</div>`,
    ),
    {
      onMount: (panel, close) => {
        panel.querySelectorAll('[data-pick-town]').forEach((b) =>
          b.addEventListener('click', () => {
            state.filters.township = b.dataset.pickTown === 'All townships' ? '' : b.dataset.pickTown
            close()
            document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
          }),
        )
      },
    },
  )
}
