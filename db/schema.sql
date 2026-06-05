CREATE TABLE IF NOT EXISTS wellness_logs (
  id         SERIAL PRIMARY KEY,
  logged_at  DATE NOT NULL DEFAULT CURRENT_DATE,
  health     SMALLINT NOT NULL CHECK (health BETWEEN 0 AND 10),
  emotion    SMALLINT NOT NULL CHECK (emotion BETWEEN 0 AND 10),
  memo       TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_wellness_logs_logged_at ON wellness_logs (logged_at DESC);
