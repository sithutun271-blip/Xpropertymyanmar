/* ==========================================================
   XpropertyHub — Digital land registry module
   Deepens the parcel / verification screens with registry-desk
   tools: parcel lookup, ownership chain, Mapa reference,
   encumbrance notes and an append-only event log.

   Reference: the "Digital Parcel Ref" card in
   futuristic_legally_valid_property_detail_specifications_system.tsx
   ========================================================== */
import {
  icon, esc, state, api, go, toast, sheet, sheetShell, money, datePretty, elapsed,
} from './core.js'
import { topBar, tabBar, section, emptyState, verifyChip, statTile } from './components.js'

const KINDS = [
  'Title search',
  'Encumbrance check',
  'Boundary survey',
  'Transfer verified',
  'Heritage registration',
  'Zoning enquiry',
]

let activeParcel = ''
let registryEvents = []
let loaded = false

const parcelList = () => state.parcels ?? []
const findParcel = (no) => parcelList().find((p) => p.parcel_no === no)

const loadEvents = async (parcelNo) => {
  try {
    const res = await api.get(`/registry?parcel=${encodeURIComponent(parcelNo)}`)
    registryEvents = res.results ?? []
  } catch {
    registryEvents = []
  }
}

/* ---------------- shell ---------------- */
export const registry = async (params = {}) => {
  const list = parcelList()
  const requested = params.parcel && findParcel(params.parcel) ? params.parcel : activeParcel || list[0]?.parcel_no || ''
  activeParcel = requested
  if (requested) await loadEvents(requested)
  loaded = true

  const parcel = findParcel(requested)
  const mine = parcel ? (state.properties ?? []).filter((p) => p.parcel_no === parcel.parcel_no) : []
  const verified = list.filter((p) => p.status === 'verified').length

  return `
  <div class="screen" data-screen="registry">
    <div class="aura"></div>
    ${topBar({
      title: 'Land registry',
      subtitle: 'Digital parcel records · Mandalay',
      back: true,
      right: `<button class="icon-btn" data-registry-refresh aria-label="Refresh">${icon.trend('style="width:17px;height:17px"')}</button>`,
    })}

    <div class="page" style="padding-top:4px;gap:15px">
      <div class="spec-grid">
        ${statTile('Parcels', String(list.length))}
        ${statTile('Verified', String(verified))}
        ${statTile('In review', String(list.length - verified))}
        ${statTile('Events', String(registryEvents.length))}
      </div>

      ${
        list.length
          ? `<div>
              ${section('Select a parcel', `<span class="tiny">${list.length} on record</span>`)}
              <div class="reg-rail">
                ${list
                  .map(
                    (p) => `<button class="reg-chip${p.parcel_no === requested ? ' on' : ''}" data-registry-pick="${esc(p.parcel_no)}">
                      <span class="reg-chip-no">${esc(p.parcel_no)}</span>
                      <span class="tiny truncate">${esc(p.title)}</span>
                    </button>`,
                  )
                  .join('')}
              </div>
            </div>`
          : emptyState('No parcels on record', 'Claim a parcel from Verifications and its registry record appears here.', `<button class="btn btn-primary btn-sm" data-nav="verifications">Claim a parcel</button>`, 'shield')
      }

      ${
        parcel
          ? `<div>
              ${section('Parcel record', verifyChip(parcel.status))}
              <div class="card" style="padding:15px">
                <div class="between" style="align-items:flex-start">
                  <div style="min-width:0">
                    <div class="tiny">Parcel number</div>
                    <div class="h3" style="font-family:ui-monospace,monospace;font-size:14px">${esc(parcel.parcel_no)}</div>
                    <div class="tiny" style="margin-top:3px">${esc(parcel.title)} · ${esc(parcel.township)}</div>
                  </div>
                  <span class="chip">${(parcel.acres ?? 0).toFixed(2)} ac</span>
                </div>
                <div class="hr-soft" style="margin:12px 0"></div>
                <div class="reg-rows">
                  <div class="between tiny"><span>Holder</span><b>${esc(parcel.holder ?? '—')}</b></div>
                  <div class="between tiny"><span>Holder role</span><b>${esc(parcel.holder_role ?? '—')}</b></div>
                  <div class="between tiny"><span>Mapa reference</span><b style="font-family:ui-monospace,monospace">${esc(parcel.mapa_ref ?? '—')}</b></div>
                  <div class="between tiny"><span>Transfers on record</span><b>${parcel.transfers ?? 0}</b></div>
                  <div class="between tiny"><span>Last updated</span><b>${datePretty(parcel.updated_at)}</b></div>
                </div>
                ${
                  mine.length
                    ? `<button class="btn btn-ghost btn-sm btn-block" style="margin-top:12px" data-slug="${esc(mine[0].slug)}">
                        ${icon.eye('style="width:14px;height:14px"')} View the listing
                      </button>`
                    : ''
                }
              </div>
            </div>

            <div>
              ${section('Ownership chain', `<button class="more" data-registry-chain="${esc(parcel.parcel_no)}">Transfers ${icon.chevronRight()}</button>`)}
              <div class="card" style="padding:14px">
                <div class="reg-chain">
                  <div class="reg-chain-node">
                    <span class="reg-chain-dot"></span>
                    <div>
                      <div class="tiny" style="font-weight:700">Recorded holder</div>
                      <div class="tiny" style="opacity:.7">${esc(parcel.holder ?? '—')} · ${esc(parcel.holder_role ?? '—')}</div>
                    </div>
                  </div>
                  <div class="reg-chain-node">
                    <span class="reg-chain-dot gold"></span>
                    <div>
                      <div class="tiny" style="font-weight:700">Mapa cross-check</div>
                      <div class="tiny" style="opacity:.7">${esc(parcel.mapa_ref ?? '—')} · ${parcel.transfers ?? 0} prior transfer${(parcel.transfers ?? 0) === 1 ? '' : 's'}</div>
                    </div>
                  </div>
                </div>
                <p class="tiny" style="margin-top:11px;line-height:1.5;opacity:.7">
                  A digital record is a search aid. It is not a government title deed and cannot replace a cadastral
                  survey or the township office register.
                </p>
              </div>
            </div>

            <div>
              ${section('Registry desk actions')}
              <div class="chip-wrap">
                ${KINDS.map(
                  (k) => `<button class="chip-sel" data-registry-log="${esc(k)}">${icon.plus('style="width:11px;height:11px"')} ${esc(k)}</button>`,
                ).join('')}
              </div>
            </div>

            <div>
              ${section('Event log', `<span class="tiny">${registryEvents.length} entr${registryEvents.length === 1 ? 'y' : 'ies'}</span>`)}
              ${
                registryEvents.length
                  ? `<div class="stack gap-8">
                      ${registryEvents
                        .map(
                          (e) => `<article class="reg-event">
                            <div class="between" style="gap:8px">
                              <span class="reg-event-kind">${esc(e.kind)}</span>
                              <span class="tiny" style="opacity:.6">${esc(elapsed(e.created_at))}</span>
                            </div>
                            ${e.detail ? `<p class="tiny" style="margin-top:3px;line-height:1.45">${esc(e.detail)}</p>` : ''}
                            <div class="tiny" style="opacity:.5;margin-top:3px">${esc(e.actor_name ?? e.actor ?? 'Registry desk')}</div>
                          </article>`,
                        )
                        .join('')}
                    </div>`
                  : `<div class="card" style="padding:13px"><div class="tiny">No registry events logged for this parcel yet.</div></div>`
              }
            </div>`
          : ''
      }

      <div class="note-box warn">
        ${icon.shield('style="width:13px;height:13px"')}
        <span>Registry tools record what has been checked and by whom. Only an authorized administrator can change a parcel's verification status, and only after reviewing the underlying documents.</span>
      </div>
    </div>
    ${tabBar('verifications')}
  </div>`
}

