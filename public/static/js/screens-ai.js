/* ==========================================================
   EstateIQ — AI assistant, AI photo analysis, rent/owner tools
   ========================================================== */
import { icon, esc, priceLabel, state, api, go, toast, sheet, sheetShell, closeSheet, compact, money, esc as e } from './core.js'
import { propertyCard, section, topBar, tabBar, orb } from './components.js'

/* ---------------- AI assistant (full screen) ---------------- */
export const aiScreen = () => {
  const messages = state.aiMessages
  const hasChat = messages.length > 0

  return `
  <div class="screen no-nav" data-screen="ai" style="display:flex;flex-direction:column;overflow:hidden;padding-bottom:0">
    <div class="aura"></div>
    <div class="statusbar"><span>9:41</span><span class="sb-right">•••</span></div>

    <div class="row gap-12" style="padding:6px 20px 12px;position:relative;z-index:2">
      <div class="grow">
        <div class="tiny" style="color:var(--ink-40)">EstateIQ · AI Assistant</div>
        <h1 class="h2" style="font-size:21px">${hasChat ? 'Your search' : 'AI Assistant'}</h1>
      </div>
      ${
        hasChat
          ? `<button class="icon-btn" data-ai-reset aria-label="New chat">${icon.refresh()}</button>`
          : ''
      }
      <button class="icon-btn" data-close-ai aria-label="Close">${icon.close()}</button>
    </div>

    <div class="screen" data-ai-scroll style="padding:0 20px 200px;flex:1">
      ${
        hasChat
          ? `<div class="stack gap-12" data-ai-thread></div>`
          : `
        <div class="stack" style="align-items:center;text-align:center;gap:12px;padding:16px 0 20px">
          <div class="ai-orb-hero"></div>
          <h2 class="h1" style="font-size:25px;line-height:1.18;max-width:270px">AI Finds Your<br/>Perfect Place Faster</h2>
          <p class="tiny" style="max-width:260px;line-height:1.5">Describe the home in your own words — I'll search, price-check and shortlist it.</p>
        </div>

        <div class="cat-grid" style="gap:9px;margin-bottom:18px">
          ${[
            { k: 'nearby', icon: 'pin', t: 'Nearby Homes', s: 'Best home finder' },
            { k: 'smart', icon: 'search', t: 'Smart Search', s: 'Fast home search' },
            { k: 'price', icon: 'trend', t: 'Price Insights', s: 'Market value view' },
          ]
            .map(
              (c) => `<button class="card" data-ai-tile="${c.k}" style="padding:14px;text-align:left">
                <span class="ico" style="width:34px;height:34px;border-radius:11px;background:var(--ink-06);display:grid;place-items:center;color:var(--ink-70);margin-bottom:10px">${icon[c.icon]('style="width:17px;height:17px"')}</span>
                <div class="h3" style="font-size:13px">${c.t}</div>
                <div class="tiny" style="font-size:11px;margin-top:1px">${c.s}</div>
              </button>`,
            )
            .join('')}
        </div>

        <div class="micro" style="margin-bottom:9px">Try asking</div>
        <div class="stack gap-8">
          ${[
            'A 3-bed villa in Manhattan with a pool under $4,000/month',
            'Cheapest 2-bed home in San Jose to buy',
            'Luxury villa with sea view and parking',
            'Family house in Sydney with a garden under $3M',
          ]
            .map(
              (s) => `<button class="list-row" data-ai-ask="${esc(s)}" style="padding:12px 14px">
                <span class="ico violet" style="width:32px;height:32px;border-radius:10px">${icon.sparkles('style="width:15px;height:15px"')}</span>
                <span class="grow tiny" style="font-weight:550;color:var(--ink);text-align:left">${esc(s)}</span>
                ${icon.arrowUpRight('style="width:15px;height:15px;color:var(--ink-25)"')}
              </button>`,
            )
            .join('')}
        </div>`
      }
    </div>

    <div style="position:absolute;left:0;right:0;bottom:0;z-index:5;padding:10px 16px calc(14px + var(--safe-b));background:linear-gradient(180deg,rgba(244,242,239,0) 0%,var(--paper) 34%)">
      <form class="search" data-ai-form style="height:58px;padding-left:8px;padding-right:6px;gap:8px">
        <button type="button" class="icon-btn sm" data-ai-attach aria-label="Add photo" style="box-shadow:none;background:var(--ink-06)">${icon.plus()}</button>
        <input name="q" placeholder="Ask anything…" autocomplete="off" aria-label="Ask the AI assistant" />
        <button type="button" class="icon-btn sm" data-ai-mic aria-label="Voice search" style="box-shadow:none;background:var(--ink-06)">${icon.mic()}</button>
        <button type="submit" class="btn btn-primary btn-icon" aria-label="Send" style="width:44px;height:44px;flex:none">${icon.send()}</button>
      </form>
    </div>
  </div>`
}

