/* ==========================================================
   XpropertyHub — Ask AI, AI photo diagnosis, tenant tools
   ========================================================== */
import { icon, esc, state, api, go, toast, sheet, sheetShell, money, priceLabel, fullKyat } from './core.js'
import {
  topBar, tabBar, section, orb, propertyCard, rowCard, emptyState, statTile, progress, stepper, radioGroup,
} from './components.js'

const TILES = [
  { k: 'nearby', label: 'Nearby parcels', mm: 'အနီးအနား မြေကွက်', glyph: 'pin' },
  { k: 'smart', label: 'Smart search', mm: 'စမတ်ရှာဖွေမှု', glyph: 'search' },
  { k: 'price', label: 'Price insight', mm: 'ဈေးနှုန်း သုံးသပ်ချက်', glyph: 'trend' },
  { k: 'parcel', label: 'Deed check', mm: 'ဂရန် စစ်ဆေးမှု', glyph: 'shield' },
]

const SUGGESTIONS = [
  'ချမ်းအေးသာစံမှာ သိန်း ၄၀၀၀ အောက် အိမ်',
  '3-bed house in Mahaaungmyay under 600M',
  'Land plots with clear title in Pyin Oo Lwin',
  'Fractional investment with the best yield',
  'Verified shophouse in Aungmyaythazang',
]

export const aiScreen = () => {
  const msgs = state.aiMessages ?? []
  return `
  <div class="screen no-nav" data-screen="ai">
    <div class="aura"></div>
    <div class="ai-head">
      <button class="icon-btn" data-nav="${esc(state.lastTab ?? 'explore')}" aria-label="Close">${icon.chevronLeft()}</button>
      <div class="grow" style="text-align:center">
        <div class="row gap-6" style="justify-content:center">
          <span class="ai-orb-hero xs"></span>
          <b style="font-family:var(--font-head);font-size:14.5px">XpropertyHub AI</b>
        </div>
        <div class="tiny">${icon.verified('style="width:10px;height:10px"')} Parcel-aware · Burmese & English</div>
      </div>
      <button class="icon-btn" data-ai-reset aria-label="New chat">${icon.refresh()}</button>
    </div>

    <div class="page ai-page" style="padding-top:0;gap:12px">
      ${
        !msgs.length
          ? `<div class="ai-hero">
              ${orb(124)}
              <h1 class="h-display" style="font-size:23px;margin-top:14px">AI Finds Your<br/>Perfect Place Faster</h1>
              <p class="tiny" style="margin-top:7px;max-width:270px;text-align:center;line-height:1.55">
                Describe the parcel in your own words — township, budget, beds or deed status. I'll rank what's actually available.
              </p>
            </div>

            <div class="tile-grid">
              ${TILES.map(
                (t) => `<button class="ai-tile" data-ai-tile="${t.k}">
                  <span class="ico">${icon[t.glyph]('style="width:17px;height:17px"')}</span>
                  <span class="h3" style="font-size:11.5px">${t.label}</span>
                  <span class="mm" style="font-size:9.5px">${esc(t.mm)}</span>
                </button>`,
              ).join('')}
            </div>

            <div>
              <div class="label">Try asking</div>
              <div class="stack gap-7">
                ${SUGGESTIONS.map(
                  (s) => `<button class="suggest" data-ai-ask="${esc(s)}">
                    <span class="grow" style="text-align:left">${esc(s)}</span>
                    ${icon.arrowUpRight('style="width:14px;height:14px"')}
                  </button>`,
                ).join('')}
              </div>
            </div>`
          : `<div class="chat-list" data-chat>
              ${msgs.map(bubble).join('')}
              <div data-typing></div>
            </div>`
      }
    </div>

    <div class="ai-composer">
      <div class="composer">
        <button class="icon-btn sm" data-ai-photo aria-label="Analyse a photo">${icon.camera('style="width:18px;height:18px"')}</button>
        <input data-ai-input placeholder="Ask about any parcel…" value="${esc(state.aiPrefill ?? '')}" />
        <button class="send-btn" data-ai-send aria-label="Send">${icon.send()}</button>
      </div>
    </div>
  </div>`
}

