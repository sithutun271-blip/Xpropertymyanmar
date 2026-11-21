/* ==========================================================
   XpropertyHub — Professional directory
   ========================================================== */
import { icon, esc, state, api, go, toast, sheet, sheetShell } from './core.js'
import { topBar, tabBar, section, emptyState, stars } from './components.js'

let proQuery = ''
let proSpec = ''
let verifiedOnly = true

const SPECIALITIES = ['All', 'Surveyor', 'Property lawyer', 'Structural engineer', 'Valuer', 'Interior architect']

const filtered = () =>
  (state.pros ?? []).filter((p) => {
    if (verifiedOnly && !p.verified) return false
    if (proSpec && proSpec !== 'All' && p.speciality !== proSpec) return false
    if (proQuery) {
      const hay = `${p.name} ${p.speciality} ${p.township} ${p.bio ?? ''}`.toLowerCase()
      if (!hay.includes(proQuery.toLowerCase())) return false
    }
    return true
  })

export const directory = () => {
  const list = filtered()
  const featured = list.filter((p) => p.online).slice(0, 2)

  return `
  <div class="screen" data-screen="directory">
    <div class="aura"></div>
    ${topBar({
      title: 'Professionals',
      subtitle: 'Surveyors · lawyers · engineers',
      right: `<button class="icon-btn" data-nav="queries" aria-label="Messages">${icon.chat()}</button>`,
    })}

    <div class="page" style="padding-top:2px;gap:14px">
      <button class="search" data-pro-search>
        ${icon.search('style="color:var(--ink-40)"')}
        <span class="grow" style="text-align:left;color:${proQuery ? 'var(--ink)' : 'var(--ink-40)'};font-size:13.5px">${proQuery ? esc(proQuery) : 'Search by name, township or skill…'}</span>
        ${proQuery ? `<span class="icon-btn sm" data-pro-clear>${icon.close()}</span>` : ''}
      </button>

      <div class="wrap-chips">
        ${SPECIALITIES.map(
          (s) => `<button class="chip-btn${(proSpec || 'All') === s ? ' on' : ''}" data-spec="${esc(s)}">${esc(s)}</button>`,
        ).join('')}
      </div>

      <label class="toggle-row">
        <span class="grow">
          <span class="h3" style="display:block;font-size:12.5px">Verified professionals only</span>
          <span class="tiny">Licence checked against the registry</span>
        </span>
        <span class="switch${verifiedOnly ? ' on' : ''}" data-verified-toggle role="switch" aria-checked="${verifiedOnly}"><span class="knob"></span></span>
      </label>

      ${
        featured.length
          ? `<div>
              ${section('Available now', `<span class="tiny">${featured.length} online</span>`)}
              <div class="pro-featured-rail">
                ${featured.map(proFeaturedCard).join('')}
              </div>
            </div>`
          : ''
      }

      <div>
        ${section(`All professionals`, `<span class="tiny">${list.length} found</span>`)}
        ${
          list.length
            ? `<div class="stack gap-9">${list.map(proRow).join('')}</div>`
            : emptyState('No match', 'Try a different speciality or clear the search.', '', 'pros')
        }
      </div>

      <button class="panel-cta" data-become-pro>
        <span class="grow" style="text-align:left">
          <span class="h3" style="display:block;color:#fff;font-size:13.5px">Become a verified professional</span>
          <span class="tiny" style="display:block;margin-top:2px;color:rgba(255,255,255,.6)">Submit your licence — reviews and jobs attach to your profile</span>
        </span>
        ${icon.arrowRight('style="width:17px;height:17px;color:var(--gold)"')}
      </button>
    </div>
    ${tabBar('directory')}
  </div>`
}

const proFeaturedCard = (p) => `
  <article class="pro-feature">
    <div class="row gap-10">
      <div style="position:relative;flex:none">
        <img class="avatar avatar-52" src="${esc(p.avatar)}" alt="" />
        <span class="online-dot"></span>
      </div>
      <div class="grow" style="min-width:0">
        <div class="h3" style="font-size:13.5px;color:#fff">${esc(p.name)}</div>
        <div class="tiny" style="color:rgba(255,255,255,.6)">${esc(p.speciality)} · ${esc(p.township)}</div>
        <div class="row gap-8" style="margin-top:4px">
          <span class="tiny" style="color:var(--gold);display:inline-flex;align-items:center;gap:3px">${icon.star('style="width:10px;height:10px"')}${p.rating}</span>
          <span class="tiny" style="color:rgba(255,255,255,.55)">${p.jobs} jobs</span>
        </div>
      </div>
    </div>
    <div class="row gap-7" style="margin-top:11px">
      <button class="btn btn-gold btn-sm grow" data-pro-chat="${esc(p.id)}">${icon.chat('style="width:14px;height:14px"')} Message</button>
      <button class="btn btn-outline-light btn-sm" data-pro-call="${esc(p.id)}">${icon.phone('style="width:14px;height:14px"')}</button>
    </div>
  </article>`