/* ---------------- binders ---------------- */
export const bindRegistry = (root) => {
  root.querySelectorAll('[data-registry-pick]').forEach((b) =>
    b.addEventListener('click', () => go('registry', { parcel: b.dataset.registryPick })),
  )

  root.querySelectorAll('[data-registry-refresh]').forEach((b) =>
    b.addEventListener('click', async () => {
      const params = { parcel: activeParcel }
      document.dispatchEvent(new CustomEvent('route', { detail: { name: 'registry', params } }))
    }),
  )

  root.querySelectorAll('[data-registry-chain]').forEach((b) =>
    b.addEventListener('click', () => openChainSheet(b.dataset.registryChain)),
  )

  root.querySelectorAll('[data-registry-log]').forEach((b) =>
    b.addEventListener('click', () => openLogSheet(activeParcel, b.dataset.registryLog)),
  )
}

/* ---------------- ownership chain sheet ---------------- */
const openChainSheet = async (parcelNo) => {
  const parcel = await api.get(`/parcels/${encodeURIComponent(parcelNo)}`)
  sheet(
    sheetShell(
      'Ownership chain',
      `<div class="stack gap-14">
        <div class="card" style="padding:14px">
          <div class="tiny">Parcel</div>
          <div class="h3" style="font-family:ui-monospace,monospace;font-size:14px">${esc(parcel.parcel_no)}</div>
          <div class="tiny" style="margin-top:3px">${esc(parcel.title)} · ${esc(parcel.township)}</div>
          <div class="row gap-6" style="margin-top:9px">${verifyChip(parcel.status)}<span class="chip">${(parcel.acres ?? 0).toFixed(2)} acres</span></div>
        </div>
        <div>
          <div class="label">Transfers on record</div>
          ${
            parcel.transfers?.length
              ? `<div class="timeline">
                  ${parcel.transfers
                    .map(
                      (t) => `<div class="tl-item">
                        <span class="tl-dot"></span>
                        <div class="grow">
                          <div class="tiny" style="font-weight:700">${datePretty(t.event_date)}</div>
                          <div class="tiny" style="margin-top:2px">${esc(t.from_holder)} → ${esc(t.to_holder)}</div>
                          <div class="tiny" style="opacity:.65;margin-top:1px">${esc(t.note ?? '')}${t.amount ? ` · ${money(t.amount)}` : ''}</div>
                        </div>
                      </div>`,
                    )
                    .join('')}
                </div>`
              : `<div class="tiny" style="opacity:.65">No transfers logged for this parcel.</div>`
          }
        </div>
      </div>`,
      { subtitle: `${parcel.transfers?.length ?? 0} verified transfers` },
    ),
  )
}

