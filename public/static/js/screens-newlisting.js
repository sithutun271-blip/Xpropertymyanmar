/* ==========================================================
   XpropertyHub — New listing wizard (12 steps)
   Purpose → Category → Basics → Location → Specifications →
   Pricing → Land class → Photos → Documents → Features →
   Seller → Review
   ========================================================== */
import { icon, esc, state, api, go, toast, money, fullKyat } from './core.js'
import { topBar, tabBar } from './components.js'

const PUBLISH_MIN = 60
const MAX_PHOTOS = 12

const STEPS = [
  { k: 'purpose', l: 'Purpose' },
  { k: 'category', l: 'Category' },
  { k: 'basics', l: 'Basics' },
  { k: 'location', l: 'Location' },
  { k: 'specs', l: 'Specifications' },
  { k: 'pricing', l: 'Pricing' },
  { k: 'land', l: 'Land class' },
  { k: 'photos', l: 'Photos' },
  { k: 'docs', l: 'Documents' },
  { k: 'features', l: 'Features' },
  { k: 'seller', l: 'Seller' },
  { k: 'review', l: 'Review' },
]

const CATEGORIES = [
  { v: 'residential', l: 'Residential', mm: 'အိမ်ရာ', g: 'home', kind: 'house' },
  { v: 'house', l: 'House', mm: 'အိမ်', g: 'home', kind: 'house' },
  { v: 'condominium', l: 'Condominium', mm: 'ကွန်ဒို', g: 'building', kind: 'apartment' },
  { v: 'apartment', l: 'Apartment', mm: 'အခန်း', g: 'building', kind: 'apartment' },
  { v: 'land', l: 'Land', mm: 'မြေ', g: 'area', kind: 'land' },
  { v: 'commercial', l: 'Commercial', mm: 'စီးပွားရေး', g: 'pros', kind: 'commercial' },
  { v: 'industrial', l: 'Industrial', mm: 'စက်မှုလုပ်ငန်း', g: 'building', kind: 'commercial' },
  { v: 'agricultural', l: 'Agricultural', mm: 'လယ်ယာမြေ', g: 'area', kind: 'land' },
  { v: 'hospitality', l: 'Hospitality', mm: 'ဧည့်ဝန်ဆောင်မှု', g: 'home', kind: 'commercial' },
  { v: 'other', l: 'Other', mm: 'အခြား', g: 'grid', kind: 'house' },
]

const CONDITIONS = ['New build', 'Excellent', 'Good', 'Fair', 'Needs renovation']
const LISTING_AS = [
  { v: 'owner', l: 'Property owner' },
  { v: 'agent', l: 'Licensed agent' },
  { v: 'developer', l: 'Developer' },
  { v: 'family', l: 'Family representative' },
  { v: 'other', l: 'Other authority' },
]
const VISIBILITY = [
  { v: 'exact', l: 'Exact location', d: 'Show the pin publicly at the exact spot.' },
  { v: 'approx', l: 'Approximate location', d: 'Show the pin near, but not exactly on, the property.' },
  { v: 'private', l: 'Private location', d: 'The pin is shared privately with approved interested buyers only.' },
]
const SHAPES = ['Rectangle', 'Square', 'Irregular', 'Corner plot', 'Flag lot']

/* ---------------- land classification ----------------
   Reference: the Land Classification / Ownership–Legal Rights modal.
   12 land types; each land type only offers the rights that are
   legally compatible with it. */
const LAND_CLASSES = [
  { v: 'Grant Land', mm: 'ဂရန့်မြေ' },
  { v: 'Permit Land', mm: 'ပါမစ်မြေ' },
  { v: 'Freehold Land', mm: 'အပိုင်မြေ' },
  { v: 'Farmland / Agricultural Land', mm: 'လယ်ယာမြေ' },
  { v: 'La/Na 39', mm: 'လန ၃၉' },
  { v: 'Vacant, Fallow or Virgin Land', mm: 'မြေလွတ်၊ မြေလပ်၊ မြေရိုင်း' },
  { v: 'Forest Land', mm: 'သစ်တောမြေ' },
  { v: 'Urban Land', mm: 'မြို့မြေ' },
  { v: 'Village Land', mm: 'ကျေးရွာမြေ' },
  { v: 'Religious Land', mm: 'သာသနာ့မြေ' },
  { v: 'Government-Allocated Land', mm: 'အစိုးရချထားမြေ' },
  { v: 'Other / Not sure', mm: 'အခြား / မသေချာ' },
]

/* every right the app knows about, with the exact helper copy */
const RIGHT_INFO = {
  'Freehold interest': 'Permanent ownership of the land, freely transferable and inheritable.',
  'Government grant / leasehold rights':
    'Held under a government grant or long-term lease; transfer usually needs departmental approval.',
  'Leasehold rights': 'Right to use the land for the lease term only; ownership stays with the lessor.',
  'Government-authorized occupation or use':
    'Occupation or use allowed by a government order, limited to its stated purpose and period.',
  'Permit-based rights': 'Held under a permit (ပါမစ်); renewable and normally not transferable without approval.',
  'Farmland-use rights': 'Rights to cultivate the land for agricultural use under the farmland law.',
  'Condominium ownership': 'Ownership of a unit in a registered condominium building, with a share of common areas.',
  'Co-ownership': 'Ownership shared between several persons by agreed or inherited shares.',
  'Inherited rights': 'Rights passed down to heirs; a succession or heirship document is needed to transfer.',
  'Other / Not sure': 'Any other right — the admin verifies it before the listing is approved.',
}

/* land type → compatible rights, in the reference order */
const LAND_RIGHTS_BY_TYPE = {
  'Grant Land': [
    'Freehold interest',
    'Government grant / leasehold rights',
    'Co-ownership',
    'Inherited rights',
    'Other / Not sure',
  ],
  'Permit Land': [
    'Government-authorized occupation or use',
    'Permit-based rights',
    'Co-ownership',
    'Inherited rights',
    'Other / Not sure',
  ],
  'Freehold Land': [
    'Freehold interest',
    'Leasehold rights',
    'Co-ownership',
    'Inherited rights',
    'Other / Not sure',
  ],
  'Farmland / Agricultural Land': [
    'Farmland-use rights',
    'Government-authorized occupation or use',
    'Inherited rights',
    'Other / Not sure',
  ],
  'La/Na 39': ['Government-authorized occupation or use', 'Permit-based rights', 'Other / Not sure'],
  'Vacant, Fallow or Virgin Land': [
    'Government grant / leasehold rights',
    'Government-authorized occupation or use',
    'Other / Not sure',
  ],
  'Forest Land': ['Government-authorized occupation or use', 'Other / Not sure'],
  'Urban Land': [
    'Freehold interest',
    'Government grant / leasehold rights',
    'Leasehold rights',
    'Condominium ownership',
    'Co-ownership',
    'Inherited rights',
    'Other / Not sure',
  ],
  'Village Land': [
    'Freehold interest',
    'Government-authorized occupation or use',
    'Co-ownership',
    'Inherited rights',
    'Other / Not sure',
  ],
  'Religious Land': ['Government-authorized occupation or use', 'Other / Not sure'],
  'Government-Allocated Land': [
    'Government-authorized occupation or use',
    'Government grant / leasehold rights',
    'Leasehold rights',
    'Other / Not sure',
  ],
  'Other / Not sure': [
    'Freehold interest',
    'Government grant / leasehold rights',
    'Leasehold rights',
    'Government-authorized occupation or use',
    'Permit-based rights',
    'Farmland-use rights',
    'Condominium ownership',
    'Co-ownership',
    'Inherited rights',
    'Other / Not sure',
  ],
}

