-- D1 SQLite schema for IntentScout (Milestone 1)

CREATE TABLE IF NOT EXISTS monitors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_type TEXT NOT NULL CHECK (source_type IN ('reddit', 'hn')),
  target TEXT NOT NULL,
  keywords TEXT,
  active INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  external_id TEXT UNIQUE NOT NULL,
  source TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  snippet TEXT,
  intent_score INTEGER NOT NULL,
  reason TEXT,
  suggested_reply TEXT,
  notified INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_leads_external_id ON leads(external_id);
CREATE INDEX IF NOT EXISTS idx_leads_notified_score ON leads(notified, intent_score);

-- Seed sample monitors
INSERT INTO monitors (source_type, target, keywords, active)
VALUES
  ('reddit', 'SaaS', 'looking for,alternative,recommend,switch,pricing', 1),
  ('reddit', 'SEO', 'tool,software,agency,alternative,looking for', 1);