/* ---------------- log a registry event ---------------- */
const openLogSheet = (parcelNo, kind) => {
  if (!parcelNo) return
  sheet(
    sheetShell(
      kind,
      `<div class="stack gap-14">
        <div class="card" style="padding:12px">
          <div class="tiny">Parcel</div>
          <div class="h3" style="font-family:ui-monospace,monospace;font-size:13px">${esc(parcelNo)}</div>
        </div>
        <label class="field">
          <span>Note for the record</span>
          <textarea name="detail" rows="3" placeholder="What did you check, and what did you find?"></textarea>
        </label>
        <div class="note-box warn">
          ${icon.shield('style="width:13px;height:13px"')}
          <span>This adds an entry to the parcel's event log. It does not change the parcel's verification status.</span>
        </div>
      </div>`,
      { footer: `<button class="btn btn-primary btn-block" data-registry-save>Log this check</button>` },
    ),
    {
      onMount: (panel, close) => {
        panel.querySelector('[data-registry-save]').addEventListener('click', async () => {
          if (!state.user?.id) {
            close()
            toast('Sign in to use registry tools', false)
            go('login')
            return
          }
          const detail = panel.querySelector('textarea[name=detail]')?.value?.trim() ?? ''
          try {
            await api.post(`/registry/${encodeURIComponent(parcelNo)}/events`, { kind, detail })
            close()
            toast('Registry entry logged')
            await loadEvents(parcelNo)
            document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
          } catch (ex) {
            toast(ex.message, false)
          }
        })
      },
    },
  )
}