const rightsFor = (landClass) => LAND_RIGHTS_BY_TYPE[landClass] ?? []

const PERMITTED_USE = [
  'Residential', 'Commercial', 'Industrial', 'Agricultural',
  'Mixed-use', 'Religious', 'Government / Public',
  'Other (subject to approval)', 'Not sure',
]
const TITLE_DOCS = [
  { l: 'Grant document', mm: 'ဂရန်စာချုပ်' },
  { l: 'Land permit', mm: 'ပါမစ်' },
  { l: 'Land Use Certificate (Form 7)', mm: 'လယ်ယာမြေလုပ်ပိုင်ခွင့်လက်မှတ်' },
  { l: 'La/Na 39 authorization', mm: 'လန ၃၉ အခွင့်အမိန့်' },
  { l: 'Freehold title document', mm: 'ပိုင်ဆိုင်မှုစာချုပ်' },
  { l: 'Government allocation document', mm: 'အစိုးရချထားစာချုပ်' },
  { l: 'Lease agreement', mm: 'ငှားရမ်းစာချုပ်' },
  { l: 'Condominium ownership deed', mm: 'ကွန်ဒိုပိုင်ဆိုင်မှုစာချုပ်' },
]
const SUPPORT_DOCS = [
  { l: 'Form 105 (land map)', mm: 'မြေပုံ (ဖောင် ၁၀၅)' },
  { l: 'Form 106 (land record)', mm: 'မြေပုံစာရင်း (ဖောင် ၁၀၆)' },
  { l: 'Registered sale deed', mm: 'ဝယ်ရောင်းစာချုပ်' },
  { l: 'Gift deed', mm: 'လက်ဆောင်းစာချုပ်' },
  { l: 'Inheritance documents', mm: 'အမွေဆက်ခံစာချုပ်' },
  { l: 'Partition deed', mm: 'ခွဲဝေစာချုပ်' },
  { l: 'Mortgage deed', mm: 'အပေါင်စာချုပ်' },
  { l: 'Tax payment receipts', mm: 'အခွန်ဆောင်ပြေစာ' },
  { l: 'Court order / judgment', mm: 'တရားစီရင်ချက်' },
  { l: 'Other supporting document', mm: 'အခြားအထောက်အထား' },
]

/* the checklist shown under the land classification step — matches the
   "LAND AND TITLE DOCUMENTS" rows in the reference modal */
const LAND_DOCS = [
  { l: 'Grant document', mm: 'ဂရန်စာချုပ်' },
  { l: 'Permit document', mm: 'ပါမစ်' },
  { l: 'Form 7 (farmland use certificate)', mm: 'လယ်ယာမြေလုပ်ပိုင်ခွင့်လက်မှတ်' },
  { l: 'La/Na 39 authorization', mm: 'လန ၃၉ အခွင့်အမိန့်' },
  { l: 'Freehold title document', mm: 'ပိုင်ဆိုင်မှုစာချုပ်' },
  { l: 'Condominium ownership deed', mm: 'ကွန်ဒိုပိုင်ဆိုင်မှုစာချုပ်' },
  { l: 'Lease agreement', mm: 'ငှားရမ်းစာချုပ်' },
  { l: 'Form 105 (land map)', mm: 'မြေပုံ (ဖောင် ၁၀၅)' },
]
const FEATURES = [
  'Parking', 'Security', 'Electricity', 'Water supply', 'Swimming pool',
  'Gymnasium', 'Elevator', 'Garden', 'Internet', 'Air conditioning',
  'Backup generator', 'Playground', 'Balcony', 'CCTV', 'Fire safety',
]

const SAMPLES = [
  '/static/img/house-suburban.webp',
  '/static/img/house-family.webp',
  '/static/img/house-classic.webp',
  '/static/img/villa-pool.webp',
  '/static/img/kitchen-1.webp',
  '/static/img/bedroom-1.webp',
  '/static/img/villa-aurora.webp',
  '/static/img/house-wood.webp',
]

let step = 0
let draft = null

/* ---------------- draft ---------------- */
export const resetDraft = () => {
  step = 0
  draft = {
    purpose: 'sale',
    category: '',
    kind: 'house',
    title: '',
    titleMm: '',
    description: '',
    condition: '',
    listingAs: 'owner',
    street: '',
    building: '',
    address: '',
    visibility: 'exact',
    township: state.townships?.[0] ?? 'Chanayethazan',
    areaSqft: 0,
    landAcres: 0,
    frontWidthFt: 0,
    lengthFt: 0,
    landShape: '',
    roadAccess: 1,
    roadWidthFt: 0,
    beds: 0,
    baths: 0,
    parking: 0,
    yearBuilt: '',
    price: 0,
    currency: 'MMK',
    negotiable: 1,
    landClass: '',
    landRights: '',
    permittedUse: '',
    images: [],
    videoUrl: '',
    tourUrl: '',
    floorPlan: '',
    documents: [],
    features: [],
    contactName: state.user?.name ?? '',
    contactPhone: '',
  }
}

const isLand = () => draft.kind === 'land'
const isBuilt = () => !isLand()

/* ---------------- completeness ---------------- */
const CHECKS = [
  ['Listing title', 6, (d) => !!d.title.trim()],
  ['Burmese title', 3, (d) => !!d.titleMm.trim()],
  ['Description (40+ characters)', 6, (d) => d.description.trim().length >= 40],
  ['Property category', 4, (d) => !!d.category],
  ['Property condition', 3, (d) => !!d.condition],
  ['Township', 6, (d) => !!d.township],
  ['Street or full address', 5, (d) => !!(d.street.trim() || d.address.trim())],
  ['Asking price', 12, (d) => Number(d.price) > 0],
  ['Area measurement', 7, (d) => (d.kind === 'land' ? Number(d.landAcres) > 0 : Number(d.areaSqft) > 0)],
  ['5 or more photographs', 12, (d) => d.images.length >= 5],
  ['At least one feature', 4, (d) => d.features.length > 0],
  ['An ownership document', 8, (d) => d.documents.length > 0],
  ['Contact number', 6, (d) => !!d.contactPhone.trim()],
  ['Land classification', 4, (d) => (d.kind !== 'land' ? true : !!d.landClass)],
  ['Location visibility', 2, (d) => !!d.visibility],
  ['Listing capacity', 2, (d) => !!d.listingAs],
]

const completeness = () => {
  const total = CHECKS.reduce((s, [, w]) => s + w, 0)
  const earned = CHECKS.reduce((s, [, w, fn]) => s + (fn(draft) ? w : 0), 0)
  return {
    pct: Math.round((earned / total) * 100),
    missing: CHECKS.filter(([, , fn]) => !fn(draft)).map(([l, w]) => ({ l, w })),
  }
}

