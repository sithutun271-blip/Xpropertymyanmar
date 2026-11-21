/* ==========================================================
   XpropertyHub — Verifications & parcel registry
   ========================================================== */
import { icon, esc, state, api, go, toast, sheet, sheetShell, datePretty, clamp } from './core.js'
import { topBar, tabBar, section, emptyState, progress, statTile, verifyChip } from './components.js'

let verTab = 'Tasks'

const STATUS_META = {
  verified: { label: 'Verified', cls: 'ok', glyph: 'verified' },
  review: { label: 'In review', cls: 'warn', glyph: 'clock' },
  pending: { label: 'Action needed', cls: '', glyph: 'plusCircle' },
}

const earned = () =>
  (state.verifications ?? []).filter((t) => t.status === 'verified').reduce(( s, t) => s + t.points, 0)
const total = () => (state.verifications ?? []).reduce((s, t) => s + t.points, 0) || 1

export const verifications = () => {
  const tasks = state.verifications ?? []
  const parcels = state.parcels ?? []
  const score = Math.round((earned() / total()) * 100)
  const done = tasks.filter((t) => t.status === 'verified').length

  return `
  <div class="screen" data-screen="verifications">
    <div class="aura"></div>
    ${topBar({
      title: 'Verifications',
      subtitle: 'Trust score & parcel registry',
      right: `<button class="icon-btn" data-ver-help aria-label="Help">${icon.info()}</button>`,
    })}

    <div class="page" style="padding-top:2px;gap:14px">
      <div class="trust-card">
        <div class="between">
          <div>
            <div class="tiny" style="color:var(--gold)">Trust score</div>
            <div class="row gap-8" style="align-items:baseline;margin-top:2px">
              <span class="h-display" style="font-size:32px;color:#fff">${score}</span>
              <span class="tiny" style="color:rgba(255,255,255,.5)">/ 100</span>
            </div>
          </div>
          <span class="chip gold">Level ${state.user?.level ?? 1}</span>
        </div>
        <div style="margin:13px 0 8px">${progress(score)}</div>
        <div class="tiny" style="color:rgba(255,255,255,.6)">
          ${done} of ${tasks.length} checks complete · ${earned()} of ${total()} points
        </div>
        <div class="trust-stats">
          <div><b>${parcels.length}</b><span>parcels held</span></div>
          <div><b>${parcels.filter((p) => p.status === 'verified').length}</b><span>verified</span></div>
          <div><b>${parcels.reduce((s, p) => s + (p.transfers ?? 0), 0)}</b><span>transfers</span></div>
        </div>
      </div>

      <div class="seg-row">
        ${['Tasks', 'Parcels'].map((t) => `<button class="seg-tab${verTab === t ? ' on' : ''}" data-ver-tab="${t}">${t}</button>`).join('')}
      </div>

      ${
        verTab === 'Tasks'
          ? `<div class="stack gap-9">
              ${tasks
                .map((t) => {
                  const meta = STATUS_META[t.status] ?? STATUS_META.pending
                  return `<article class="task-row">
                    <span class="task-ico ${meta.cls}">${icon[meta.glyph]('style="width:16px;height:16px"')}</span>
                    <div class="grow" style="min-width:0">
                      <div class="h3" style="font-size:12.5px">${esc(t.label)}</div>
                      ${t.label_mm ? `<div class="mm" style="font-size:10.5px;margin-top:1px">${esc(t.label_mm)}</div>` : ''}
                      <div class="tiny" style="margin-top:2px;line-height:1.45">${esc(t.detail ?? '')}</div>
                    </div>
                    ${
                      t.status === 'verified'
                        ? `<span class="chip ok" style="flex:none">${icon.check('style="width:10px;height:10px"')}Done</span>`
                        : `<button class="btn btn-sm ${t.status === 'review' ? 'btn-ghost' : 'btn-primary'}" style="flex:none" data-ver-do="${esc(t.id)}">${
                            t.status === 'review' ? 'Review' : 'Verify'
                          }</button>`
                    }
                  </article>`
                })
                .join('')}
            </div>`
          : parcels.length
            ? `<div class="stack gap-9">
                ${parcels
                  .map(
                    (p) => `<article class="parcel-row" data-parcel-open="${esc(p.parcel_no)}">
                      <div class="between">
                        <div style="min-width:0">
                          <div class="tiny" style="font-family:ui-monospace,monospace;font-weight:700">${esc(p.parcel_no)}</div>
                          <div class="h3" style="font-size:12.5px;margin-top:2px">${esc(p.title)}</div>
                        </div>
                        ${verifyChip(p.status)}
                      </div>
                      <div class="hr-soft" style="margin:9px 0"></div>
                      <div class="row gap-12 tiny">
                        <span>${icon.pin('style="width:11px;height:11px"')} ${esc(p.township)}</span>
                        <span>${icon.area('style="width:11px;height:11px"')} ${(p.acres ?? 0).toFixed(2)} ac</span>
                        <span>${icon.receipt('style="width:11px;height:11px"')} ${p.transfers} transfers</span>
                      </div>
                    </article>`,
                  )
                  .join('')}
              </div>`
            : emptyState('No parcels claimed', 'Claim a parcel to unlock its transfer history.', '', 'shield')
      }

      <button class="panel-cta" data-parcel-claim>
        <span class="grow" style="text-align:left">
          <span class="h3" style="display:block;color:#fff;font-size:13.5px">Claim another parcel</span>
          <span class="tiny" style="display:block;margin-top:2px;color:rgba(255,255,255,.6)">Upload the grant deed and match the Mapa reference</span>
        </span>
        ${icon.plusCircle('style="width:18px;height:18px;color:var(--gold)"')}
      </button>
    </div>
    ${tabBar('verifications')}
  </div>`
}

