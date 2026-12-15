ALTER TABLE regional_scores ADD COLUMN bonus INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
CREATE TABLE weekly_scores (
  week TEXT NOT NULL,
  region TEXT NOT NULL,
  games INTEGER NOT NULL,
  hits INTEGER NOT NULL,
  points INTEGER NOT NULL,
  PRIMARY KEY (week, region)
);
--> statement-breakpoint
CREATE TABLE score_receipts (
  id TEXT PRIMARY KEY,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX score_expiry ON score_receipts(expires);