const bubble = (m) => {
  if (m.role === 'user')
    return `<div class="bubble-me"><div class="bubble me">${esc(m.text)}</div></div>`
  return `<div class="bubble-wrap">
    <div class="bubble bot">
      <p>${esc(m.text)}</p>
      ${
        m.results?.length
          ? `<div class="stack gap-7" style="margin-top:9px">${m.results.slice(0, 4).map(aiResult).join('')}</div>`
          : ''
      }
      ${
        m.criteria
          ? `<div class="criteria-row">
              ${criteriaChip(m.criteria)}
            </div>`
          : ''
      }
    </div>
  </div>`
}

const criteriaChip = (c) => {
  const bits = []
  if (c.purpose) bits.push(c.purpose === 'rent' ? 'rent' : 'sale')
  if (c.townships?.length) bits.push(c.townships[0])
  if (c.kinds?.length) bits.push(c.kinds.join('/'))
  if (c.beds) bits.push(`${c.beds}+ bed`)
  if (c.maxPrice) bits.push(`≤ ${money(c.maxPrice)}`)
  return bits.map((b) => `<span class="chip">${esc(b)}</span>`).join('')
}

const aiResult = (p) => `
  <button class="ai-result" data-slug="${esc(p.slug)}">
    <img src="${esc(p.hero)}" alt="" loading="lazy" />
    <div class="grow" style="min-width:0">
      <div class="h3 truncate" style="font-size:12px">${esc(p.title)}</div>
      <div class="tiny truncate">${esc(p.township ?? p.city)} · ${p.beds ? `${p.beds} bed` : `${(p.land_acres ?? 0).toFixed(2)} ac`}</div>
      <div class="price" style="font-size:12.5px;margin-top:2px">${priceLabel(p)}</div>
      ${
        p.reasons?.length
          ? `<div class="row gap-4" style="flex-wrap:wrap;margin-top:4px">${p.reasons
              .slice(0, 2)
              .map((r) => `<span class="chip ok" style="padding:0 5px;font-size:8.5px">${esc(r)}</span>`)
              .join('')}</div>`
          : ''
      }
    </div>
    <span class="fit">${Math.min(99, Math.round((p.matchScore ?? 60) / 2))}%<i>fit</i></span>
  </button>`

const push = (role, text, extra = {}) => {
  state.aiMessages = [...(state.aiMessages ?? []), { role, text, ...extra }]
}

export const bindAi = (root) => {
  const input = root.querySelector('[data-ai-input]')
  const chat = root.querySelector('[data-chat]')

  const ask = async (text) => {
    const q = (text ?? input?.value ?? '').trim()
    if (!q) return
    if (input) input.value = ''
    push('user', q)
    if (!chat) {
      state.aiPending = q
      document.dispatchEvent(new CustomEvent('refresh', { detail: { scrollBottom: true } }))
      await run(q)
      return
    }
    chat.insertAdjacentHTML('beforeend', bubble({ role: 'user', text: q }))
    const typing = root.querySelector('[data-typing]')
    if (typing) typing.innerHTML = `<div class="bubble bot typing"><i></i><i></i><i></i></div>`
    scrollBottom()
    await run(q)
  }

  const run = async (q) => {
    try {
      const res = await api.post('/ai/search', { query: q })
      push('assistant', res.answer, { results: res.results, criteria: res.criteria })
    } catch (ex) {
      push('assistant', ex.message)
    }
    document.dispatchEvent(new CustomEvent('refresh', { detail: { scrollBottom: true } }))
  }

  const scrollBottom = () => {
    const scroller = root.querySelector('.page')
    if (scroller) scroller.scrollTop = scroller.scrollHeight
  }

  root.querySelector('[data-ai-send]')?.addEventListener('click', () => ask())
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') ask()
  })
  root.querySelectorAll('[data-ai-ask]').forEach((b) =>
    b.addEventListener('click', () => ask(b.dataset.aiAsk)),
  )
  root.querySelectorAll('[data-ai-tile]').forEach((b) =>
    b.addEventListener('click', () => {
      const k = b.dataset.aiTile
      if (k === 'nearby') ask('verified parcels near Chanayethazan')
      else if (k === 'smart') ask('family house with parking in Mahaaungmyay under 600M')
      else if (k === 'price') ask('which parcels have the best rental yield')
      else if (k === 'parcel') {
        state.aiPrefill = 'Check the deed status of MGY-2214-0088'
        go('verifications')
      }
    }),
  )
  root.querySelector('[data-ai-reset]')?.addEventListener('click', () => {
    state.aiMessages = []
    document.dispatchEvent(new CustomEvent('refresh'))
  })
  root.querySelector('[data-ai-photo]')?.addEventListener('click', openPhotoAnalysis)
  root.querySelectorAll('[data-slug]').forEach((b) =>
    b.addEventListener('click', () => go('detail', { slug: b.dataset.slug })),
  )

  if (state.aiPending) {
    const q = state.aiPending
    state.aiPending = null
    run(q)
  }
  scrollBottom()
}