const aiBubble = (role, html) => `
  <div class="bubble ${role === 'user' ? 'user' : 'bot'} fade-in">${html}</div>`

export const aiResultCard = (p) => `
  <button class="card" data-slug="${esc(p.slug)}" style="padding:9px;display:flex;gap:11px;width:100%;text-align:left;box-shadow:inset 0 0 0 1px var(--line);background:#fff">
    <img src="${esc(p.hero)}" alt="${esc(p.title)}" style="width:74px;height:74px;border-radius:13px;object-fit:cover;flex:none" loading="lazy" />
    <div class="grow" style="min-width:0">
      <div class="row gap-6" style="justify-content:space-between">
        <span class="tiny strong truncate">${esc(p.title)}</span>
        <span class="pill green" style="height:20px;font-size:10px;padding:0 8px">${p.matchScore}% fit</span>
      </div>
      <div class="price" style="font-size:14px;margin:2px 0 1px">${priceLabel(p)}</div>
      <div class="tiny truncate" style="color:var(--ink-40);font-size:11.5px">${esc(p.city)} · ${p.beds} bed · ${p.reasons?.[0] ?? ''}</div>
    </div>
  </button>`

const renderThread = (root) => {
  const thread = root.querySelector('[data-ai-thread]')
  if (!thread) return
  thread.innerHTML = state.aiMessages
    .map((m) => {
      if (m.role === 'user') return aiBubble('user', esc(m.text))
      const cards = (m.results ?? []).slice(0, 3).map(aiResultCard).join('')
      return aiBubble(
        'bot',
        `<div style="margin-bottom:${cards ? 10 : 0}px">${esc(m.text)}</div>
         ${cards ? `<div class="stack gap-8" style="max-width:100%">${cards}</div>` : ''}
         <div class="row gap-8" style="margin-top:${cards ? 10 : 0}px">
           <button class="pill" data-ai-refine="cheaper" style="height:26px;font-size:11px;background:var(--ink-06)">Cheaper</button>
           <button class="pill" data-ai-refine="more beds" style="height:26px;font-size:11px;background:var(--ink-06)">More beds</button>
           <button class="pill" data-ai-refine="with a pool" style="height:26px;font-size:11px;background:var(--ink-06)">With pool</button>
         </div>`,
      )
    })
    .join('')
  const scroller = root.querySelector('[data-ai-scroll]')
  if (scroller) scroller.scrollTop = scroller.scrollHeight
}

