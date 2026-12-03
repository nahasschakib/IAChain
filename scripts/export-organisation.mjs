// Export des données d'une organisation (contenus du client) en fichiers CSV, un par table.
// Lecture seule (SELECT uniquement). À lancer en local, voir claude/procedure-fin-de-contrat.md.
//
// Usage (PowerShell, depuis D:\Projets\IAChain) :
//   $env:DATABASE_URL = "<chaîne de connexion de la branche production>"
//   node scripts/export-organisation.mjs org_xxxxxxxx "Nom exact"
//   Remove-Item Env:DATABASE_URL
import { neon } from "@neondatabase/serverless";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [orgId, nomAttendu] = process.argv.slice(2);
if (!orgId || !nomAttendu) {
  console.error('Usage : node scripts/export-organisation.mjs <org_id> "<nom exact>"');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL absente de l'environnement (voir l'en-tête du script).");
  process.exit(1);
}

// Famille A de la procédure de fin de contrat. email_connexions (identifiants chiffrés) est exclue volontairement.
const TABLES = [
  "analyses_causes", "catalogue_prestations", "crm_accounts", "deliverables", "devis_validations",
  "emails_entrants", "envois_email", "etapes_validees", "facture_parametres", "facture_refus",
  "facture_sequences", "facture_transmissions", "factures", "integration_mappings", "org_brandkit",
  "org_experts", "politique_tarifaire", "qm_actions", "qm_cases", "qm_cycle_steps",
  "qm_knowledge_items", "qm_kpi_details", "qm_kpis", "qm_lesson_reuse", "qm_lessons",
  "qm_rca_candidates", "qm_rca_ishikawa", "qm_rca_pareto", "qm_rca_symptoms", "qm_rca_whys",
  "qm_signals", "relances_devis", "reponse_revisions", "roi_profils", "roi_taches",
  "sequences_nurturing", "suivi_brouillons", "suivi_revisions",
];

const sql = neon(process.env.DATABASE_URL);
const hote = new URL(process.env.DATABASE_URL).hostname;

function cellule(v) {
  if (v === null || v === undefined) return "";
  let s;
  if (v instanceof Date) s = v.toISOString();
  else if (typeof v === "object") s = JSON.stringify(v);
  else s = String(v);
  return /[";\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function versCsv(lignes) {
  const colonnes = Object.keys(lignes[0]);
  const sortie = [colonnes.join(";")];
  for (const l of lignes) sortie.push(colonnes.map((c) => cellule(l[c])).join(";"));
  return "\uFEFF" + sortie.join("\r\n") + "\r\n"; // BOM : Excel lit correctement l'UTF-8
}

const tenant = await sql.query("SELECT name FROM tenants WHERE org_id = $1", [orgId]);
if (!tenant[0] || tenant[0].name !== nomAttendu) {
  console.error("Abandon : organisation introuvable ou nom différent (" + (tenant[0]?.name ?? "aucune") + ").");
  process.exit(1);
}
console.log("Base : " + hote);
console.log("Organisation : " + nomAttendu + " (" + orgId + ")");

const date = new Date().toISOString().slice(0, 10);
const slug = nomAttendu.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const dossier = join("exports", slug + "-" + date);
mkdirSync(dossier, { recursive: true });

const bilan = [];
for (const table of TABLES) {
  try {
    const lignes = await sql.query('SELECT * FROM public."' + table + '" WHERE org_id = $1', [orgId]);
    if (lignes.length > 0) writeFileSync(join(dossier, table + ".csv"), versCsv(lignes), "utf8");
    bilan.push({ table, lignes: lignes.length, erreur: null });
  } catch (e) {
    bilan.push({ table, lignes: 0, erreur: e instanceof Error ? e.message : String(e) });
  }
}

const total = bilan.reduce((n, b) => n + b.lignes, 0);
const erreurs = bilan.filter((b) => b.erreur);
const lisezMoi = [
  "Export des données de l'organisation « " + nomAttendu + " »",
  "Date de l'export : " + date,
  "Format : un fichier CSV par table (séparateur point-virgule, UTF-8), ouvrable dans Excel.",
  "Seules les tables contenant des données sont fournies.",
  "",
  "Nombre de lignes par table :",
  ...bilan.map((b) => "- " + b.table + " : " + (b.erreur ? "ERREUR " + b.erreur : b.lignes)),
  "",
  "Total : " + total + " ligne(s).",
].join("\r\n");
writeFileSync(join(dossier, "LISEZ-MOI.txt"), lisezMoi, "utf8");

for (const b of bilan) console.log((b.erreur ? "ERREUR " : "") + b.table.padEnd(26) + (b.erreur ?? b.lignes));
console.log("\nTotal : " + total + " ligne(s) dans " + bilan.filter((b) => b.lignes > 0).length + " table(s).");
console.log("Dossier : " + dossier);
if (erreurs.length > 0) {
  console.error("\n" + erreurs.length + " table(s) en erreur : export INCOMPLET, ne pas remettre au client.");
  process.exit(2);
}