export const bindVerifications = (root) => {
  root.querySelectorAll('[data-ver-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      verTab = b.dataset.verTab
      document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
    }),
  )
  root.querySelectorAll('[data-ver-do]').forEach((b) =>
    b.addEventListener('click', () => openVerSheet(b.dataset.verDo)),
  )
  root.querySelectorAll('[data-parcel-open]').forEach((b) =>
    b.addEventListener('click', () => openParcelDetail(b.dataset.parcelOpen)),
  )
  root.querySelector('[data-parcel-claim]')?.addEventListener('click', openClaimSheet)
  root.querySelector('[data-ver-help]')?.addEventListener('click', () =>
    sheet(
      sheetShell(
        'How verification works',
        `<div class="stack gap-12">
          ${[
            ['Identity', 'NRC and phone are matched against your account. Worth 40 points.'],
            ['Parcel claim', 'Upload the grant deed. An officer reads the plot number and Mapa reference, then attaches the transfer history.'],
            ['Professional licence', 'Only needed if you list as a surveyor, lawyer, engineer or valuer.'],
            ['Trust score', 'Points from completed checks. Higher scores rank your listings higher in search.'],
          ]
            .map(
              ([t, b]) => `<div class="card" style="padding:12px">
                <div class="h3" style="font-size:12.5px">${t}</div>
                <p class="tiny" style="margin-top:3px;line-height:1.5">${b}</p>
              </div>`,
            )
            .join('')}
        </div>`,
      ),
    ),
  )
}

const REWARD = {
  v1: 'Identity matched',
  v2: 'Parcel claimed',
  v3: 'Deed uploaded',
  v4: 'Survey booked',
  v5: 'Receipt attached',
  v6: 'Licence submitted',
}

const openVerSheet = (id) => {
  const task = (state.verifications ?? []).find((t) => t.id === id)
  if (!task) return
  const needsDeed = /deed|licence|receipt/i.test(task.label)
  sheet(
    sheetShell(
      'Complete check',
      `<div class="stack gap-14">
        <div class="card" style="padding:13px">
          <div class="h3" style="font-size:13px">${esc(task.label)}</div>
          <p class="tiny" style="margin-top:4px;line-height:1.5">${esc(task.detail ?? '')}</p>
          <div class="row gap-6" style="margin-top:9px">
            <span class="chip gold">+${task.points} points</span>
            <span class="chip">Level ${state.user?.level ?? 1}</span>
          </div>
        </div>
        ${
          needsDeed
            ? `<div class="dropzone" data-deed-drop>
                ${icon.camera('style="width:24px;height:24px"')}
                <b>Upload a clear photo</b>
                <span class="tiny">JPG or PNG · all four corners visible</span>
              </div>`
            : `<label class="field"><span>Parcel or reference number</span><input data-ver-ref placeholder="e.g. MGY-1987-0412" /></label>`
        }
        <label class="toggle-row">
          <span class="grow"><span class="h3" style="display:block;font-size:12px">Publish to the public map</span>
            <span class="tiny">Holders are never shown publicly</span>
          </span>
          <span class="switch on" data-publish-toggle role="switch" aria-checked="true"><span class="knob"></span></span>
        </label>
      </div>`,
      { footer: `<button class="btn btn-primary btn-block" data-ver-confirm>Submit for review</button>` },
    ),
    {
      onMount: (panel, close) => {
        panel.querySelector('[data-deed-drop]')?.addEventListener('click', () =>
          toast('Photo attached (demo)'),
        )
        panel.querySelector('[data-publish-toggle]')?.addEventListener('click', (e) => {
          e.currentTarget.classList.toggle('on')
        })
        panel.querySelector('[data-ver-confirm]').addEventListener('click', async () => {
          try {
            await api.post(`/verifications/${id}/complete`)
            const fresh = await api.get('/verifications')
            state.verifications = fresh.results
            close()
            toast(REWARD[id] ?? 'Check completed')
            document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
          } catch (ex) {
            toast(ex.message, false)
          }
        })
      },
    },
  )
}

