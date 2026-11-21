-- XpropertyHub Myanmar — schema
-- Satellite parcel marketplace: listings, social, tours, verification,
-- fractional ownership, AI assistance, tenant tools.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  name TEXT NOT NULL,
  name_mm TEXT,
  phone TEXT,
  password_hash TEXT,
  avatar TEXT,
  role TEXT NOT NULL DEFAULT 'buyer',
  township TEXT,
  level INTEGER NOT NULL DEFAULT 1,
  is_guest INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS agents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  agency TEXT NOT NULL,
  avatar TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  properties_count INTEGER NOT NULL DEFAULT 0,
  deals INTEGER NOT NULL DEFAULT 0,
  years INTEGER NOT NULL DEFAULT 0,
  rating REAL NOT NULL DEFAULT 4.8,
  township TEXT,
  bio TEXT
);

CREATE TABLE IF NOT EXISTS properties (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  title_mm TEXT,
  headline TEXT,
  description TEXT,
  purpose TEXT NOT NULL DEFAULT 'buy',
  kind TEXT NOT NULL DEFAULT 'house',
  price INTEGER NOT NULL,
  price_unit TEXT NOT NULL DEFAULT 'total',
  prev_price INTEGER,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  township TEXT,
  state TEXT,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  beds INTEGER NOT NULL DEFAULT 2,
  baths INTEGER NOT NULL DEFAULT 2,
  area_sqft INTEGER NOT NULL DEFAULT 1000,
  land_acres REAL,
  parking INTEGER NOT NULL DEFAULT 1,
  year_built INTEGER,
  rating REAL NOT NULL DEFAULT 4.8,
  reviews_count INTEGER NOT NULL DEFAULT 24,
  hero TEXT NOT NULL,
  images TEXT NOT NULL DEFAULT '[]',
  amenities TEXT NOT NULL DEFAULT '[]',
  tags TEXT NOT NULL DEFAULT '[]',
  agent_id TEXT,
  poster_name TEXT,
  poster_role TEXT,
  verify_status TEXT NOT NULL DEFAULT 'pending',
  claimed_parcel INTEGER NOT NULL DEFAULT 0,
  parcel_no TEXT,
  fractional_unit_price INTEGER,
  fractional_units_total INTEGER,
  fractional_units_sold INTEGER DEFAULT 0,
  roi_percent REAL,
  tour_video_url TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  est_value INTEGER,
  posted_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (agent_id) REFERENCES agents(id)
);

CREATE TABLE IF NOT EXISTS agent_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id TEXT NOT NULL,
  author TEXT NOT NULL,
  avatar TEXT,
  rating REAL NOT NULL DEFAULT 4.9,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS saved (
  user_id TEXT NOT NULL,
  property_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, property_id)
);

CREATE TABLE IF NOT EXISTS liked (
  user_id TEXT NOT NULL,
  property_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, property_id)
);

CREATE TABLE IF NOT EXISTS tours (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  property_id TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'in_person',
  tour_date TEXT NOT NULL,
  tour_time TEXT NOT NULL,
  contact_name TEXT,
  contact_phone TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  agent_name TEXT,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tour_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tour_id TEXT NOT NULL,
  status TEXT NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  property_id TEXT,
  issue TEXT NOT NULL,
  category TEXT NOT NULL,
  location TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium',
  confidence TEXT NOT NULL DEFAULT 'high',
  photo TEXT,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  payload TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS price_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  property_id TEXT NOT NULL,
  event_date TEXT NOT NULL,
  event TEXT NOT NULL,
  price INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS value_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  property_id TEXT NOT NULL,
  period TEXT NOT NULL,
  value INTEGER NOT NULL
);

-- ---------------- social feed ----------------
CREATE TABLE IF NOT EXISTS feed_posts (
  id TEXT PRIMARY KEY,
  author TEXT NOT NULL,
  author_mm TEXT,
  avatar TEXT,
  role TEXT,
  type TEXT NOT NULL DEFAULT 'listing',
  township TEXT,
  body TEXT NOT NULL,
  body_mm TEXT,
  image TEXT,
  price_tag TEXT,
  property_id TEXT,
  likes INTEGER NOT NULL DEFAULT 0,
  comments INTEGER NOT NULL DEFAULT 0,
  shares INTEGER NOT NULL DEFAULT 0,
  posted_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------- vertical tour reels ----------------
CREATE TABLE IF NOT EXISTS tour_reels (
  id TEXT PRIMARY KEY,
  property_id TEXT,
  township TEXT,
  title TEXT,
  caption TEXT,
  video_url TEXT,
  poster TEXT,
  agent_name TEXT,
  agent_avatar TEXT,
  likes INTEGER NOT NULL DEFAULT 0,
  beds INTEGER,
  baths INTEGER,
  area_sqft INTEGER,
  price_label TEXT,
  position INTEGER NOT NULL DEFAULT 0
);

-- ---------------- professional directory ----------------
CREATE TABLE IF NOT EXISTS professionals (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_mm TEXT,
  speciality TEXT NOT NULL,
  township TEXT,
  avatar TEXT,
  rating REAL NOT NULL DEFAULT 4.8,
  jobs INTEGER NOT NULL DEFAULT 0,
  verified INTEGER NOT NULL DEFAULT 1,
  online INTEGER NOT NULL DEFAULT 0,
  phone TEXT,
  bio TEXT
);

-- ---------------- parcel verification ----------------
CREATE TABLE IF NOT EXISTS verification_tasks (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  label_mm TEXT,
  detail TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  points INTEGER NOT NULL DEFAULT 40,
  position INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS parcel_records (
  id TEXT PRIMARY KEY,
  parcel_no TEXT NOT NULL,
  title TEXT NOT NULL,
  township TEXT NOT NULL,
  acres REAL,
  holder TEXT,
  holder_role TEXT,
  status TEXT NOT NULL DEFAULT 'verified',
  transfers INTEGER NOT NULL DEFAULT 0,
  mapa_ref TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS parcel_transfers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  parcel_id TEXT NOT NULL,
  event_date TEXT NOT NULL,
  from_holder TEXT,
  to_holder TEXT,
  note TEXT,
  amount INTEGER
);

-- ---------------- fractional ownership ----------------
CREATE TABLE IF NOT EXISTS fractional_positions (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  property_id TEXT NOT NULL,
  units INTEGER NOT NULL DEFAULT 1,
  unit_price INTEGER NOT NULL,
  yield_percent REAL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------- queries: notifications + chats ----------------
CREATE TABLE IF NOT EXISTS threads (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  kind TEXT NOT NULL DEFAULT 'chat',
  name TEXT NOT NULL,
  name_mm TEXT,
  avatar TEXT,
  preview TEXT,
  unread INTEGER NOT NULL DEFAULT 0,
  property_id TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  thread_id TEXT NOT NULL,
  mine INTEGER NOT NULL DEFAULT 0,
  body TEXT NOT NULL,
  offer INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_props_purpose ON properties(purpose);
CREATE INDEX IF NOT EXISTS idx_props_township ON properties(township);
CREATE INDEX IF NOT EXISTS idx_tours_user ON tours(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_user ON saved(user_id);
CREATE INDEX IF NOT EXISTS idx_liked_user ON liked(user_id);
CREATE INDEX IF NOT EXISTS idx_msgs_user ON messages(user_id);
CREATE INDEX IF NOT EXISTS idx_threads_user ON threads(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_thread ON chat_messages(thread_id);