/* ---------------- shell ---------------- */
export const newListing = () => {
  if (!draft) resetDraft()
  const c = completeness()
  const body = [
    stepPurpose, stepCategory, stepBasics, stepLocation, stepSpecs, stepPricing,
    stepLand, stepPhotos, stepDocs, stepFeatures, stepSeller, stepReview,
  ][step]()

  return `
  <div class="screen" data-screen="newlisting">
    <div class="aura"></div>
    ${topBar({
      title: 'New listing',
      subtitle: `Step ${step + 1} of ${STEPS.length}`,
      left: `<button class="icon-btn" data-back aria-label="Back">${icon.chevronLeft()}</button>`,
      right: `<button class="icon-btn" data-listing-reset aria-label="Start over">${icon.close()}</button>`,
    })}

    <div class="wiz-head">
      <div class="between" style="margin-bottom:5px">
        <span class="tiny" style="font-weight:700;letter-spacing:.02em">STEP ${step + 1} OF ${STEPS.length}</span>
        <span class="tiny" style="font-weight:700">${Math.round(((step + 1) / STEPS.length) * 100)}% COMPLETE</span>
      </div>
      <div class="bar"><span style="width:${((step + 1) / STEPS.length) * 100}%"></span></div>

      <div class="completeness${c.pct >= PUBLISH_MIN ? ' ok' : ''}">
        <span class="grow">Listing completeness</span>
        <b>${c.pct}%${c.pct >= PUBLISH_MIN ? ' · ready to publish' : ` · ${PUBLISH_MIN - c.pct}% to publish`}</b>
      </div>

      <div class="wiz-strip" data-wiz-strip>
        ${STEPS.map(
          (s, i) => `<button class="wiz-tab${i === step ? ' on' : ''}${i < step ? ' done' : ''}" data-wiz-go="${i}">
            ${i < step ? icon.check('style="width:10px;height:10px"') : ''}${esc(s.l)}
          </button>`,
        ).join('')}
      </div>
    </div>

    <div class="page" style="padding-top:2px;gap:15px">
      ${body}
    </div>

    <div class="wiz-foot">
      <div class="sticky-actions">
        ${step > 0 ? `<button class="btn btn-ghost grow" data-wiz-back>Back</button>` : ''}
        <button class="btn btn-primary grow" data-wiz-next>
          ${step === STEPS.length - 1 ? 'Publish listing' : 'Continue'}
        </button>
      </div>
      <button class="wiz-draft" data-wiz-draft>${icon.doc('style="width:14px;height:14px"')} Save as draft</button>
    </div>
    ${tabBar('newlisting')}
  </div>`
}

/* ---------------- 1. purpose ---------------- */
const stepPurpose = () => `
  <div class="stack gap-14">
    <div>
      <h2 class="h-display" style="font-size:19px">What do you want to do?</h2>
      <p class="tiny" style="margin-top:4px;line-height:1.55">
        Only the fields relevant to your answer will be asked — with Myanmar names to help you choose.
      </p>
    </div>
    <div class="choice-list">
      ${[
        { v: 'sale', l: 'Sell the property', mm: 'ရောင်းချမည်', d: 'List a parcel for sale on the open market.', g: 'wallet' },
        { v: 'rent', l: 'Rent it out', mm: 'ငှားရမ်းမည်', d: 'List monthly rental availability.', g: 'home' },
      ]
        .map(
          (o) => `<button class="choice-card${draft.purpose === o.v ? ' on' : ''}" data-f-seg="purpose" data-f-val="${o.v}">
            <span class="choice-ico">${icon[o.g]('style="width:18px;height:18px"')}</span>
            <span class="grow" style="text-align:left">
              <b>${o.l}</b>
              <i class="mm">${esc(o.mm)}</i>
              <span class="tiny" style="display:block;margin-top:3px;line-height:1.45">${o.d}</span>
            </span>
            <span class="radio-dot"></span>
          </button>`,
        )
        .join('')}
    </div>
    <div class="note-box">
      ${icon.info('style="width:13px;height:13px"')}
      <span>Listing is free. A verified parcel ranks higher in search and shows the registry badge.</span>
    </div>
  </div>`

/* ---------------- 2. category ---------------- */
const stepCategory = () => `
  <div class="stack gap-14">
    <div>
      <h2 class="h-display" style="font-size:19px">Property category</h2>
      <p class="tiny" style="margin-top:4px;line-height:1.55">
        Only the fields relevant to this category will be asked — with Myanmar names to help you choose.
      </p>
    </div>
    <div class="cat-grid">
      ${CATEGORIES.map(
        (c) => `<button class="cat-tile${draft.category === c.v ? ' on' : ''}" data-f-cat="${c.v}">
          <span class="cat-ico">${icon[c.g]('style="width:19px;height:19px"')}</span>
          <b>${c.l}</b>
          <i class="mm">${esc(c.mm)}</i>
        </button>`,
      ).join('')}
    </div>
    <div class="tiny" style="font-weight:600">
      Chosen: <b>${draft.category ? CATEGORIES.find((c) => c.v === draft.category).l : 'none yet'}</b>
    </div>
  </div>`

/* ---------------- 3. basics ---------------- */
const stepBasics = () => `
  <div class="stack gap-13">
    <div>
      <h2 class="h-display" style="font-size:19px">Basic information</h2>
      <p class="tiny" style="margin-top:4px;line-height:1.5">A clear title and honest description build buyer trust.</p>
    </div>

    <label class="field">
      <span>Listing title <em class="req">*</em></span>
      <input data-f="title" value="${esc(draft.title)}" maxlength="90"
        placeholder="Modern 3-Bedroom Condominium with City View in Mandalay" />
    </label>

    <label class="field">
      <span>Title in Myanmar <span class="opt">(optional)</span></span>
      <input data-f="titleMm" class="mm-input" value="${esc(draft.titleMm)}"
        placeholder="မြို့ရှုခင်းမြင်ရသော အိပ်ခန်း ၃ ခန်း ကွန်ဒို" />
    </label>

    <label class="field">
      <span>Detailed description <em class="req">*</em></span>
      <textarea data-f="description" rows="4" maxlength="1200" data-desc
        placeholder="Describe the property, its condition, surroundings and what makes it worth visiting. Example: Bright corner unit on the 12th floor with 3 bedrooms, 2 bathrooms, city view and dedicated parking…">${esc(draft.description)}</textarea>
      <span class="field-hint"><b data-desc-count>${draft.description.length}</b> / 1200 · aim for 40+ characters</span>
    </label>

    <label class="field">
      <span>Property condition <span class="opt">(optional)</span></span>
      <select data-f="condition">
        <option value="">Choose condition…</option>
        ${CONDITIONS.map((c) => `<option ${draft.condition === c ? 'selected' : ''}>${c}</option>`).join('')}
      </select>
    </label>

    <label class="field">
      <span>You are listing as <em class="req">*</em></span>
      <select data-f="listingAs">
        ${LISTING_AS.map((o) => `<option value="${o.v}" ${draft.listingAs === o.v ? 'selected' : ''}>${o.l}</option>`).join('')}
      </select>
      <span class="field-hint">Only claim authorization you actually hold — administrators check this during review.</span>
    </label>
  </div>`

