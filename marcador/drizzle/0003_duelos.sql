CREATE TABLE IF NOT EXISTS duel_replies (
  link TEXT NOT NULL,
  receipt TEXT NOT NULL,
  points INTEGER NOT NULL,
  correct INTEGER NOT NULL,
  finished INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  PRIMARY KEY (link,receipt)
);
CREATE INDEX IF NOT EXISTS duel_expires ON duel_replies(expires);
