-- EstateIQ schema
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  name TEXT NOT NULL,
  phone TEXT,
  password_hash TEXT,
  avatar TEXT,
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
  bio TEXT
);

CREATE TABLE IF NOT EXISTS properties (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  headline TEXT,
  description TEXT,
  purpose TEXT NOT NULL DEFAULT 'buy',
  kind TEXT NOT NULL DEFAULT 'house',
  price INTEGER NOT NULL,
  price_unit TEXT NOT NULL DEFAULT 'total',
  prev_price INTEGER,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  beds INTEGER NOT NULL DEFAULT 2,
  baths INTEGER NOT NULL DEFAULT 2,
  area_sqft INTEGER NOT NULL DEFAULT 1000,
  parking INTEGER NOT NULL DEFAULT 1,
  year_built INTEGER,
  rating REAL NOT NULL DEFAULT 4.8,
  reviews_count INTEGER NOT NULL DEFAULT 24,
  hero TEXT NOT NULL,
  images TEXT NOT NULL DEFAULT '[]',
  amenities TEXT NOT NULL DEFAULT '[]',
  tags TEXT NOT NULL DEFAULT '[]',
  agent_id TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  est_value INTEGER,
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

CREATE INDEX IF NOT EXISTS idx_props_purpose ON properties(purpose);
CREATE INDEX IF NOT EXISTS idx_props_city ON properties(city);
CREATE INDEX IF NOT EXISTS idx_tours_user ON tours(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_user ON saved(user_id);
CREATE INDEX IF NOT EXISTS idx_msgs_user ON messages(user_id);
