-- ==========================================================
-- 0004 — Futuristic & Legally Valid Specs dossier + Q&A
-- Additive only: no existing column or table is modified.
-- ==========================================================

-- Futuristic smart & sustainable specs shown in the detail dossier
ALTER TABLE properties ADD COLUMN smart_grid TEXT;
ALTER TABLE properties ADD COLUMN telemetry TEXT;
ALTER TABLE properties ADD COLUMN structure_profile TEXT;
ALTER TABLE properties ADD COLUMN ledger_hash TEXT;

-- Legal classification block (label text shown in the dossier)
ALTER TABLE properties ADD COLUMN legal_classification TEXT;
ALTER TABLE properties ADD COLUMN legal_rights_scope TEXT;

-- Buyer questions on a listing (Q&A widget)
CREATE TABLE IF NOT EXISTS property_questions (
  id TEXT PRIMARY KEY,
  property_id TEXT NOT NULL,
  user_id TEXT,
  author TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_questions_property ON property_questions(property_id, created_at);

-- Digital land registry: registry desk actions logged against a parcel
CREATE TABLE IF NOT EXISTS registry_events (
  id TEXT PRIMARY KEY,
  parcel_no TEXT NOT NULL,
  kind TEXT NOT NULL,
  actor TEXT,
  detail TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_registry_parcel ON registry_events(parcel_no, created_at);

-- ----------------------------------------------------------
-- Seed the dossier fields for the existing Mandalay parcels.
-- Deterministic text, derived from each parcel's own land type.
-- ----------------------------------------------------------
UPDATE properties SET
  legal_classification = 'Urban Residential Plot — Mapa MGY-2214 Linked',
  legal_rights_scope   = 'Recorded owner chain (3 transfers logged) · subject to official cadastre check',
  smart_grid           = 'Flood-elevation buffer & smart utility box ready',
  telemetry            = 'Water level & perimeter beacon ready',
  structure_profile    = '0.24 acres (10,454 sqft) · corner and road frontage',
  ledger_hash          = 'XP-HSH-2214-0088'
WHERE slug = 'chanayethazan-riverside-land';

UPDATE properties SET
  legal_classification = 'Grant Land (ဂရန်မြေ) — municipal registry cross-check on file',
  legal_rights_scope   = 'Freehold / grant transfer, subject to stamp duty and ward verification',
  smart_grid           = 'Pre-wired smart breaker panel & solar inverter conduit',
  telemetry            = 'Digital sub-metering ready (power & rooftop tank level)',
  structure_profile    = 'Reinforced RC frame · cross-ventilated dual aspect',
  ledger_hash          = 'XP-HSH-0412-MGY26'
WHERE slug = 'mahaaungmyay-family-house';

UPDATE properties SET
  legal_classification = 'Grant Land — ward-level occupation certificate pending',
  legal_rights_scope   = 'Owner-claimed grant interest · boundary pegging not yet surveyed',
  smart_grid           = 'Smart meter socket installed & solar-ready roof conduit',
  telemetry            = 'Rooftop tank level sensor ready',
  structure_profile    = 'Two-storey load-bearing frame · 24 ft frontage',
  ledger_hash          = 'XP-HSH-1213-PYG26'
WHERE slug = 'pyigyidagun-townhouse';

UPDATE properties SET
  legal_classification = 'Commercial Mixed Use — municipal commercial licence',
  legal_rights_scope   = 'Registered commercial leasehold · trading permit in holder name',
  smart_grid           = 'Three-phase supply with automatic generator transfer',
  telemetry            = 'Retail footfall counter & cold-storage temp telemetry ready',
  structure_profile    = 'Four-storey RC frame · rear loading lane access',
  ledger_hash          = 'XP-HSH-1190-AMZ26'
WHERE slug = 'aungmyaythazan-shophouse';

UPDATE properties SET
  legal_classification = 'Urban Residential Apartment — lease / occupancy authorization reviewed',
  legal_rights_scope   = 'Authorized agent mandate verified for residential tenancy',
  smart_grid           = 'Smart keyless access & dual-bus generator transfer',
  telemetry            = 'Automated monthly utility and air-quality sensor ready',
  structure_profile    = 'Acoustic glazing · seismic-rated slab',
  ledger_hash          = 'XP-HSH-0304-CMT26'
WHERE slug = 'chanmyathazi-apartment';

UPDATE properties SET
  legal_classification = 'Grant Land — compound with garden, grant deed on file',
  legal_rights_scope   = 'Owner-claimed freehold compound · lease permitted with ward notice',
  smart_grid           = 'Solar-ready inverter conduit & sub-meter socket',
  telemetry            = 'Garden irrigation timer & gate sensor ready',
  structure_profile    = 'Single-storey family home on 0.05 acre compound',
  ledger_hash          = 'XP-HSH-0508-AMR26'
WHERE slug = 'amarapura-townhouse';

UPDATE properties SET
  legal_classification = 'Heritage Colonial Villa — grant deed MDY-1926-0001 verified',
  legal_rights_scope   = 'Freehold heritage registration · alteration subject to heritage board',
  smart_grid           = 'Hybrid solar microgrid prep & heritage-safe wiring conduit',
  telemetry            = 'Structural moisture & climate sensor ready',
  structure_profile    = 'Teak-joinery colonial build, 1926 · walled 0.60 acre garden',
  ledger_hash          = 'XP-HSH-1926-MDY26'
WHERE slug = 'pyin-oo-lwin-colonial-villa';

UPDATE properties SET
  legal_classification = 'Condominium Ownership — unit 3B, Palace View Tower',
  legal_rights_scope   = 'Registered condominium deed · common-area share in building register',
  smart_grid           = 'Building-wide smart meter & dual-bus backup transfer',
  telemetry            = 'Indoor air-quality & lift-status telemetry ready',
  structure_profile    = 'RC tower unit, 2,100 sqft · moat-facing elevation',
  ledger_hash          = 'XP-HSH-0974-PVW26'
WHERE slug = 'mandalay-palace-view-condo';

UPDATE properties SET
  legal_classification = 'Serviced Tech Corridor Land — fractional SPV allocation',
  legal_rights_scope   = 'Co-investment unit allocation · documentation subject to SPV terms',
  smart_grid           = 'Fiber-ready conduit & hybrid solar microgrid prep',
  telemetry            = 'Smart energy & environmental node ready',
  structure_profile    = '0.20 acres (8,712 sqft) · direct road frontage',
  ledger_hash          = 'XP-HSH-0045-POL26'
WHERE slug = 'yadanabon-cyber-city-land';

UPDATE properties SET
  legal_classification = 'Urban Residential Plot — Mapa MGY-1948 Linked',
  legal_rights_scope   = 'Recorded owner chain · restoration permit 2021 on file',
  smart_grid           = 'Smart utility box & pool recirculation timer ready',
  telemetry            = 'Pool chemistry & perimeter beacon ready',
  structure_profile    = 'Restored heritage villa · courtyard and private pool',
  ledger_hash          = 'XP-HSH-0021-MGY26'
WHERE slug = 'chanayethazan-heritage-villa';

UPDATE properties SET
  legal_classification = 'Farmland / Agricultural Land (လယ်ယာမြေ) — zoning conversion subject to approval',
  legal_rights_scope   = 'Farmland use rights check required; never assume unrestricted rezoning',
  smart_grid           = 'Solar micro-pump ready · perimeter sensor pole mount',
  telemetry            = 'Soil moisture & canal flow telemetry compatible',
  structure_profile    = '1.00 acre level terrain · 3-side perimeter fencing',
  ledger_hash          = 'XP-HSH-1102-PTG26'
WHERE slug = 'tingangyun-farmland';

UPDATE properties SET
  legal_classification = 'Commercial Mixed Use — shophouse leasehold',
  legal_rights_scope   = 'Registered commercial lease · trading permit in holder name',
  smart_grid           = 'Three-phase supply with sub-meter per floor',
  telemetry            = 'Ground-floor footfall counter ready',
  structure_profile    = 'Three-storey shophouse · 2,600 sqft built',
  ledger_hash          = 'XP-HSH-0937-MDY26'
WHERE slug = 'mahaaungmyay-shophouse-rent';

UPDATE properties SET
  legal_classification = 'Grant Land — hillside villa plot SGG-2018-0112 verified',
  legal_rights_scope   = 'Freehold grant interest · slope stability report on file',
  smart_grid           = 'Solar array conduit & battery room prep',
  telemetry            = 'Hillside movement & rainfall sensor ready',
  structure_profile    = 'Hillside villa on 0.22 acre · terraced rear',
  ledger_hash          = 'XP-HSH-0112-SGG26'
WHERE slug = 'sagaing-hillside-villa';

UPDATE properties SET
  legal_classification = 'Industrial Zoning — Myitnge zone plot MDY-2009-0771',
  legal_rights_scope   = 'Industrial leasehold with container access rights · zone compliance verified',
  smart_grid           = 'Three-phase industrial supply & transformer bay ready',
  telemetry            = 'Dust, noise & yard occupancy telemetry ready',
  structure_profile    = '0.50 acres (21,780 sqft) · boundary wall & hardstanding',
  ledger_hash          = 'XP-HSH-0771-MYT26'
WHERE slug = 'myitnge-industrial-plot';

UPDATE properties SET
  legal_classification = 'Condominium Ownership — rooftop penthouse unit',
  legal_rights_scope   = 'Registered condominium deed · roof-deck exclusive-use clause',
  smart_grid           = 'Building smart meter & private roof-deck solar prep',
  telemetry            = 'Roof-deck weather station & lift telemetry ready',
  structure_profile    = 'Top-floor RC unit, 2,950 sqft · exclusive roof deck',
  ledger_hash          = 'XP-HSH-1011-CMT26'
WHERE slug = 'chanmyathazi-penthouse';

UPDATE properties SET
  legal_classification = 'Grant Land — family compound MGY-1999-0333',
  legal_rights_scope   = 'Owner-claimed freehold compound · garden and pool permitted',
  smart_grid           = 'Solar-ready conduit & smart pool pump controller',
  telemetry            = 'Pool chemistry & gate sensor ready',
  structure_profile    = 'Single-storey family home on 0.15 acre · pool and garden',
  ledger_hash          = 'XP-HSH-0333-MGY26'
WHERE slug = 'paleik-garden-house';

-- ----------------------------------------------------------
-- Digital land registry — deterministic opening entries
-- ----------------------------------------------------------
INSERT OR IGNORE INTO registry_events (id, parcel_no, kind, actor, detail, created_at) VALUES
('re1','MGY-2214-0088','Title search','Registry desk','Mapa MGY-2214 pulled and cross-checked against the ward register.','2026-09-14 09:20:00'),
('re2','MGY-2214-0088','Transfer verified','Registry desk','Transfer 3 of 3 matched a stamped sale receipt dated 2016-03-08.','2026-09-14 09:41:00'),
('re3','MGY-1987-0412','Encumbrance check','Registry desk','No mortgage or caveat found in the township register.','2026-08-22 11:05:00'),
('re4','SGG-2018-0112','Boundary survey','Licensed surveyor','Slope-stability survey filed; pegs set on three corners.','2026-07-30 14:15:00'),
('re5','MDY-1926-0001','Heritage registration','Registry desk','Heritage listing confirmed; alteration needs board consent.','2026-06-11 10:30:00');
