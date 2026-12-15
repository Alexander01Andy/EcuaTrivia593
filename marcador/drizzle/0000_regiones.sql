CREATE TABLE regional_scores (
  region TEXT PRIMARY KEY CHECK (region IN ('Costa','Sierra','Amazonía','Insular','Exterior')),
  games INTEGER NOT NULL CHECK (games > 0),
  hits INTEGER NOT NULL CHECK (hits BETWEEN 0 AND 10 * games)
);