/* ---------------- AI photo diagnosis ---------------- */
export const openPhotoAnalysis = () => {
  let photos = 0
  let analysis = null
  let note = ''

  const formBody = () => `
    <div class="stack gap-14">
      ${
        photos === 0
          ? `<div class="dropzone big" data-photo-pick>
              <span class="dz-ico">${icon.camera('style="width:26px;height:26px"')}</span>
              <b>Let AI analyze your photo</b>
              <span class="tiny">Snap the problem — a leak, crack, damp patch or faulty fitting</span>
              <span class="chip gold" style="margin-top:4px">${icon.sparkles('style="width:10px;height:10px"')} Reads the image</span>
            </div>`
          : `<div class="photo-strip">
              ${Array.from({ length: photos })
                .map(
                  (_, i) => `<div class="photo-thumb">
                    <img src="${esc(state.lastPhoto ?? '/static/img/bath-1.webp')}" alt="Uploaded issue photo" />
                    ${i === 0 ? `<span class="pill gold" style="position:absolute;bottom:5px;left:5px;font-size:8.5px">Main</span>` : ''}
                  </div>`,
                )
                .join('')}
              ${
                photos < 5
                  ? `<button class="photo-add" data-photo-pick>${icon.plus()}</button>`
                  : ''
              }
            </div>
            <div class="tiny" style="text-align:center">${photos} photo${photos > 1 ? 's' : ''} uploaded · You can add up to 5</div>`
      }

      <label class="field"><span>What did you notice? (optional)</span>
        <textarea data-photo-note rows="2" placeholder="e.g. water dripping under the bathroom sink">${esc(note)}</textarea>
      </label>

      ${
        analysis
          ? `<div class="analysis-card">
              <div class="between">
                <div class="tiny" style="color:var(--gold)">AI Analysis</div>
                <span class="chip ok">${icon.verified('style="width:10px;height:10px"')}${esc(analysis.confidence)}</span>
              </div>
              <div class="hr-soft" style="margin:10px 0"></div>
              <div class="an-row"><span>Possible problem</span><b data-an="issue">${esc(analysis.issue)}</b></div>
              <div class="an-row"><span>Suggested category</span><b data-an="category">${esc(analysis.category)}</b></div>
              <div class="an-row"><span>Suggested location</span><b data-an="location">${esc(analysis.location)}</b></div>
              <div class="an-row"><span>Suggested priority</span><b data-an="priority" class="pri-${esc(analysis.priority)}">${esc(analysis.priority)}</b></div>
              <div class="hr-soft" style="margin:10px 0"></div>
              <div class="stack gap-5">
                ${analysis.actions.map((a) => `<div class="tiny row gap-6">${icon.check('style="width:11px;height:11px;flex:none;color:var(--gold)"')}<span>${esc(a)}</span></div>`).join('')}
              </div>
            </div>`
          : ''
      }
    </div>`

  sheet(
    sheetShell('AI Analysis', formBody(), {
      full: true,
      footer: analysis
        ? `<div class="row gap-9">
            <button class="btn btn-ghost" data-reanalyse>${icon.refresh()} Retry</button>
            <button class="btn btn-primary grow" data-create-report>Create report</button>
          </div>`
        : `<button class="btn btn-primary btn-block" data-analyse>${icon.sparkles()} Analyse photo</button>`,
    }),
    {
      onMount: (panel, close) => {
        const repaint = () => {
          panel.querySelector('.sheet-body').innerHTML = formBody()
          panel.querySelector('.sheet-foot').innerHTML = analysis
            ? `<div class="row gap-9">
                <button class="btn btn-ghost" data-reanalyse>${icon.refresh()} Retry</button>
                <button class="btn btn-primary grow" data-create-report>Create report</button>
              </div>`
            : `<button class="btn btn-primary btn-block" data-analyse>${icon.sparkles()} Analyse photo</button>`
          wire()
        }
        const wire = () => {
          panel.querySelectorAll('[data-photo-pick]').forEach((b) =>
            b.addEventListener('click', () => {
              // Real file picker; falls back to a demo sample.
              const input = document.createElement('input')
              input.type = 'file'
              input.accept = 'image/*'
              input.onchange = () => {
                const file = input.files?.[0]
                if (file) {
                  const reader = new FileReader()
                  reader.onload = () => {
                    state.lastPhoto = reader.result
                    photos = Math.min(photos + 1, 5)
                    repaint()
                  }
                  reader.readAsDataURL(file)
                }
                input.remove()
              }
              input.click()
            }),
          )
          const ta = panel.querySelector('[data-photo-note]')
          ta?.addEventListener('input', () => {
            note = ta.value
          })
          panel.querySelector('[data-analyse]')?.addEventListener('click', async () => {
            if (!photos && !note.trim()) {
              toast('Add a photo or describe the problem', false)
              return
            }
            try {
              analysis = await api.post('/ai/analyse-photo', { note, hasPhoto: photos > 0 })
              repaint()
            } catch (ex) {
              toast(ex.message, false)
            }
          })
          panel.querySelector('[data-reanalyse]')?.addEventListener('click', () => {
            analysis = null
            repaint()
          })
          panel.querySelector('[data-create-report]')?.addEventListener('click', async () => {
            if (!state.user?.id) {
              close()
              toast('Sign in to create a report', false)
              go('login')
              return
            }
            const tenant = state.properties.find((p) => p.purpose === 'rent')
            try {
              const res = await api.post('/reports', {
                issue: analysis.issue,
                category: analysis.category,
                location: analysis.location,
                priority: analysis.priority,
                confidence: analysis.confidence,
                note,
                propertyId: tenant?.id,
              })
              state.reports = [res.report, ...state.reports]
              close()
              toast('Report created — your landlord has been notified')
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

/* ---------------- tenant dashboard (ported rent tools) ---------------- */
export const rentToolsCard = () => {
  const rent = state.properties.find((p) => p.purpose === 'rent' && p.kind === 'apartment') ??
    state.properties.find((p) => p.purpose === 'rent')
  const due = 1_500_000
  return `
  <div class="rent-card">
    <div class="row gap-10">
      <span class="ico-round">${icon.wallet('style="width:17px;height:17px"')}</span>
      <div class="grow">
        <div class="tiny" style="color:rgba(255,255,255,.62)">Your rent is due soon</div>
        <div class="h2" style="color:#fff;font-size:19px;margin-top:1px">${fullKyat(due)}</div>
        <div class="tiny" style="color:rgba(255,255,255,.5);margin-top:1px">${esc(rent?.title ?? 'Apartment 3B')} · due in 6 days</div>
      </div>
    </div>
    <div class="row gap-8" style="margin-top:12px">
      <button class="btn btn-gold grow" data-pay-rent>Pay rent</button>
      <button class="btn btn-outline-light" data-rent-history>History</button>
    </div>
  </div>`
}