export const bindAi = (root) => {
  const form = root.querySelector('[data-ai-form]')
  const input = form?.querySelector('input[name=q]')

  const ask = async (text) => {
    if (!text?.trim()) return
    state.aiMessages.push({ role: 'user', text })
    document.dispatchEvent(new CustomEvent('refresh'))
    setTimeout(() => {
      const r = document.querySelector('[data-screen="ai"]')
      const scroller = r?.querySelector('[data-ai-scroll]')
      if (scroller) scroller.scrollTop = scroller.scrollHeight
    }, 20)

    try {
      const res = await api.post('/ai/search', { query: text })
      state.aiMessages.push({ role: 'bot', text: res.answer, results: res.results, criteria: res.criteria })
    } catch (ex) {
      state.aiMessages.push({ role: 'bot', text: 'Something went wrong reaching the matching service. Try again.' })
    }
    document.dispatchEvent(new CustomEvent('refresh'))
  }

  form?.addEventListener('submit', (ev) => {
    ev.preventDefault()
    const text = input.value
    input.value = ''
    ask(text)
  })

  root.querySelectorAll('[data-ai-ask]').forEach((b) => b.addEventListener('click', () => ask(b.dataset.aiAsk)))
  root.querySelectorAll('[data-ai-refine]').forEach((b) =>
    b.addEventListener('click', () => ask(`Show me options ${b.dataset.aiRefine}`)),
  )
  root.querySelectorAll('[data-ai-tile]').forEach((b) =>
    b.addEventListener('click', () => {
      const map = {
        nearby: 'Homes near me with 2 or more bedrooms',
        smart: 'A modern house for sale under $2.5M with parking',
        price: 'Which homes are the best value per square foot?',
      }
      ask(map[b.dataset.aiTile])
    }),
  )
  root.querySelector('[data-ai-reset]')?.addEventListener('click', () => {
    state.aiMessages = []
    document.dispatchEvent(new CustomEvent('refresh'))
  })
  root.querySelector('[data-ai-attach]')?.addEventListener('click', () => openPhotoAnalysis())
  root.querySelector('[data-ai-mic]')?.addEventListener('click', () => {
    const prompts = ['villa with pool under $4,000', 'cheapest family house in Sydney', 'luxury sea view']
    input.value = prompts[Math.floor(Math.random() * prompts.length)]
    input.focus()
    toast('Voice captured (demo)')
  })
  if (form) renderThread(root)

  if (state.aiPrefill) {
    const text = state.aiPrefill
    state.aiPrefill = null
    setTimeout(() => ask(text), 120)
  }
}

/* ---------------- AI photo analysis ---------------- */
const ISSUES = [
  { issue: 'Water leakage', category: 'Plumbing', location: 'Bathroom', priority: 'urgent' },
]

