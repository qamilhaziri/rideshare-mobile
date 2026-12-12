-- Ekzekuto në Neon pasi të jenë krijuar tabelat `profilet` dhe `udhetimet`.
-- Tabela ruan maksimumi një rresht për përdorues dhe udhëtim.
CREATE TABLE IF NOT EXISTS udhetimet_favorite (
  github_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  udhetim_id TEXT NOT NULL REFERENCES udhetimet(id) ON DELETE CASCADE,
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (github_id, udhetim_id)
);
