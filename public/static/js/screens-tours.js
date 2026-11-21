/* ==========================================================
   XpropertyHub — Virtual Tours (vertical reels)
   ========================================================== */
import { icon, esc, state, go, toast } from './core.js'
import { tabBar, emptyState } from './components.js'

let reelIndex = 0
const likedReels = new Set()

export const tours = () => {
  const reels = state.reels ?? []
  if (!reels.length) {
    return `<div class="screen" data-screen="tours"><div class="aura"></div>
      <div style="height:100%;display:grid;place-items:center">
        ${emptyState('No tour reels yet', 'Agents post walkthroughs from the New listing flow.', '', 'reel')}
      </div>${tabBar('tours')}</div>`
  }

  return `
  <div class="screen no-nav" data-screen="tours">
    <div class="reels" data-reels>
      ${reels.map((r, i) => reelCard(r, i)).join('')}
    </div>
    <div class="reel-top">
      <span class="brand-pill sm"><span class="mark">${icon.reel()}</span><b>Tour reels</b></span>
      <button class="icon-btn glass" data-nav="explore" aria-label="Close reels">${icon.close()}</button>
    </div>
    ${tabBar('tours')}
  </div>`
}

const reelCard = (r, i) => {
  const liked = likedReels.has(r.id)
  const prop = state.properties.find((p) => p.id === r.property_id)
  return `
  <section class="reel" data-reel="${i}">
    <img class="reel-bg" src="${esc(r.poster)}" alt="${esc(r.title)}" loading="${i === 0 ? 'eager' : 'lazy'}" />
    <div class="reel-shade"></div>

    <div class="reel-progress">
      ${(state.reels ?? []).map((_, n) => `<span class="${n <= i ? 'on' : ''}"></span>`).join('')}
    </div>

    <div class="reel-rail">
      <button class="rail-btn" data-reel-like="${esc(r.id)}" style="color:${liked ? '#f87171' : '#fff'}">
        ${liked ? icon.heartFill('style="width:23px;height:23px"') : icon.heart('style="width:23px;height:23px"')}
        <span data-reel-likes>${(r.likes ?? 0) + (liked ? 1 : 0)}</span>
      </button>
      <button class="rail-btn" data-reel-comment>${icon.chat('style="width:22px;height:22px"')}<span>${Math.round((r.likes ?? 0) / 22)}</span></button>
      <button class="rail-btn" data-reel-save>${icon.share('style="width:22px;height:22px"')}<span>Share</span></button>
      <button class="rail-btn" data-reel-parcel="${esc(prop?.slug ?? '')}">
        ${icon.parcel('style="width:22px;height:22px"')}<span>Parcel</span>
      </button>
    </div>

    <div class="reel-meta">
      <span class="pill gold" style="align-self:flex-start">${icon.verified('style="width:11px;height:11px"')}${esc(r.township)}</span>
      <h2 class="reel-title">${esc(r.title)}</h2>
      <p class="reel-caption">${esc(r.caption ?? '')}</p>
      <div class="reel-specs">
        ${r.beds ? `<span>${icon.bed('style="width:12px;height:12px"')}${r.beds} bed</span>` : ''}
        ${r.baths ? `<span>${icon.bath('style="width:12px;height:12px"')}${r.baths} bath</span>` : ''}
        ${r.area_sqft ? `<span>${icon.area('style="width:12px;height:12px"')}${Number(r.area_sqft).toLocaleString()} ft²</span>` : ''}
      </div>
      <button class="reel-agent" data-reel-parcel="${esc(prop?.slug ?? '')}">
        <img class="avatar avatar-32" src="${esc(r.agent_avatar)}" alt="" />
        <span class="grow" style="text-align:left">
          <b>${esc(r.agent_name)}</b>
          <i>${esc(r.price_label ?? '')}</i>
        </span>
        <span class="pill gold" style="flex:none">${icon.arrowRight('style="width:12px;height:12px"')} View</span>
      </button>
    </div>
  </section>`
}

export const bindTours = (root) => {
  const list = root.querySelector('[data-reels]')
  if (list) {
    const cards = [...list.querySelectorAll('.reel')]
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) reelIndex = Number(e.target.dataset.reel)
        })
      },
      { threshold: 0.6 },
    )
    cards.forEach((c) => io.observe(c))
  }

  root.querySelectorAll('[data-reel-like]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.reelLike
      const reel = (state.reels ?? []).find((r) => r.id === id)
      if (!reel) return
      if (likedReels.has(id)) likedReels.delete(id)
      else likedReels.add(id)
      const on = likedReels.has(id)
      b.style.color = on ? '#f87171' : '#fff'
      b.innerHTML = `${on ? icon.heartFill('style="width:23px;height:23px"') : icon.heart('style="width:23px;height:23px"')}<span data-reel-likes>${(reel.likes ?? 0) + (on ? 1 : 0)}</span>`
    }),
  )
  root.querySelectorAll('[data-reel-comment]').forEach((b) =>
    b.addEventListener('click', () => toast('Comments open in Queries', false)),
  )
  root.querySelectorAll('[data-reel-save]').forEach((b) =>
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(location.origin)
        toast('Reel link copied')
      } catch {
        toast('Link ready', false)
      }
    }),
  )
  root.querySelectorAll('[data-reel-parcel]').forEach((b) =>
    b.addEventListener('click', () => {
      const slug = b.dataset.reelParcel
      if (slug) go('detail', { slug })
    }),
  )
}