export const openPhotoAnalysis = ({ propertyId = null } = {}) => {
  const form = {
    photo: '',
    note: '',
    issue: 'Water leakage',
    category: 'Plumbing',
    location: 'Bathroom',
    priority: 'urgent',
    confidence: 'High confidence',
  }

  const body = `
    <div class="row gap-10" style="margin-bottom:14px">
      <div class="ai-orb-hero xs" style="width:44px;height:44px"></div>
      <div class="grow">
        <div class="h3">Let AI analyse your photo</div>
        <div class="tiny">Detects the issue, category, location and priority</div>
      </div>
    </div>

    <div class="dropzone${form.photo ? ' has-photo' : ''}" data-drop style="margin-bottom:10px">
      ${
        form.photo
          ? `<img src="${form.photo}" alt="Issue photo" />`
          : `<div style="display:grid;gap:6px;justify-items:center">
               <span style="color:var(--ink-40)">${icon.camera('style="width:26px;height:26px"')}</span>
               <span class="tiny strong" style="color:var(--ink)">Add a photo of the problem</span>
               <span class="tiny" style="font-size:11px">JPEG or PNG · up to 5 photos</span>
             </div>`
      }
    </div>
    <input type="file" accept="image/*" data-file hidden />
    <div class="row gap-8" style="margin-bottom:16px">
      <button class="chip sm" data-add-photo>${icon.plus('style="width:13px;height:13px"')} Add more</button>
      <span class="tiny grow" style="text-align:right">${form.photo ? '1 photo added' : 'You can add up to 5 photos'}</span>
    </div>

    <label class="field" style="margin-bottom:16px">
      <span>Describe what you see (optional)</span>
      <textarea data-note placeholder="e.g. Water is spraying from the pipe under the bathroom sink">${esc(form.note)}</textarea>
    </label>

    <div class="between" style="margin-bottom:10px">
      <div class="h3">Issue details</div>
      <button class="tiny strong row gap-4" data-run-analysis style="color:var(--blue)">${icon.sparkles('style="width:13px;height:13px"')} Analyse</button>
    </div>

    <div class="stack gap-8" data-details>
      ${detailRow('droplet', 'Possible problem', form.issue, `<span class="pill green">${form.confidence}</span>`, 'issue', true)}
      ${detailRow('wrench', 'Suggested category', form.category, `<button class="tiny strong row gap-4" data-edit="category" style="color:var(--ink-55)">${icon.doc('style="width:12px;height:12px"')} Edit</button>`, 'category')}
      ${detailRow('pin', 'Suggested location', form.location, `<button class="tiny strong row gap-4" data-edit="location" style="color:var(--ink-55)">${icon.doc('style="width:12px;height:12px"')} Edit</button>`, 'location')}
      ${detailRow('clock', 'Suggested priority', PRIORITY_LABEL[form.priority], `<button class="tiny strong row gap-4" data-edit="priority" style="color:var(--ink-55)">${icon.doc('style="width:12px;height:12px"')} Edit</button>`, 'priority')}
    </div>

    <p class="tiny" style="margin-top:14px;line-height:1.55">
      The analysis runs on your device and is reviewed by your property manager before a technician is dispatched.
    </p>`

  const footer = `<button class="btn btn-primary btn-block" data-create-report>Create report ${icon.arrowRight('style="width:16px;height:16px"')}</button>`

  const panelRef = sheet(sheetShell('AI Analysis', body, { footer, left: 'back' }), {
    onMount: (panel, close) => {
      const details = panel.querySelector('[data-details]')
      const drop = panel.querySelector('[data-drop]')
      const file = panel.querySelector('[data-file]')
      const note = panel.querySelector('[data-note]')

      const redraw = () => {
        details.innerHTML = [
          detailRow('droplet', 'Possible problem', form.issue, `<span class="pill green">${form.confidence}</span>`, 'issue', true),
          detailRow('wrench', 'Suggested category', form.category, `<button class="tiny strong row gap-4" data-edit="category" style="color:var(--ink-55)">${icon.doc('style="width:12px;height:12px"')} Edit</button>`, 'category'),
          detailRow('pin', 'Suggested location', form.location, `<button class="tiny strong row gap-4" data-edit="location" style="color:var(--ink-55)">${icon.doc('style="width:12px;height:12px"')} Edit</button>`, 'location'),
          detailRow('clock', 'Suggested priority', PRIORITY_LABEL[form.priority], `<button class="tiny strong row gap-4" data-edit="priority" style="color:var(--ink-55)">${icon.doc('style="width:12px;height:12px"')} Edit</button>`, 'priority'),
        ].join('')
        bindEdits(panel, form, redraw)
        drop.classList.toggle('has-photo', !!form.photo)
        if (form.photo) drop.innerHTML = `<img src="${form.photo}" alt="Issue photo" />`
      }

      panel.querySelectorAll('[data-add-photo],[data-drop]').forEach((b) =>
        b.addEventListener('click', () => file.click()),
      )
      file?.addEventListener('change', () => {
        const f = file.files?.[0]
        if (!f) return
        const reader = new FileReader()
        reader.onload = () => {
          form.photo = reader.result
          redraw()
          runAnalysis()
        }
        reader.readAsDataURL(f)
      })
      note?.addEventListener('input', () => {
        form.note = note.value
      })

      const runAnalysis = async () => {
        try {
          const res = await api.post('/ai/analyse-photo', { note: form.note, hasPhoto: !!form.photo })
          form.issue = res.issue
          form.category = res.category
          form.location = res.location
          form.priority = res.priority
          form.confidence = res.confidence
          redraw()
          toast(`Detected: ${res.issue}`)
        } catch {
          toast('Analysis failed — fill in the details manually', false)
        }
      }

      panel.querySelector('[data-run-analysis]')?.addEventListener('click', runAnalysis)

      panel.querySelector('[data-create-report]')?.addEventListener('click', async () => {
        try {
          await api.post('/reports', {
            issue: form.issue,
            category: form.category,
            location: form.location,
            priority: form.priority,
            confidence: form.confidence,
            note: form.note,
            photo: form.photo ? 'attached' : '',
            propertyId,
          })
          const data = await api.get('/reports')
          state.reports = data.results
          close()
          toast('Report created — your manager has been notified')
          document.dispatchEvent(new CustomEvent('refresh'))
        } catch (ex) {
          if (ex.status === 401) {
            close()
            go('login')
            toast('Sign in to file a report', false)
          } else toast(ex.message, false)
        }
      })

      bindEdits(panel, form, redraw)
    },
  })

  return panelRef
}

