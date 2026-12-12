-- Birlikte Zikir: gruplar (g), katkılar (c), basit sınır sayacı (rl)
CREATE TABLE IF NOT EXISTS g(
  code TEXT PRIMARY KEY, z TEXT NOT NULL, target INTEGER NOT NULL, title TEXT NOT NULL DEFAULT '',
  total INTEGER NOT NULL DEFAULT 0, people INTEGER NOT NULL DEFAULT 0,
  created TEXT NOT NULL, ends TEXT, closed INTEGER NOT NULL DEFAULT 0, keyh TEXT NOT NULL, lang TEXT);
-- did: cihaz kimliğinin SHA-256 özeti (ham kimlik saklanmaz)
CREATE TABLE IF NOT EXISTS c(code TEXT NOT NULL, did TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(code,did));
CREATE TABLE IF NOT EXISTS rl(k TEXT PRIMARY KEY, day TEXT NOT NULL, n INTEGER NOT NULL);
