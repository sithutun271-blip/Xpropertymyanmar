/* ==========================================================
   XpropertyHub — Queries (alerts + chats)
   ========================================================== */
import { icon, esc, state, api, go, toast, elapsed, datePretty, money, priceLabel } from './core.js'
import { topBar, tabBar, section, emptyState, avatar } from './components.js'

let qTab = 'All'

const unread = () => (state.threads ?? []).reduce((s, t) => s + (Number(t.unread) || 0), 0)

export const queries = () => {
  const all = state.threads ?? []
  const list = qTab === 'All' ? all : qTab === 'Chats' ? all.filter((t) => t.kind === 'chat') : all.filter((t) => t.kind === 'alert')

  return `
  <div class="screen" data-screen="queries">
    <div class="aura"></div>
    ${topBar({
      title: 'Queries',
      subtitle: unread() ? `${unread()} unread` : 'Alerts & chats',
      right: `<button class="icon-btn" data-q-ai aria-label="Ask AI">${icon.sparkles('style="width:18px;height:18px"')}</button>`,
    })}

    <div class="page" style="padding-top:2px;gap:13px">
      <div class="seg-row">
        ${['All', 'Chats', 'Alerts'].map(
          (t) => `<button class="seg-tab${qTab === t ? ' on' : ''}" data-q-tab="${t}">${t}${
            t === 'Chats' && unread() ? ` ${unread()}` : ''
          }</button>`,
        ).join('')}
      </div>

      <button class="support-card" data-q-ai>
        <span class="ai-orb-hero xs"></span>
        <span class="grow" style="text-align:left">
          <b style="display:block;font-family:var(--font-head);font-size:12.5px">Ask the parcel assistant</b>
          <i style="display:block;font-style:normal;font-size:10.5px;color:var(--ink-45);margin-top:2px">
            Deed status, zoning, yield — answered from the registry
          </i>
        </span>
        ${icon.arrowRight('style="width:16px;height:16px;color:var(--gold)"')}
      </button>

      ${
        list.length
          ? `<div class="stack gap-7">${list.map(threadRow).join('')}</div>`
          : emptyState('No messages', 'Enquiries and tour updates land here.', '', 'chat')
      }
    </div>
    ${tabBar('queries')}
  </div>`
}

const threadRow = (t) => `
  <button class="thread-row" data-thread="${esc(t.id)}">
    ${
      t.avatar
        ? `<img class="avatar avatar-44" src="${esc(t.avatar)}" alt="" />`
        : `<span class="avatar avatar-44 ${t.kind === 'alert' ? 'alert' : 'brand'}">${
            t.kind === 'alert' ? icon.bell('style="width:16px;height:16px"') : icon.pin('style="width:15px;height:15px"')
          }</span>`
    }
    <div class="grow" style="min-width:0">
      <div class="between" style="gap:6px">
        <span class="h3 truncate" style="font-size:12.5px">${esc(t.name)}</span>
        <span class="tiny" style="flex:none">${elapsed(t.updated_at)}</span>
      </div>
      <div class="tiny truncate" style="margin-top:2px">${esc(t.preview ?? '')}</div>
      ${t.property_title ? `<div class="tiny truncate" style="color:var(--gold);margin-top:2px">${icon.parcel('style="width:9px;height:9px"')} ${esc(t.property_title)}</div>` : ''}
    </div>
    ${t.unread ? `<span class="unread-pill">${t.unread}</span>` : ''}
  </button>`

export const bindQueries = (root) => {
  root.querySelectorAll('[data-q-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      qTab = b.dataset.qTab
      document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
    }),
  )
  root.querySelectorAll('[data-thread]').forEach((b) =>
    b.addEventListener('click', () => openThread(b.dataset.thread)),
  )
  root.querySelectorAll('[data-q-ai]').forEach((b) =>
    b.addEventListener('click', () => go('ai')),
  )
}

/* ---------------- chat screen ---------------- */
const openThread = async (id) => {
  const data = await api.get(`/threads/${id}`)
  const { thread, messages } = data
  await api.post(`/threads/${id}/read`).catch(() => {})
  const known = state.threads.find((t) => t.id === id)
  if (known) known.unread = 0

  document.dispatchEvent(
    new CustomEvent('go-thread', { detail: { thread, messages } }),
  )
}

export const chatScreen = (thread, messages) => `
  <div class="screen" data-screen="chat">
    ${topBar({
      back: true,
      title: thread.name,
      subtitle: thread.kind === 'alert' ? 'System alert' : 'Enquiry',
      right: thread.avatar
        ? `<img class="avatar avatar-32" src="${esc(thread.avatar)}" alt="" />`
        : `<span style="width:34px"></span>`,
    })}

    ${
      thread.property_id
        ? `<button class="chat-prop" data-chat-prop="${esc(thread.property_id)}">
            <img src="${esc(thread.property_hero)}" alt="" />
            <span class="grow" style="text-align:left;min-width:0">
              <b class="truncate" style="display:block">${esc(thread.property_title ?? 'Parcel')}</b>
              <i style="font-style:normal">${thread.price ? money(thread.price) : ''}</i>
            </span>
            ${icon.chevronRight('style="width:15px;height:15px;color:var(--ink-30)"')}
          </button>`
        : ''
    }

    <div class="page chat-page" style="padding-top:4px;gap:7px">
      ${messages
        .map(
          (m) => `<div class="bubble-wrap ${m.mine ? 'me' : ''}">
            <div class="bubble ${m.mine ? 'me' : 'bot'}">
              ${esc(m.body)}
              <span class="bubble-time">${elapsed(m.created_at)}</span>
            </div>
            ${m.offer ? `<div class="offer-chip">Offer ${money(m.offer)}</div>` : ''}
          </div>`,
        )
        .join('')}
    </div>

    <div class="ai-composer">
      <div class="composer">
        <button class="icon-btn sm" data-chat-offer aria-label="Make an offer">${icon.receipt('style="width:17px;height:17px"')}</button>
        <input data-chat-input placeholder="Write a message…" />
        <button class="send-btn" data-chat-send aria-label="Send">${icon.send()}</button>
      </div>
    </div>
  </div>`

export const bindChat = (root, thread, messages) => {
  const input = root.querySelector('[data-chat-input]')
  const send = async () => {
    const text = (input?.value ?? '').trim()
    if (!text) return
    input.value = ''
    try {
      const res = await api.post(`/threads/${thread.id}/messages`, { body: text })
      document.dispatchEvent(
        new CustomEvent('go-thread', { detail: { thread, messages: res.messages } }),
      )
    } catch (ex) {
      toast(ex.message, false)
    }
  }
  root.querySelector('[data-chat-send]')?.addEventListener('click', send)
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') send()
  })
  root.querySelector('[data-chat-offer]')?.addEventListener('click', () => toast('Offer sheet opens here'))
  root.querySelector('[data-chat-prop]')?.addEventListener('click', () => {
    const prop = state.properties.find((p) => p.id === thread.property_id)
    if (prop) go('detail', { slug: prop.slug })
  })
  const page = root.querySelector('.chat-page')
  if (page) page.scrollTop = page.scrollHeight
}
