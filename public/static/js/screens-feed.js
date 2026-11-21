/* ==========================================================
   XpropertyHub — Newsfeed
   ========================================================== */
import { icon, esc, state, api, go, toast, sheet, sheetShell, elapsed, money } from './core.js'
import { section, topBar, tabBar, avatar, emptyState } from './components.js'

let feedFilter = 'For you'

const TABS = ['For you', 'Market', 'My township']

const TYPE_META = {
  listing: { label: 'New listing', icon: 'parcel' },
  market: { label: 'Market', icon: 'trend' },
  tip: { label: 'Market note', icon: 'info' },
  parcel: { label: 'Parcel record', icon: 'shield' },
  ai: { label: 'AI desk', icon: 'sparkles' },
}

export const feed = () => {
  const posts = state.feed ?? []
  const verified = state.properties.filter((p) => p.verify_status === 'verified').length
  const avgRoi = state.properties.filter((p) => p.roi_percent).reduce((s, p) => s + p.roi_percent, 0) /
    (state.properties.filter((p) => p.roi_percent).length || 1)
  const parcelCount = state.properties.filter((p) => p.claimed_parcel).length

  return `
  <div class="screen" data-screen="feed">
    <div class="aura"></div>
    ${topBar({
      left: `<span class="brand-inline"><span class="mark">${icon.pin()}</span></span>`,
      title: 'Newsfeed',
      subtitle: 'Mandalay market & community',
      right: `<button class="icon-btn" data-compose aria-label="Post">${icon.plus()}</button>`,
    })}

    <div class="page" style="padding-top:4px;gap:14px">
      <div class="market-strip">
        <div class="between">
          <div>
            <div class="tiny" style="color:var(--gold)">XpropertyHub land index</div>
            <div class="row gap-8" style="margin-top:3px;align-items:baseline">
              <span class="h-display" style="font-size:24px;color:#fff">1,284</span>
              <span class="chip ok tiny" style="padding:2px 7px">${icon.trend('style="width:10px;height:10px"')}+2.6% QoQ</span>
            </div>
          </div>
          <div style="text-align:right">
            <div class="tiny" style="color:rgba(255,255,255,.55)">Avg yield</div>
            <div class="h3" style="color:#fff;font-size:15px">${avgRoi.toFixed(1)}%</div>
          </div>
        </div>
        <div class="strip-stats">
          <div><b>${verified}</b><span>verified parcels</span></div>
          <div><b>${parcelCount}</b><span>claimed</span></div>
          <div><b>${state.townships.length}</b><span>townships</span></div>
        </div>
      </div>

      <div class="seg-row">
        ${TABS.map((t) => `<button class="seg-tab${feedFilter === t ? ' on' : ''}" data-feed-tab="${esc(t)}">${esc(t)}</button>`).join('')}
      </div>

      ${
        posts.length
          ? `<div class="stack gap-12">${posts.map(postCard).join('')}</div>`
          : emptyState('Nothing here yet', 'Follow a township to fill your feed.', '', 'feed')
      }
    </div>
    ${tabBar('feed')}
  </div>`
}

const postCard = (p) => {
  const meta = TYPE_META[p.type] ?? TYPE_META.listing
  return `
  <article class="post-card">
    <header class="post-head">
      ${
        p.avatar
          ? `<img class="avatar avatar-40" src="${esc(p.avatar)}" alt="" />`
          : `<span class="avatar avatar-40 brand">${icon.pin('style="width:15px;height:15px"')}</span>`
      }
      <div class="grow" style="min-width:0">
        <div class="row gap-5">
          <span class="h3" style="font-size:12.5px">${esc(p.author)}</span>
          ${p.type === 'ai' || p.author === 'XpropertyHub Market' ? `<span class="chip ok" style="padding:0 5px;font-size:8.5px">official</span>` : ''}
        </div>
        <div class="tiny">${esc(p.role ?? '')}${p.township ? ` · ${esc(p.township)}` : ''} · ${elapsed(p.posted_at)}</div>
      </div>
      <span class="type-badge">${icon[meta.icon]('style="width:10px;height:10px"')}${meta.label}</span>
    </header>

    <p class="post-body">${esc(p.body)}</p>
    ${p.body_mm ? `<p class="post-body mm">${esc(p.body_mm)}</p>` : ''}

    ${
      p.image
        ? `<div class="post-img" ${p.property_id ? `data-post-prop="${esc(p.property_id)}"` : ''}>
            <img src="${esc(p.image)}" alt="" loading="lazy" />
            ${p.price_tag ? `<span class="pill dark" style="position:absolute;bottom:10px;left:10px">${esc(p.price_tag)}</span>` : ''}
            ${p.property_id ? `<span class="pill gold" style="position:absolute;bottom:10px;right:10px">${icon.eye('style="width:11px;height:11px"')}View parcel</span>` : ''}
          </div>`
        : ''
    }

    <footer class="post-actions">
      <button class="pa" data-post-like="${esc(p.id)}">
        ${icon.heart('style="width:15px;height:15px"')}<span>${p.likes ?? 0}</span>
      </button>
      <button class="pa" data-post-comment="${esc(p.id)}">
        ${icon.chat('style="width:15px;height:15px"')}<span>${p.comments ?? 0}</span>
      </button>
      <button class="pa" data-post-share="${esc(p.id)}">
        ${icon.share('style="width:15px;height:15px"')}<span>${p.shares ?? 0}</span>
      </button>
      <button class="pa gold" data-post-enquire="${esc(p.property_id ?? '')}">Enquire ${icon.arrowRight('style="width:13px;height:13px"')}</button>
    </footer>
  </article>`
}

export const bindFeed = (root) => {
  root.querySelectorAll('[data-feed-tab]').forEach((b) =>
    b.addEventListener('click', async () => {
      feedFilter = b.dataset.feedTab
      const filter = feedFilter === 'Market' ? 'market' : feedFilter === 'My township' ? 'township' : 'for you'
      try {
        const res = await api.get(`/feed?filter=${encodeURIComponent(filter)}`)
        state.feed = res.results
        document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
      } catch (ex) {
        toast(ex.message, false)
      }
    }),
  )
  root.querySelectorAll('[data-post-like]').forEach((b) =>
    b.addEventListener('click', () => {
      const p = state.feed.find((x) => x.id === b.dataset.postLike)
      if (!p) return
      p.likes = (p.likes ?? 0) + 1
      b.classList.add('on')
      b.querySelector('span').textContent = p.likes
    }),
  )
  root.querySelectorAll('[data-post-comment]').forEach((b) =>
    b.addEventListener('click', () => toast('Comments open in Queries', false)),
  )
  root.querySelectorAll('[data-post-share]').forEach((b) =>
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(location.origin)
        toast('Link copied')
      } catch {
        toast('Link ready', false)
      }
    }),
  )
  root.querySelectorAll('[data-post-prop]').forEach((b) =>
    b.addEventListener('click', () => {
      const prop = state.properties.find((x) => x.id === b.dataset.postProp)
      if (prop) go('detail', { slug: prop.slug })
    }),
  )
  root.querySelectorAll('[data-post-enquire]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.postEnquire
      const prop = id ? state.properties.find((x) => x.id === id) : null
      if (prop) go('detail', { slug: prop.slug })
      else go('ai')
    }),
  )
  root.querySelector('[data-compose]')?.addEventListener('click', () => go('newlisting'))
}
