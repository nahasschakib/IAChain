-- 081 : trace des purges de contenus à la fin d'un contrat (P7-71)
-- Une ligne par purge réelle : qui, quand, combien de lignes supprimées et caviardées.
-- Conservée 5 ans avec les données de compte (pas de clé étrangère, volontairement).

CREATE TABLE IF NOT EXISTS purge_contenus_journal (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id            text NOT NULL,
  nom               text NOT NULL,
  date_fin          date NOT NULL,
  purge_le          timestamptz NOT NULL DEFAULT now(),
  operateur         text NOT NULL,
  lignes_supprimees integer NOT NULL,
  lignes_caviardees integer NOT NULL
);

CREATE INDEX IF NOT EXISTS purge_contenus_journal_org_idx
  ON purge_contenus_journal (org_id);