const PRIORITY_LABEL = { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' }
const PRIORITY_CLASS = { low: 'pill', medium: 'pill amber', high: 'pill amber', urgent: 'pill red' }

const detailRow = (ico, label, value, right, key, first = false) => `
  <div class="list-row" style="box-shadow:${first ? 'inset 0 0 0 1px var(--line)' : 'var(--sh-card)'}">
    <span class="ico ${key === 'issue' ? 'blue' : key === 'category' ? 'violet' : key === 'location' ? 'blue' : 'amber'}">${icon[key === 'issue' ? 'info' : key === 'category' ? 'wrench' : key === 'location' ? 'pin' : 'clock']()}</span>
    <span class="grow">
      <span class="tiny" style="display:block;color:var(--ink-40);font-size:11px">${esc(label)}</span>
      <span class="h3" style="display:block;font-size:14px">${esc(value)}</span>
    </span>
    ${right}
  </div>`

const EDIT_OPTIONS = {
  category: ['Plumbing', 'Electrical', 'HVAC', 'Structural', 'Cosmetic', 'Fixtures & fittings', 'General'],
  location: ['Bathroom', 'Kitchen', 'Bedroom', 'Living room', 'Outdoor area', 'Garage', 'Hallway'],
  priority: ['low', 'medium', 'high', 'urgent'],
}

const bindEdits = (panel, form, redraw) => {
  panel.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      const key = b.dataset.edit
      sheet(
        sheetShell(`Edit ${key}`, `<div class="stack gap-8">${EDIT_OPTIONS[key]
          .map(
            (o) => `<button class="list-row" data-opt="${esc(o)}">
              <span class="grow h3" style="font-size:14px">${esc(key === 'priority' ? PRIORITY_LABEL[o] : o)}</span>
              ${form[key] === o ? icon.check('style="width:18px;height:18px"') : ''}
            </button>`,
          )
          .join('')}</div>`),
        {
          onMount: (p2, close2) => {
            p2.querySelectorAll('[data-opt]').forEach((ob) =>
              ob.addEventListener('click', () => {
                form[key] = ob.dataset.opt
                close2()
                redraw()
              }),
            )
          },
        },
      )
    }),
  )
}

