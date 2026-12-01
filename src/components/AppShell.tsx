import type { ReactNode } from "react";
import { connection } from "next/server";
import { sql } from "@/lib/db";
import { resolveTenant } from "@/lib/tenant";
import AppShellClient from "./AppShellClient";

// Couche serveur : calcule le badge « Approbations » et le nom de l'organisation active,
// puis délègue l'affichage au composant client (AppShellClient).
export default async function AppShell(props: {
  children: ReactNode;
  searchPlaceholder?: string;
  topbarAction?: ReactNode;
  topbar?: ReactNode;
}) {
  await connection();

  let approvalsCount = 0;
  let orgName: string | null = null;
  let clientsEnAttente = 0;
  let permissionsCount: number | null = null; // null = lien masqué (réservé à l'Admin SOCYTAY)
  let facturesVisibles = false; // lien « Factures » réservé aux administrateurs de l'organisation

  try {
    const t = await resolveTenant();
    if (t.ok) {
      orgName = t.ctx.tenantName;
      facturesVisibles = t.ctx.isOrgAdmin;
      const rows = await sql`
        SELECT COUNT(*)::int AS n FROM approvals
        WHERE org_id = ${t.ctx.orgId} AND status = 'en_attente'
      `;
           approvalsCount = Number(rows[0]?.n ?? 0);
      if (t.ctx.isPlatformAdmin) {
        try {
          const clients = await sql`
            SELECT COUNT(*)::int AS n FROM tenants WHERE is_platform = false AND status = 'en_attente'
          `;
          clientsEnAttente = Number(clients[0]?.n ?? 0);
        } catch (e) {
          console.error("AppShell clients en attente", e);
          clientsEnAttente = 0;
        }
        try {
          const demandes = await sql`
            SELECT COUNT(*)::int AS n FROM org_permission_requests WHERE status = 'en_attente'
          `;
          permissionsCount = Number(demandes[0]?.n ?? 0);
        } catch (e) {
          console.error("AppShell demandes de permission", e);
          permissionsCount = 0;
        }
      }
    }
  } catch (e) {
    console.error("AppShell approbations", e);
    approvalsCount = 0;
  }

    return (
    <AppShellClient
      {...props}
      approvalsCount={approvalsCount}
      orgName={orgName}
      permissionsCount={permissionsCount}
      clientsEnAttente={clientsEnAttente}
      facturesVisibles={facturesVisibles}
    />
  );
}