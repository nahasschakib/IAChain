import { sql } from "@/lib/db";

// Exécutions réussies du mois en cours (mois calendaire, heure du Maroc), par organisation.
// Toutes les exécutions comptent, y compris celles des tâches automatiques (tri des e-mails, analyses, suivis).
// Les échecs (statut « erreur ») ne comptent pas : un incident technique ne consomme pas le plafond du client.
// Une organisation sans exécution n'apparaît pas dans le résultat : l'appelant lit 0.
export async function compterExecutionsDuMois(orgIds: string[]): Promise<Map<string, number>> {
  const compteurs = new Map<string, number>();
  if (orgIds.length === 0) return compteurs;
  const rows = await sql`
    SELECT org_id, COUNT(*)::int AS n
    FROM agent_runs
    WHERE org_id = ANY(${orgIds})
      AND status = 'ok'
      AND created_at >= (date_trunc('month', now() AT TIME ZONE 'Africa/Casablanca') AT TIME ZONE 'Africa/Casablanca')
    GROUP BY org_id
  `;
  for (const r of rows) compteurs.set(r.org_id as string, Number(r.n));
  return compteurs;
}