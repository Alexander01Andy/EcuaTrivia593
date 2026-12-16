CREATE TABLE league_scores (
  period TEXT NOT NULL,
  kind TEXT NOT NULL,
  member TEXT NOT NULL,
  games INTEGER NOT NULL,
  points INTEGER NOT NULL,
  PRIMARY KEY (period, kind, member)
);
--> statement-breakpoint
CREATE INDEX league_podium ON league_scores(period,kind,points DESC);