/* ---------------- tenant / owner dashboard ---------------- */
export const tenantDashboard = () => {
  const due = Math.max(9, 3)
  return `
    <div class="dark-card" style="padding:16px;margin-bottom:14px">
      <div class="row gap-10" style="margin-bottom:13px">
        <span style="width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.12);display:grid;place-items:center">${icon.building('style="width:18px;height:18px"')}</span>
        <div class="grow">
          <div class="h3" style="color:#fff;font-size:14px">Apartment 3B</div>
          <div class="tiny row gap-4">${icon.pin('style="width:11px;height:11px"')} 25 Rue Example, Luxembourg</div>
        </div>
      </div>

      <div style="background:#fff;border-radius:16px;padding:14px">
        <div class="row gap-8" style="margin-bottom:4px">
          <span style="color:#f97316">${icon.sparkles('style="width:16px;height:16px"')}</span>
          <span class="h3" style="font-size:13.5px">AI Property Assistant</span>
        </div>
        <p class="tiny" style="line-height:1.45">Ask about rent, lease, property or maintenance.</p>
        <div class="row gap-8" style="margin-top:12px">
          <button class="pill" data-ask-rent style="height:28px;font-size:11px;background:var(--ink-06);color:var(--ink-70)">Next rent due?</button>
          <button class="pill" data-report-issue style="height:28px;font-size:11px;background:var(--ink-06);color:var(--ink-70)">Report a problem?</button>
          <button class="btn btn-primary btn-icon" data-ask-rent style="width:34px;height:34px;margin-left:auto;flex:none">${icon.send('style="width:15px;height:15px"')}</button>
        </div>
      </div>
    </div>

    <div class="dark-card" style="padding:16px;margin-bottom:14px;position:relative;overflow:hidden">
      <img src="/static/img/house-pool.webp" alt="" style="position:absolute;right:-28px;top:0;bottom:0;width:46%;object-fit:cover;opacity:.42;mask-image:linear-gradient(90deg,transparent,#000 55%)" loading="lazy" />
      <div style="position:relative;z-index:1;max-width:64%">
        <div class="h3" style="color:#fff;font-size:15px">Your rent is due soon</div>
        <div class="tiny" style="margin-top:3px">Payment due in ${due} days.</div>
        <div class="price" style="font-size:24px;color:#fff;margin:8px 0 12px">€1,500</div>
        <button class="btn btn-white btn-xs" data-pay-rent>Pay rent ${icon.arrowRight('style="width:13px;height:13px"')}</button>
      </div>
    </div>

    <div class="between" style="margin-bottom:9px">
      <div class="h2" style="font-size:17px">Quick actions</div>
      <button class="more" data-nav="profile">See all ${icon.chevronRight()}</button>
    </div>
    <div class="cat-grid" style="margin-bottom:16px">
      <button class="card" data-report-issue style="padding:14px;text-align:left;position:relative;min-height:104px">
        <span class="icon-btn sm" style="position:absolute;top:10px;right:10px;box-shadow:none;background:var(--ink-06)">${icon.arrowUpRight('style="width:14px;height:14px"')}</span>
        <span style="color:var(--ink-70);display:block;margin-bottom:14px">${icon.wrench('style="width:20px;height:20px"')}</span>
        <div class="h3" style="font-size:13.5px">Report issue</div>
        <div class="tiny" style="font-size:11px">Something not working?</div>
      </button>
      <button class="card" data-docs style="padding:14px;text-align:left;position:relative;min-height:104px">
        <span class="icon-btn sm" style="position:absolute;top:10px;right:10px;box-shadow:none;background:var(--ink-06)">${icon.arrowUpRight('style="width:14px;height:14px"')}</span>
        <span style="color:var(--ink-70);display:block;margin-bottom:14px">${icon.doc('style="width:20px;height:20px"')}</span>
        <div class="h3" style="font-size:13.5px">Documents</div>
        <div class="tiny" style="font-size:11px">Lease & important docs</div>
      </button>
    </div>

    <div class="between" style="margin-bottom:9px">
      <div class="h2" style="font-size:17px">Maintenance</div>
      <span class="tiny">${state.reports.length} open</span>
    </div>
    <div class="stack gap-8">
      ${
        state.reports.length
          ? state.reports
              .slice(0, 3)
              .map(
                (r) => `<button class="list-row" data-report-open="${esc(r.id)}">
          <span class="ico ${r.priority === 'urgent' ? 'amber' : 'green'}">${icon.wrench()}</span>
          <span class="grow">
            <span class="h3" style="display:block;font-size:13.5px">${esc(r.issue)}</span>
            <span class="tiny">${esc(r.category)} · ${esc(r.location)}</span>
          </span>
          <span class="pill ${r.priority === 'urgent' ? 'red' : 'amber'}">${esc(PRIORITY_LABEL[r.priority] ?? r.priority)}</span>
        </button>`,
              )
              .join('')
          : `<div class="list-row" style="opacity:.75">
              <span class="ico green">${icon.check()}</span>
              <span class="grow"><span class="h3" style="display:block;font-size:13.5px">No open issues</span><span class="tiny">Everything is working</span></span>
            </div>`
      }
    </div>`
}