/* ---------------- 4. location ---------------- */
const stepLocation = () => `
  <div class="stack gap-13">
    <div>
      <h2 class="h-display" style="font-size:19px">Where is it?</h2>
      <p class="tiny" style="margin-top:4px;line-height:1.5">The pin places the parcel on the satellite map.</p>
    </div>

    <label class="field">
      <span>Township <em class="req">*</em></span>
      <select data-f="township">
        ${(state.townships ?? []).map((t) => `<option ${draft.township === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
      </select>
    </label>

    <label class="field">
      <span>Street / Road <span class="opt">(optional)</span></span>
      <input data-f="street" value="${esc(draft.street)}" placeholder="e.g. 62nd Street" />
    </label>

    <label class="field">
      <span>Building name (if applicable) <span class="opt">(optional)</span></span>
      <input data-f="building" value="${esc(draft.building)}" placeholder="e.g. Golden City Condominium" />
    </label>

    <label class="field">
      <span>Full property address <span class="opt">(optional)</span></span>
      <input data-f="address" value="${esc(draft.address)}" placeholder="No. 12, 62nd Street, Ward 10, Chanayethazan" />
      <span class="field-hint">Kept private by default — shown only according to your visibility choice below.</span>
    </label>

    <div class="pin-map">
      <svg viewBox="0 0 360 260" style="width:100%;height:100%;display:block">
        <rect width="360" height="260" fill="#0b1a26"/>
        <path d="M0 190 C80 165 130 215 210 195 S320 155 360 175 L360 260 L0 260Z" fill="#12324a"/>
        <g stroke="#1d3d52" stroke-width="3">
          <line x1="0" y1="60" x2="360" y2="60"/><line x1="0" y1="120" x2="360" y2="120"/>
          <line x1="0" y1="175" x2="360" y2="175"/>
          <line x1="70" y1="0" x2="70" y2="260"/><line x1="160" y1="0" x2="160" y2="260"/>
          <line x1="250" y1="0" x2="250" y2="260"/><line x1="320" y1="0" x2="320" y2="260"/>
        </g>
        <circle cx="180" cy="132" r="30" fill="#EEBC4A" opacity=".16"/>
        <circle cx="180" cy="132" r="9" fill="#EEBC4A"/>
        <path d="M180 162 l-6 -12 h12 Z" fill="#EEBC4A"/>
      </svg>
      <span class="pin-hint">${icon.pin('style="width:12px;height:12px"')} ${esc(draft.township)} · pin set to township centre</span>
    </div>

    <div>
      <div class="label">Location visibility</div>
      <div class="choice-list">
        ${VISIBILITY.map(
          (v) => `<button class="choice-card${draft.visibility === v.v ? ' on' : ''}" data-f-seg="visibility" data-f-val="${v.v}">
            <span class="grow" style="text-align:left">
              <b>${v.l}</b>
              <span class="tiny" style="display:block;margin-top:2px;line-height:1.45">${v.d}</span>
            </span>
            <span class="radio-dot"></span>
          </button>`,
        ).join('')}
      </div>
    </div>
  </div>`

/* ---------------- 5. specifications ---------------- */
const stepSpecs = () => `
  <div class="stack gap-13">
    <div>
      <h2 class="h-display" style="font-size:19px">Property specifications</h2>
      <p class="tiny" style="margin-top:4px;line-height:1.5">
        Only the fields relevant to ${isLand() ? 'a land listing' : 'this category'} are shown. Give measurements you can verify.
      </p>
    </div>

    <div class="note-box">
      ${icon.info('style="width:13px;height:13px"')}
      <span>Measurements you enter are shown on the listing and on your Digital Parcel. Nothing is auto-invented — leave a field empty if you are not sure.</span>
    </div>

    ${
      isLand()
        ? `<div class="grid-2">
            <label class="field"><span>Total land area (sq ft)</span>
              <input data-f="areaSqft" type="number" inputmode="numeric" value="${draft.areaSqft || ''}" placeholder="4,000" /></label>
            <label class="field"><span>Front width (ft)</span>
              <input data-f="frontWidthFt" type="number" inputmode="numeric" value="${draft.frontWidthFt || ''}" placeholder="50" /></label>
            <label class="field"><span>Length / Depth (ft)</span>
              <input data-f="lengthFt" type="number" inputmode="numeric" value="${draft.lengthFt || ''}" placeholder="80" /></label>
            <label class="field"><span>Land shape</span>
              <select data-f="landShape">
                <option value="">Choose…</option>
                ${SHAPES.map((s) => `<option ${draft.landShape === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select></label>
          </div>

          <div class="field">
            <span>Direct road access</span>
            <div class="segmented compact">
              <button class="seg${draft.roadAccess ? ' on' : ''}" data-f-seg="roadAccess" data-f-val="1">Yes</button>
              <button class="seg${!draft.roadAccess ? ' on' : ''}" data-f-seg="roadAccess" data-f-val="0">No</button>
            </div>
          </div>

          <label class="field" style="max-width:180px"><span>Road width (ft)</span>
            <input data-f="roadWidthFt" type="number" inputmode="numeric" value="${draft.roadWidthFt || ''}" placeholder="40" /></label>

          <label class="field"><span>Total land area (acres)</span>
            <input data-f="landAcres" type="number" step="0.01" inputmode="decimal" value="${draft.landAcres || ''}" placeholder="0.24" />
            <span class="field-hint">Used for the per-acre valuation on your listing page.</span></label>`
        : `<div class="stepper-row">
             <span class="step-label">${icon.bed('style="width:15px;height:15px"')} Bedrooms</span>
             <span class="step-ctrl">
               <button data-f-step="beds" data-dir="-1">${icon.minus()}</button>
               <b data-f-val="beds">${draft.beds}</b>
               <button data-f-step="beds" data-dir="1">${icon.plus()}</button>
             </span>
           </div>
           <div class="stepper-row">
             <span class="step-label">${icon.bath('style="width:15px;height:15px"')} Bathrooms</span>
             <span class="step-ctrl">
               <button data-f-step="baths" data-dir="-1">${icon.minus()}</button>
               <b data-f-val="baths">${draft.baths}</b>
               <button data-f-step="baths" data-dir="1">${icon.plus()}</button>
             </span>
           </div>
           <div class="stepper-row">
             <span class="step-label">${icon.car('style="width:15px;height:15px"')} Parking</span>
             <span class="step-ctrl">
               <button data-f-step="parking" data-dir="-1">${icon.minus()}</button>
               <b data-f-val="parking">${draft.parking}</b>
               <button data-f-step="parking" data-dir="1">${icon.plus()}</button>
             </span>
           </div>
           <div class="grid-2">
             <label class="field"><span>Built area (sq ft)</span>
               <input data-f="areaSqft" type="number" inputmode="numeric" value="${draft.areaSqft || ''}" placeholder="2,000" /></label>
             <label class="field"><span>Year built</span>
               <input data-f="yearBuilt" type="number" inputmode="numeric" value="${esc(draft.yearBuilt)}" placeholder="2018" /></label>
           </div>`
    }
  </div>`

/* ---------------- 6. pricing ---------------- */
const stepPricing = () => {
  const perSqft = draft.areaSqft > 0 && draft.price > 0 ? Math.round(draft.price / draft.areaSqft) : 0
  return `
  <div class="stack gap-13">
    <div>
      <h2 class="h-display" style="font-size:19px">Pricing</h2>
      <p class="tiny" style="margin-top:4px;line-height:1.5">
        Price per square foot is calculated for you — you never have to work it out by hand.
      </p>
    </div>

    <div class="grid-2">
      <label class="field"><span>Asking price <em class="req">*</em></span>
        <input data-f="price" type="number" inputmode="numeric" value="${draft.price || ''}" placeholder="520000000" />
      </label>
      <label class="field"><span>Currency</span>
        <select data-f="currency">
          <option value="MMK" ${draft.currency === 'MMK' ? 'selected' : ''}>MMK</option>
          <option value="USD" ${draft.currency === 'USD' ? 'selected' : ''}>USD</option>
          <option value="THB" ${draft.currency === 'THB' ? 'selected' : ''}>THB</option>
        </select>
      </label>
    </div>

    <div class="price-hint-row">
      <span class="tiny" data-price-hint>${draft.price ? fullKyat(draft.price) : 'Enter the full amount in kyat'}</span>
      ${draft.purpose === 'rent' ? '<span class="chip">per month</span>' : ''}
    </div>

    <div class="field">
      <span>Negotiability</span>
      <div class="segmented compact">
        <button class="seg${draft.negotiable ? ' on' : ''}" data-f-seg="negotiable" data-f-val="1">Negotiable</button>
        <button class="seg${!draft.negotiable ? ' on' : ''}" data-f-seg="negotiable" data-f-val="0">Non-negotiable</button>
      </div>
    </div>

    <div class="note-box">
      ${icon.trend('style="width:13px;height:13px"')}
      <span data-persqft>${
        perSqft
          ? `At ${fullKyat(draft.price)} over ${Number(draft.areaSqft).toLocaleString()} sq ft, that is <b>${fullKyat(perSqft)}</b> per sq ft.`
          : 'Enter the price and the area in the specifications step to see the price per sq ft calculated for you.'
      }</span>
    </div>
  </div>`
}

/* ---------------- 7. land classification ---------------- */
const stepLand = () => {
  if (!isLand()) {
    return `
    <div class="stack gap-14">
      <div>
        <h2 class="h-display" style="font-size:19px">Land classification</h2>
        <p class="tiny" style="margin-top:4px;line-height:1.5">
          This step applies to land listings only. You chose <b>${esc(CATEGORIES.find((c) => c.v === draft.category)?.l ?? 'a built property')}</b>,
          so there is nothing to classify here.
        </p>
      </div>
      <div class="note-box">
        ${icon.check('style="width:13px;height:13px"')}
        <span>Continue to photos — you can still add ownership documents in the Documents step.</span>
      </div>
    </div>`
  }
  const rights = rightsFor(draft.landClass)
  return `
  <div class="stack gap-15">
    <div>
      <h2 class="h-display" style="font-size:19px">Land classification &amp; rights</h2>
      <p class="tiny" style="margin-top:4px;line-height:1.5">
        Land type, rights and documents are recorded separately from verification.
      </p>
    </div>

    <div>
      <div class="label">Step 1 — Land classification</div>
      <div class="landtype-grid">
        ${LAND_CLASSES.map(
          (l) => `<button class="landtype${draft.landClass === l.v ? ' on' : ''}" data-f-seg="landClass" data-f-val="${esc(l.v)}">
            <b>${esc(l.v)}</b>
            <i class="mm">${esc(l.mm)}</i>
          </button>`,
        ).join('')}
      </div>
    </div>

    <div>
      <div class="label">Step 2 — Ownership / legal rights</div>
      ${
        draft.landClass
          ? `<div class="stack gap-8">
              ${rights
                .map(
                  (r) => `<button class="right-card${draft.landRights === r ? ' on' : ''}" data-f-seg="landRights" data-f-val="${esc(r)}">
                    <span class="grow" style="text-align:left">
                      <b>${esc(r)}</b>
                      <span class="right-desc">${esc(RIGHT_INFO[r] ?? '')}</span>
                    </span>
                    <span class="radio-dot"></span>
                  </button>`,
                )
                .join('')}
              <p class="rights-note">Only rights compatible with ${esc(draft.landClass)} are shown.</p>
            </div>`
          : `<div class="note-box">
              ${icon.info('style="width:13px;height:13px"')}
              <span>Pick a land classification first — the ownership and legal-rights options change with the land type.</span>
            </div>`
      }
    </div>

    <div>
      <div class="label">Step 3 — Current permitted land use</div>
      <div class="chip-wrap">
        ${PERMITTED_USE.map(
          (u) => `<button class="chip-sel${draft.permittedUse === u ? ' on' : ''}" data-f-seg="permittedUse" data-f-val="${esc(u)}">${esc(u)}</button>`,
        ).join('')}
      </div>
    </div>

    <div>
      <div class="doc-head">LAND AND TITLE DOCUMENTS</div>
      <div class="stack gap-7">
        ${LAND_DOCS.map(
          (d) => `<div class="doc-row${draft.documents.includes(d.l) ? ' on' : ''}">
            <button class="doc-check" data-f-doc="${esc(d.l)}" aria-label="Mark ${esc(d.l)} as held">
              <span class="doc-box">${draft.documents.includes(d.l) ? icon.check('style="width:11px;height:11px"') : ''}</span>
              <span class="grow" style="text-align:left">
                <b>${esc(d.l)}</b>
                <i class="mm">${esc(d.mm)}</i>
              </span>
            </button>
            <button class="doc-clip" data-doc-clip="${esc(d.l)}" aria-label="Attach ${esc(d.l)}">
              ${icon.doc('style="width:14px;height:14px"')}
            </button>
          </div>`,
        ).join('')}
      </div>
    </div>

    <div class="note-box">
      ${icon.shield('style="width:13px;height:13px"')}
      <span>Land classification, rights and documents are recorded separately from verification. Uploading a document or selecting a right never marks anything verified — only an authorized administrator can do that, after review.</span>
    </div>
  </div>`
}

/* ---------------- 8. photos ---------------- */
const stepPhotos = () => `
  <div class="stack gap-13">
    <div>
      <h2 class="h-display" style="font-size:19px">Photos &amp; media</h2>
      <p class="tiny" style="margin-top:4px;line-height:1.5">
        At least 5 photographs of the actual property are required — 10–20 is ideal. The first photo is the cover.
      </p>
    </div>

    <div class="dropzone big" data-photo-pick>
      ${icon.camera('style="width:26px;height:26px"')}
      <b>${draft.images.length ? 'Add more photos' : 'Add photos'}</b>
      <span class="tiny">JPG, PNG or WebP · up to 10 MB each · ${draft.images.length} of ${MAX_PHOTOS} added</span>
      <input type="file" accept="image/*" multiple hidden data-photo-input />
    </div>

    ${
      draft.images.length
        ? `<div class="photo-strip">
            ${draft.images
              .map(
                (src, i) => `<div class="photo-thumb">
                  <img src="${esc(src)}" alt="" />
                  ${i === 0 ? '<span class="cover-tag">Cover</span>' : ''}
                  <button class="thumb-x" data-f-rm-photo="${i}">${icon.close()}</button>
                </div>`,
              )
              .join('')}
          </div>`
        : ''
    }

    <div>
      <div class="label">Or pick from the sample set</div>
      <div class="gallery-grid">
        ${SAMPLES.map(
          (src) => `<button class="gallery-cell${draft.images.includes(src) ? ' on' : ''}" data-f-sample="${esc(src)}">
            <img src="${src}" alt="" loading="lazy" />
            ${draft.images.includes(src) ? `<span class="gal-check">${icon.check('style="width:11px;height:11px"')}</span>` : ''}
          </button>`,
        ).join('')}
      </div>
    </div>

    <label class="field">
      <span>Video walkthrough link <span class="opt">(optional)</span></span>
      <input data-f="videoUrl" value="${esc(draft.videoUrl)}" placeholder="https://…" />
      <span class="field-hint">Optional — YouTube, Vimeo or a hosted video</span>
    </label>

    <label class="field">
      <span>360° tour link <span class="opt">(optional)</span></span>
      <input data-f="tourUrl" value="${esc(draft.tourUrl)}" placeholder="https://…" />
      <span class="field-hint">Optional — Matterport, Kuula or YouTube 360</span>
    </label>

    <button class="list-row" data-floor-plan>
      <span class="grow" style="text-align:left">
        <b style="display:block;font-size:12.5px">Floor plan</b>
        <span class="tiny">Optional — a clear image of the layout</span>
      </span>
      <span class="chip">${draft.floorPlan ? 'Added' : 'Upload'}</span>
    </button>

    <div class="note-box warn">
      ${icon.info('style="width:13px;height:13px"')}
      <span>Only upload photographs you own or have permission to use, of the actual property. Misleading or copyrighted media leads to rejection.</span>
    </div>
  </div>`

/* ---------------- 9. documents ---------------- */
const stepDocs = () => `
  <div class="stack gap-14">
    <div>
      <h2 class="h-display" style="font-size:19px">Ownership &amp; verification documents</h2>
      <p class="tiny" style="margin-top:4px;line-height:1.5">
        Pick the document type you have, then upload it. Every file is stored privately — only reviewing administrators can open it.
      </p>
    </div>

    <div>
      <div class="doc-head">TITLE DOCUMENTS</div>
      <div class="chip-wrap">
        ${TITLE_DOCS.map(
          (d) => `<button class="chip-sel mm-pair${draft.documents.includes(d.l) ? ' on' : ''}" data-f-doc="${esc(d.l)}">
            ${esc(d.l)} <i class="mm">${esc(d.mm)}</i>
          </button>`,
        ).join('')}
      </div>
    </div>

    <div>
      <div class="doc-head">SUPPORTING DOCUMENTS</div>
      <div class="chip-wrap">
        ${SUPPORT_DOCS.map(
          (d) => `<button class="chip-sel mm-pair${draft.documents.includes(d.l) ? ' on' : ''}" data-f-doc="${esc(d.l)}">
            ${esc(d.l)} <i class="mm">${esc(d.mm)}</i>
          </button>`,
        ).join('')}
      </div>
    </div>

    <button class="upload-row" data-doc-upload>
      ${icon.doc('style="width:17px;height:17px"')}
      <span class="grow" style="text-align:left">
        <b>Upload ${draft.documents.length ? 'another document' : 'a document'} (stored privately)</b>
        <span class="tiny">PDF, JPG or PNG · max 10 MB</span>
      </span>
      <span class="chip">${draft.documents.length} selected</span>
    </button>

    <div class="note-box warn">
      ${icon.info('style="width:13px;height:13px"')}
      <span>Uploading a document never marks anything verified, and Form 105 / Form 106 are supporting land records — not ownership deeds. Only authorized administrators can verify documents, and they do it after review.</span>
    </div>
  </div>`

/* ---------------- 10. features ---------------- */
const stepFeatures = () => `
  <div class="stack gap-14">
    <div>
      <h2 class="h-display" style="font-size:19px">Features &amp; amenities</h2>
      <p class="tiny" style="margin-top:4px;line-height:1.5">
        ${isLand() ? 'Land amenities — tap to select as many as apply.' : 'Residential amenities — tap to select as many as apply.'}
      </p>
    </div>

    <div class="chip-wrap">
      ${FEATURES.map(
        (f) => `<button class="chip-sel${draft.features.includes(f) ? ' on' : ''}" data-f-feat="${esc(f)}">${esc(f)}</button>`,
      ).join('')}
    </div>

    <label class="field">
      <span>Add your own feature</span>
      <div class="row gap-7">
        <input class="grow" data-f-custom-feat placeholder="e.g. Teak staircase, corner plot" />
        <button class="btn btn-primary btn-sm" data-f-add-feat>${icon.plus()}</button>
      </div>
    </label>

    ${
      draft.features.length
        ? `<div class="tiny" style="font-weight:600">${draft.features.length} selected</div>`
        : `<div class="tiny">Nothing selected yet — buyers filter on these.</div>`
    }
  </div>`

/* ---------------- 11. seller ---------------- */
const stepSeller = () => `
  <div class="stack gap-13">
    <div>
      <h2 class="h-display" style="font-size:19px">Seller &amp; contact</h2>
      <p class="tiny" style="margin-top:4px;line-height:1.5">
        Buyers reach you through in-app messages first. Your number is only shown to verified enquirers.
      </p>
    </div>

    <label class="field">
      <span>Contact name <em class="req">*</em></span>
      <input data-f="contactName" value="${esc(draft.contactName)}" placeholder="Daw Su Mon" />
    </label>

    <label class="field">
      <span>Contact phone <em class="req">*</em></span>
      <input data-f="contactPhone" value="${esc(draft.contactPhone)}" inputmode="tel" placeholder="+95 9 000 000 000" />
      <span class="field-hint">Used for tour coordination and verification only.</span>
    </label>

    <label class="field">
      <span>You are listing as</span>
      <select data-f="listingAs">
        ${LISTING_AS.map((o) => `<option value="${o.v}" ${draft.listingAs === o.v ? 'selected' : ''}>${o.l}</option>`).join('')}
      </select>
    </label>

    <label class="toggle-row">
      <span class="grow">
        <span class="h3" style="display:block;font-size:12px">I hold authority to list this property</span>
        <span class="tiny">False listings are removed and the account is flagged</span>
      </span>
      <span class="switch" data-f-authority role="switch" aria-checked="false"><span class="knob"></span></span>
    </label>
  </div>`

/* ---------------- 12. review ---------------- */
const stepReview = () => {
  const c = completeness()
  const hero = draft.images[0] ?? '/static/img/house-suburban.webp'
  const cat = CATEGORIES.find((x) => x.v === draft.category)
  const ready = c.pct >= PUBLISH_MIN
  return `
  <div class="stack gap-13">
    <div>
      <h2 class="h-display" style="font-size:19px">Review &amp; publish</h2>
      <p class="tiny" style="margin-top:4px;line-height:1.5">
        ${ready
          ? 'This listing meets the publish threshold. Check the summary, then publish.'
          : `This listing is ${c.pct}% complete. Reach ${PUBLISH_MIN}% to submit — the list below shows the highest-value details still missing.`}
      </p>
    </div>

    <article class="prop-card" style="border-radius:18px">
      <div class="thumb" style="aspect-ratio:16/10">
        <img src="${esc(hero)}" alt="" />
        <span class="pill dark" style="position:absolute;top:10px;left:10px">${draft.purpose === 'rent' ? 'For rent' : 'For sale'}</span>
      </div>
      <div class="body">
        <div class="between">
          <div class="grow" style="min-width:0">
            <div class="h3 truncate">${esc(draft.title || 'Untitled parcel')}</div>
            <div class="tiny">${esc(cat?.l ?? 'Uncategorised')} · ${esc(draft.township)}</div>
          </div>
          <div class="price" style="font-size:14px">${money(draft.price || 0)}${draft.purpose === 'rent' ? '<small>/mo</small>' : ''}</div>
        </div>
      </div>
    </article>

    <div class="card" style="padding:13px">
      ${[
        ['Category', cat?.l ?? '—'],
        ['Intent', draft.purpose === 'rent' ? 'For rent' : 'For sale'],
        ['Condition', draft.condition || '—'],
        ['Township', draft.township],
        ['Visibility', VISIBILITY.find((v) => v.v === draft.visibility)?.l ?? '—'],
        isLand() ? ['Land area', `${Number(draft.landAcres || 0).toFixed(2)} ac · ${Number(draft.areaSqft || 0).toLocaleString()} ft²`]
                 : ['Layout', `${draft.beds} bed · ${draft.baths} bath · ${Number(draft.areaSqft || 0).toLocaleString()} ft²`],
        ['Price', draft.price ? fullKyat(draft.price) : '—'],
        ['Negotiable', draft.negotiable ? 'Yes' : 'No'],
        isLand() ? ['Land class', draft.landClass || '—'] : ['Features', String(draft.features.length)],
        ['Photos', String(draft.images.length)],
        ['Documents', String(draft.documents.length)],
        ['Contact', draft.contactPhone || '—'],
      ]
        .map(([k, v]) => `<div class="kv"><span>${k}</span><b>${esc(String(v))}</b></div>`)
        .join('')}
    </div>

    ${
      c.missing.length
        ? `<div class="card" style="padding:13px">
            <div class="row gap-6"><span style="color:var(--warn)">${icon.info('style="width:14px;height:14px"')}</span><b class="tiny">Still missing</b></div>
            <div class="stack gap-6" style="margin-top:8px">
              ${c.missing
                .slice(0, 6)
                .map((m) => `<div class="between"><span class="tiny">${esc(m.l)}</span><span class="tiny" style="font-weight:700">+${m.w}</span></div>`)
                .join('')}
            </div>
          </div>`
        : ''
    }

    <div class="note-box">
      ${icon.shield('style="width:13px;height:13px"')}
      <span>New listings appear as “pending” until the deed is matched. You can upload it from Verifications any time.</span>
    </div>
  </div>`
}

/* ---------------- binding ---------------- */
const repaint = () => document.dispatchEvent(new CustomEvent('refresh', { detail: { keepScroll: true } }))
const goStep = (n) => {
  step = Math.max(0, Math.min(STEPS.length - 1, n))
  repaint()
}

const readFile = (file) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    const objUrl = URL.createObjectURL(file)
    img.onload = () => {
      const max = 900
      const scale = Math.min(1, max / Math.max(img.width || max, img.height || max))
      const w = Math.round((img.width || max) * scale)
      const h = Math.round((img.height || max) * scale)
      const cv = document.createElement('canvas')
      cv.width = w
      cv.height = h
      cv.getContext('2d').drawImage(img, 0, 0, w, h)
      URL.revokeObjectURL(objUrl)
      resolve(cv.toDataURL('image/jpeg', 0.72))
    }
    img.onerror = () => {
      URL.revokeObjectURL(objUrl)
      reject(new Error('That file could not be read as an image.'))
    }
    img.src = objUrl
  })

export const bindNewListing = (root) => {
  let authority = false

  /* --- navigation --- */
  root.querySelector('[data-wiz-next]')?.addEventListener('click', async () => {
    if (step === STEPS.length - 1) return publish(root)
    if (step === 1 && !draft.category) return toast('Choose a property category first', false)
    goStep(step + 1)
  })
  root.querySelector('[data-wiz-back]')?.addEventListener('click', () => goStep(step - 1))
  root.querySelectorAll('[data-wiz-go]').forEach((b) =>
    b.addEventListener('click', () => goStep(Number(b.dataset.wizGo))),
  )
  root.querySelector('[data-listing-reset]')?.addEventListener('click', () => {
    resetDraft()
    toast('Draft cleared')
    repaint()
  })
  root.querySelector('[data-wiz-draft]')?.addEventListener('click', () => {
    try {
      localStorage.setItem('xph_listing_draft', JSON.stringify(draft))
      toast('Draft saved on this device')
    } catch {
      toast('Could not save the draft', false)
    }
  })

  /* --- text / select fields (no repaint: keep focus) --- */
  root.querySelectorAll('[data-f]').forEach((el) => {
    const key = el.dataset.f
    const handler = () => {
      draft[key] = el.type === 'number' ? Number(el.value) : el.value
      if (key === 'price') {
        const hint = root.querySelector('[data-price-hint]')
        if (hint) hint.textContent = draft.price ? fullKyat(draft.price) : 'Enter the full amount in kyat'
        const psq = root.querySelector('[data-persqft]')
        if (psq && draft.areaSqft > 0 && draft.price > 0)
          psq.innerHTML = `At ${fullKyat(draft.price)} over ${Number(draft.areaSqft).toLocaleString()} sq ft, that is <b>${fullKyat(Math.round(draft.price / draft.areaSqft))}</b> per sq ft.`
      }
      if (key === 'description') {
        const c = root.querySelector('[data-desc-count]')
        if (c) c.textContent = String(draft.description.length)
      }
    }
    el.addEventListener('input', handler)
    el.addEventListener('change', handler)
  })

  /* --- steppers --- */
  root.querySelectorAll('[data-f-step]').forEach((b) =>
    b.addEventListener('click', () => {
      const key = b.dataset.fStep
      draft[key] = Math.max(0, Number(draft[key] || 0) + Number(b.dataset.dir))
      const out = root.querySelector(`[data-f-val="${key}"]`)
      if (out) out.textContent = draft[key]
    }),
  )

  /* --- single-select (segments / choice cards) --- */
  root.querySelectorAll('[data-f-seg]').forEach((b) =>
    b.addEventListener('click', () => {
      const key = b.dataset.fSeg
      const raw = b.dataset.fVal
      draft[key] = key === 'roadAccess' || key === 'negotiable' ? Number(raw) : raw
      if (key === 'category') draft.kind = CATEGORIES.find((c) => c.v === raw)?.kind ?? 'house'
      /* changing the land type drops a right that is no longer compatible */
      if (key === 'landClass' && draft.landRights && !rightsFor(raw).includes(draft.landRights)) {
        draft.landRights = ''
      }
      repaint()
    }),
  )

  /* --- category tiles --- */
  root.querySelectorAll('[data-f-cat]').forEach((b) =>
    b.addEventListener('click', () => {
      draft.category = b.dataset.fCat
      draft.kind = CATEGORIES.find((c) => c.v === draft.category)?.kind ?? 'house'
      if (draft.kind === 'land' && !draft.landAcres) draft.landAcres = 0.24
      repaint()
    }),
  )

  /* --- multi-select chips --- */
  const toggleIn = (key, val) => {
    const list = draft[key]
    draft[key] = list.includes(val) ? list.filter((x) => x !== val) : [...list, val]
    repaint()
  }
  root.querySelectorAll('[data-f-feat]').forEach((b) =>
    b.addEventListener('click', () => toggleIn('features', b.dataset.fFeat)),
  )
  root.querySelectorAll('[data-f-doc]').forEach((b) =>
    b.addEventListener('click', () => toggleIn('documents', b.dataset.fDoc)),
  )

  /* custom feature */
  root.querySelector('[data-f-add-feat]')?.addEventListener('click', () => {
    const input = root.querySelector('[data-f-custom-feat]')
    const v = (input?.value ?? '').trim()
    if (!v) return
    if (!draft.features.includes(v)) draft.features = [...draft.features, v]
    input.value = ''
    repaint()
  })

  /* --- photos --- */
  const picker = root.querySelector('[data-photo-input]')
  root.querySelector('[data-photo-pick]')?.addEventListener('click', (e) => {
    if (e.target === picker) return
    picker?.click()
  })
  picker?.addEventListener('change', async () => {
    const files = [...(picker.files ?? [])].slice(0, MAX_PHOTOS - draft.images.length)
    if (!files.length) return
    picker.value = ''
    try {
      toast(files.length > 1 ? `Processing ${files.length} photos…` : 'Processing photo…')
      const urls = await Promise.all(files.map(readFile))
      draft.images = [...draft.images, ...urls].slice(0, MAX_PHOTOS)
      repaint()
    } catch (ex) {
      toast(ex.message, false)
    }
  })
  root.querySelectorAll('[data-f-rm-photo]').forEach((b) =>
    b.addEventListener('click', () => {
      draft.images = draft.images.filter((_, i) => i !== Number(b.dataset.fRmPhoto))
      repaint()
    }),
  )
  root.querySelectorAll('[data-f-sample]').forEach((b) =>
    b.addEventListener('click', () => {
      const src = b.dataset.fSample
      if (draft.images.includes(src)) draft.images = draft.images.filter((s) => s !== src)
      else if (draft.images.length < MAX_PHOTOS) draft.images = [...draft.images, src]
      else return toast(`Up to ${MAX_PHOTOS} photos`, false)
      repaint()
    }),
  )
  root.querySelector('[data-floor-plan]')?.addEventListener('click', () => {
    draft.floorPlan = draft.floorPlan || SAMPLES[0]
    toast('Floor plan attached (sample)')
    repaint()
  })
  root.querySelector('[data-doc-upload]')?.addEventListener('click', () => {
    if (!draft.documents.length) draft.documents = ['Grant document']
    toast('Document attached privately (demo)')
    repaint()
  })

  /* paperclip on a land/title document row — attach that document */
  root.querySelectorAll('[data-doc-clip]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.stopPropagation()
      const l = b.dataset.docClip
      if (!draft.documents.includes(l)) draft.documents = [...draft.documents, l]
      toast(`${l} attached privately (demo)`)
      repaint()
    }),
  )

  /* --- authority --- */
  const sw = root.querySelector('[data-f-authority]')
  if (sw) {
    const on = localStorage.getItem('xph_listing_authority') === '1'
    sw.classList.toggle('on', on)
    sw.setAttribute('aria-checked', String(on))
    authority = on
    sw.addEventListener('click', () => {
      authority = !authority
      sw.classList.toggle('on', authority)
      sw.setAttribute('aria-checked', String(authority))
      localStorage.setItem('xph_listing_authority', authority ? '1' : '0')
    })
  }

  /* --- publish --- */
  const publish = async (scope) => {
    const c = completeness()
    if (!state.user?.id) {
      toast('Sign in to publish a listing', false)
      go('login')
      return
    }
    if (c.pct < PUBLISH_MIN) {
      toast(`Reach ${PUBLISH_MIN}% to publish — ${PUBLISH_MIN - c.pct}% to go`, false)
      return
    }
    if (!draft.title.trim() || !(Number(draft.price) > 0)) {
      toast('A title and asking price are required', false)
      return
    }
    if (!authority) {
      toast('Confirm you hold authority over this property', false)
      return
    }
    const btn = scope.querySelector('[data-wiz-next]')
    if (btn) {
      btn.disabled = true
      btn.textContent = 'Publishing…'
    }
    try {
      const res = await api.post('/properties', {
        title: draft.title,
        titleMm: draft.titleMm,
        purpose: draft.purpose === 'rent' ? 'rent' : 'buy',
        kind: draft.kind,
        category: draft.category,
        price: Number(draft.price),
        currency: draft.currency,
        negotiable: draft.negotiable,
        township: draft.township,
        address: draft.address,
        street: draft.street,
        building: draft.building,
        visibility: draft.visibility,
        description: draft.description,
        condition: draft.condition,
        listingAs: draft.listingAs,
        beds: draft.beds,
        baths: draft.baths,
        parking: draft.parking,
        areaSqft: Number(draft.areaSqft) || 0,
        landAcres: Number(draft.landAcres) || null,
        frontWidthFt: Number(draft.frontWidthFt) || null,
        lengthFt: Number(draft.lengthFt) || null,
        landShape: draft.landShape,
        roadAccess: draft.roadAccess,
        roadWidthFt: Number(draft.roadWidthFt) || null,
        landClass: draft.landClass,
        landRights: draft.landRights,
        permittedUse: draft.permittedUse,
        yearBuilt: Number(draft.yearBuilt) || null,
        videoUrl: draft.videoUrl,
        tourUrl: draft.tourUrl,
        floorPlan: draft.floorPlan,
        images: draft.images,
        features: draft.features,
        documents: draft.documents,
        contactName: draft.contactName,
        contactPhone: draft.contactPhone,
        completeness: c.pct,
      })
      const { bootstrapData } = await import('./screens-home.js')
      await bootstrapData()
      resetDraft()
      toast('Listing published — pending deed match')
      go('detail', { slug: res.property.slug })
    } catch (ex) {
      toast(ex.message, false)
      if (btn) {
        btn.disabled = false
        btn.textContent = 'Publish listing'
      }
    }
  }
}
