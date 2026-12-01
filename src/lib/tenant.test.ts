import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Clerk, la redirection Next et la base sont simulés : on teste la seule règle d'accès.
const { auth, sql, redirect } = vi.hoisted(() => ({
  auth: vi.fn(),
  sql: vi.fn(),
  redirect: vi.fn((url: string): never => {
    throw new Error(`REDIRECT ${url}`);
  }),
}));
vi.mock("@clerk/nextjs/server", () => ({ auth }));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("@/lib/db", () => ({ sql }));

import { resolveTenant, getTenantContext } from "./tenant";

const MAINTENANT = new Date("2026-12-01T12:00:00Z");
const HIER = "2026-11-30T12:00:00Z";
const DEMAIN = "2026-12-02T12:00:00Z";

const session = (p: Record<string, unknown> = {}) =>
  auth.mockResolvedValue({ userId: "user_1", orgId: "org_a", orgRole: "org:member", ...p });

const tenant = (p: Record<string, unknown> = {}) =>
  sql.mockResolvedValue([
    { name: "Client SA", status: "actif", is_platform: false, essai_fin: null, paye_jusqu_au: DEMAIN, ...p },
  ]);

const refus = async () => {
  const r = await resolveTenant();
  return r.ok ? null : r.reason;
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(MAINTENANT);
  auth.mockReset();
  sql.mockReset();
  redirect.mockClear();
  session();
  tenant();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("resolveTenant : isolation par organisation", () => {
  it("refuse sans utilisateur connecté, sans lire la base", async () => {
    session({ userId: null });
    expect(await refus()).toBe("connexion");
    expect(sql).not.toHaveBeenCalled();
  });

  it("refuse sans organisation active, sans lire la base", async () => {
    session({ orgId: null });
    expect(await refus()).toBe("organisation");
    expect(sql).not.toHaveBeenCalled();
  });

  it("lit uniquement l'organisation de la session", async () => {
    session({ orgId: "org_b" });
    const r = await resolveTenant();
    expect(r.ok && r.ctx.orgId).toBe("org_b");
    expect(sql).toHaveBeenCalledTimes(1);
    const [texte, ...valeurs] = sql.mock.calls[0];
    expect((texte as string[]).join("?")).toContain("FROM tenants WHERE org_id = ?");
    expect(valeurs).toEqual(["org_b"]);
  });

  it("met en attente une organisation inconnue de la base", async () => {
    sql.mockResolvedValue([]);
    expect(await refus()).toBe("attente");
  });
});

describe("resolveTenant : statut, essai et paiement", () => {
  it("refuse un client suspendu, même payé", async () => {
    tenant({ status: "suspendu" });
    expect(await refus()).toBe("suspendu");
  });

  it("met en attente tout autre statut non actif", async () => {
    tenant({ status: "en_attente" });
    expect(await refus()).toBe("attente");
  });

  it("refuse un client actif sans aucune date", async () => {
    tenant({ essai_fin: null, paye_jusqu_au: null });
    expect(await refus()).toBe("echeance");
  });

  it("refuse quand l'essai et le paiement sont dépassés", async () => {
    tenant({ essai_fin: HIER, paye_jusqu_au: HIER });
    expect(await refus()).toBe("echeance");
  });

  it("accepte un essai en cours", async () => {
    tenant({ essai_fin: DEMAIN, paye_jusqu_au: null });
    expect(await refus()).toBeNull();
  });

  it("retient la date la plus lointaine entre essai et paiement", async () => {
    tenant({ essai_fin: HIER, paye_jusqu_au: DEMAIN });
    expect(await refus()).toBeNull();
    tenant({ essai_fin: DEMAIN, paye_jusqu_au: HIER });
    expect(await refus()).toBeNull();
  });

  it("exempte la plateforme des échéances", async () => {
    tenant({ is_platform: true, essai_fin: null, paye_jusqu_au: null });
    expect(await refus()).toBeNull();
  });

  it("n'exempte pas la plateforme d'une suspension", async () => {
    tenant({ is_platform: true, status: "suspendu" });
    expect(await refus()).toBe("suspendu");
  });
});

describe("resolveTenant : droits d'administration", () => {
  const droits = async (is_platform: boolean, orgRole: string) => {
    session({ orgRole });
    tenant({ is_platform });
    const r = await resolveTenant();
    return r.ok ? [r.ctx.isOrgAdmin, r.ctx.isPlatformAdmin] : null;
  };

  it("l'administrateur d'un client n'est jamais administrateur de la plateforme", async () => {
    expect(await droits(false, "org:admin")).toEqual([true, false]);
  });

  it("un membre de la plateforme n'est pas administrateur", async () => {
    expect(await droits(true, "org:member")).toEqual([false, false]);
  });

  it("l'administrateur de la plateforme a les deux droits", async () => {
    expect(await droits(true, "org:admin")).toEqual([true, true]);
  });
});

describe("getTenantContext : redirection des pages", () => {
  it("renvoie vers la connexion", async () => {
    session({ userId: null });
    await expect(getTenantContext()).rejects.toThrow("REDIRECT /sign-in");
  });

  it("renvoie vers /en-attente avec la raison", async () => {
    tenant({ status: "suspendu" });
    await expect(getTenantContext()).rejects.toThrow("REDIRECT /en-attente?raison=suspendu");
  });

  it("renvoie le contexte quand l'accès est autorisé", async () => {
    await expect(getTenantContext()).resolves.toMatchObject({ orgId: "org_a", tenantName: "Client SA" });
    expect(redirect).not.toHaveBeenCalled();
  });
});