export const bindTenant = (root) => {
  root.querySelectorAll('[data-ask-rent]').forEach((b) =>
    b.addEventListener('click', () =>
      sheet(
        sheetShell('Rent status', `
          <div class="dark-card" style="padding:18px;margin-bottom:14px">
            <div class="tiny">Next payment</div>
            <div class="price" style="font-size:30px;color:#fff;margin:4px 0">€1,500</div>
            <div class="tiny">Due in 9 days · Apartment 3B</div>
            <div class="hr-soft" style="background:rgba(255,255,255,.12);margin:13px 0"></div>
            <div class="between"><span class="tiny">Lease ends</span><span class="tiny strong" style="color:#fff">31 Dec 2026</span></div>
          </div>
          <button class="btn btn-primary btn-block" data-close>Pay with saved card</button>
        `),
      ),
    ),
  )
  root.querySelectorAll('[data-report-issue]').forEach((b) =>
    b.addEventListener('click', () => openPhotoAnalysis()),
  )
  root.querySelector('[data-pay-rent]')?.addEventListener('click', () => toast('Payment flow opened (demo)'))
  root.querySelector('[data-docs]')?.addEventListener('click', () =>
    sheet(
      sheetShell('Documents', `
        <div class="stack gap-8">
          ${['Tenancy agreement 2026.pdf', 'Move-in inspection.pdf', 'Building rules.pdf', 'Rent receipts.zip']
            .map(
              (d) => `<button class="list-row"><span class="ico">${icon.doc()}</span>
                <span class="grow"><span class="h3" style="display:block;font-size:13.5px">${esc(d)}</span><span class="tiny">Tap to download</span></span>
                ${icon.external('style="width:16px;height:16px;color:var(--ink-40)"')}</button>`,
            )
            .join('')}
        </div>`),
    ),
  )
  root.querySelectorAll('[data-report-open]').forEach((b) =>
    b.addEventListener('click', () => {
      const r = state.reports.find((x) => x.id === b.dataset.reportOpen)
      if (!r) return
      sheet(
        sheetShell('Maintenance report', `
          <div class="stack gap-10">
            <div class="list-row"><span class="ico blue">${icon.info()}</span>
              <span class="grow"><span class="tiny" style="display:block">Issue</span><span class="h3" style="font-size:14px">${esc(r.issue)}</span></span>
              <span class="pill ${r.priority === 'urgent' ? 'red' : 'amber'}">${esc(PRIORITY_LABEL[r.priority] ?? r.priority)}</span>
            </div>
            <div class="list-row"><span class="ico violet">${icon.wrench()}</span>
              <span class="grow"><span class="tiny" style="display:block">Category</span><span class="h3" style="font-size:14px">${esc(r.category)}</span></span></div>
            <div class="list-row"><span class="ico blue">${icon.pin()}</span>
              <span class="grow"><span class="tiny" style="display:block">Location</span><span class="h3" style="font-size:14px">${esc(r.location)}</span></span></div>
            ${r.note ? `<div class="card" style="padding:14px"><div class="tiny" style="margin-bottom:5px">Your note</div><p class="tiny" style="line-height:1.55;color:var(--ink)">${esc(r.note)}</p></div>` : ''}
            <div class="row gap-8"><span class="pill green">${esc(r.confidence)}</span><span class="pill">${esc(r.status)}</span></div>
          </div>`),
      )
    }),
  )
}