const openClaimSheet = () => {
  sheet(
    sheetShell(
      'Claim a parcel',
      `<div class="stack gap-14">
        <label class="field"><span>Parcel number</span><input data-claim-no placeholder="MGY-0000-0000" /></label>
        <div class="dropzone" data-claim-drop>
          ${icon.doc('style="width:24px;height:24px"')}
          <b>Grant deed photo</b>
          <span class="tiny">Form-7 or the stamped grant deed</span>
        </div>
        <p class="tiny" style="line-height:1.5;opacity:.75">
          An officer checks the plot number against the Mapa sheet before the parcel appears on the map.
        </p>
      </div>`,
      { footer: `<button class="btn btn-primary btn-block" data-claim-submit>Submit claim</button>` },
    ),
    {
      onMount: (panel, close) => {
        panel.querySelector('[data-claim-drop]')?.addEventListener('click', () => toast('Deed attached (demo)'))
        panel.querySelector('[data-claim-submit]').addEventListener('click', () => {
          const no = panel.querySelector('[data-claim-no]').value.trim()
          if (!no) {
            toast('Enter the parcel number first', false)
            return
          }
          close()
          toast(`${no} submitted for review`)
        })
      },
    },
  )
}

const openParcelDetail = async (parcelNo) => {
  try {
    const parcel = await api.get(`/parcels/${parcelNo}`)
    sheet(
      sheetShell(
        'Parcel record',
        `<div class="stack gap-14">
          <div class="card" style="padding:14px">
            <div class="between">
              <div>
                <div class="tiny">Parcel number</div>
                <div class="h3" style="font-family:ui-monospace,monospace;font-size:13.5px">${esc(parcel.parcel_no)}</div>
              </div>
              ${verifyChip(parcel.status)}
            </div>
            <div class="hr-soft" style="margin:11px 0"></div>
            <div class="between tiny"><span>Description</span><b>${esc(parcel.title)}</b></div>
            <div class="between tiny" style="margin-top:6px"><span>Township</span><b>${esc(parcel.township)}</b></div>
            <div class="between tiny" style="margin-top:6px"><span>Area</span><b>${(parcel.acres ?? 0).toFixed(2)} acres</b></div>
            <div class="between tiny" style="margin-top:6px"><span>Holder</span><b>${esc(parcel.holder)} · ${esc(parcel.holder_role)}</b></div>
            <div class="between tiny" style="margin-top:6px"><span>Mapa sheet</span><b>${esc(parcel.mapa_ref ?? '—')}</b></div>
          </div>
          <div>
            <div class="label">Transfer history</div>
            <div class="timeline">
              ${parcel.transfers
                .map(
                  (t) => `<div class="tl-item">
                    <span class="tl-dot"></span>
                    <div class="grow">
                      <div class="tiny" style="font-weight:700">${datePretty(t.event_date)}</div>
                      <div class="tiny" style="margin-top:2px">${esc(t.from_holder)} → ${esc(t.to_holder)}</div>
                      ${t.amount ? `<div class="tiny" style="opacity:.65">MMK ${Number(t.amount).toLocaleString()}</div>` : ''}
                    </div>
                  </div>`,
                )
                .join('')}
            </div>
          </div>
        </div>`,
        { subtitle: `${parcel.transfers.length} transfers on record` },
      ),
    )
  } catch (ex) {
    toast(ex.message, false)
  }
}