const proRow = (p) => `
  <article class="pro-row" data-pro-open="${esc(p.id)}">
    <img class="avatar avatar-44" src="${esc(p.avatar)}" alt="" />
    <div class="grow" style="min-width:0">
      <div class="row gap-5">
        <span class="h3" style="font-size:12.5px">${esc(p.name)}</span>
        ${p.verified ? `<span style="color:var(--gold);display:inline-flex">${icon.verified('style="width:11px;height:11px"')}</span>` : ''}
      </div>
      <div class="tiny">${esc(p.speciality)} · ${esc(p.township)}</div>
      <div class="row gap-6" style="margin-top:3px">
        <span class="tiny" style="color:var(--gold);display:inline-flex;align-items:center;gap:2px">${icon.star('style="width:10px;height:10px"')}${p.rating}</span>
        <span class="tiny">${p.jobs} jobs</span>
      </div>
    </div>
    <div class="row gap-6" style="flex:none">
      <button class="icon-btn sm" data-pro-call="${esc(p.id)}" aria-label="Call">${icon.phone('style="width:15px;height:15px"')}</button>
      <button class="icon-btn sm" data-pro-chat="${esc(p.id)}" aria-label="Message">${icon.chat('style="width:15px;height:15px"')}</button>
    </div>
  </article>`

export const bindDirectory = (root) => {
  root.querySelector('[data-pro-search]')?.addEventListener('click', openProSearch)
  root.querySelector('[data-pro-clear]')?.addEventListener('click', (e) => {
    e.stopPropagation()
    proQuery = ''
    document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
  })
  root.querySelectorAll('[data-spec]').forEach((b) =>
    b.addEventListener('click', () => {
      proSpec = b.dataset.spec
      document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
    }),
  )
  root.querySelector('[data-verified-toggle]')?.addEventListener('click', () => {
    verifiedOnly = !verifiedOnly
    document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
  })
  root.querySelectorAll('[data-pro-open]').forEach((b) =>
    b.addEventListener('click', (e) => {
      if (e.target.closest('[data-pro-call]') || e.target.closest('[data-pro-chat]')) return
      openProProfile(b.dataset.proOpen)
    }),
  )
  root.querySelectorAll('[data-pro-call]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.stopPropagation()
      const p = (state.pros ?? []).find((x) => x.id === b.dataset.proCall)
      toast(p?.phone ? `Calling ${p.phone}` : 'Calling…')
    }),
  )
  root.querySelectorAll('[data-pro-chat]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.stopPropagation()
      go('queries')
    }),
  )
  root.querySelector('[data-become-pro]')?.addEventListener('click', () =>
    toast('Licence upload opens from Verifications'),
  )
}

const openProSearch = () => {
  sheet(
    sheetShell(
      'Find a professional',
      `<div class="stack gap-12">
        <label class="field"><span>Name, township or skill</span>
          <input data-pro-q value="${esc(proQuery)}" placeholder="e.g. surveyor, Chanayethazan" />
        </label>
        <div class="wrap-chips">
          ${SPECIALITIES.map(
            (s) => `<button class="chip-btn" data-pro-spec="${esc(s)}">${esc(s)}</button>`,
          ).join('')}
        </div>
      </div>`,
      { footer: `<button class="btn btn-primary btn-block" data-pro-apply>Apply</button>` },
    ),
    {
      onMount: (panel, close) => {
        const input = panel.querySelector('[data-pro-q]')
        input?.focus()
        panel.querySelectorAll('[data-pro-spec]').forEach((b) =>
          b.addEventListener('click', () => {
            input.value = b.dataset.proSpec === 'All' ? '' : b.dataset.proSpec
          }),
        )
        panel.querySelector('[data-pro-apply]').addEventListener('click', () => {
          proQuery = input.value.trim()
          close()
          document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
        })
      },
    },
  )
}

const openProProfile = (id) => {
  const p = (state.pros ?? []).find((x) => x.id === id)
  if (!p) return
  sheet(
    sheetShell(
      'Professional',
      `<div class="stack gap-14">
        <div style="text-align:center">
          <img class="avatar avatar-72" src="${esc(p.avatar)}" alt="" style="margin:0 auto" />
          <div class="h2" style="margin-top:10px;font-size:18px">${esc(p.name)}</div>
          ${p.name_mm ? `<div class="mm">${esc(p.name_mm)}</div>` : ''}
          <div class="tiny" style="margin-top:4px">${esc(p.speciality)} · ${esc(p.township)}</div>
          <div class="row gap-6" style="justify-content:center;margin-top:9px">
            ${p.verified ? `<span class="chip ok">${icon.verified('style="width:11px;height:11px"')}Licensed</span>` : ''}
            <span class="chip">${icon.star('style="width:10px;height:10px"')}${p.rating} · ${p.jobs} jobs</span>
          </div>
        </div>
        <p class="body-text">${esc(p.bio ?? '')}</p>
        <div class="row gap-9">
          <button class="btn btn-ghost grow" data-pro-call2="${esc(p.id)}">${icon.phone()} Call</button>
          <button class="btn btn-primary grow" data-pro-chat2>${icon.chat()} Message</button>
        </div>
      </div>`,
    ),
    {
      onMount: (panel, close) => {
        panel.querySelector('[data-pro-call2]')?.addEventListener('click', () => {
          close()
          toast(p.phone ? `Calling ${p.phone}` : 'Calling…')
        })
        panel.querySelector('[data-pro-chat2]')?.addEventListener('click', () => {
          close()
          go('queries')
        })
      },
    },
  )
}
