import { describe, it, expect, vi, beforeEach } from "vitest";

// La base, la session et le rafraîchissement Next sont simulés : on teste les règles de seuil.
const { sql, resolveTenant, revalidatePath } = vi.hoisted(() => {
  delete process.env.AUTONOMIE_SEUIL; // le seuil par défaut ne doit pas dépendre du poste
  return { sql: vi.fn(), resolveTenant: vi.fn(), revalidatePath: vi.fn() };
});
vi.mock("@/lib/db", () => ({ sql }));
vi.mock("@/lib/tenant", () => ({ resolveTenant }));
vi.mock("next/cache", () => ({ revalidatePath }));

import { SEUIL_PROMOTION, getSeuilPromotion } from "./autonomie";
import { accorderPromotion, definirSeuil, signalerCorrection } from "./autonomie-actions";

// État simulé de la base.
let serie = 30;
let seuilRegle: number | null = null;
let ecritures: string[] = [];

const session = (isPlatformAdmin = true) =>
  resolveTenant.mockResolvedValue({ ok: true, ctx: { userId: "user_1", orgId: "org_a", isPlatformAdmin } });

beforeEach(() => {
  serie = 30;
  seuilRegle = null;
  ecritures = [];
  session();
  sql.mockReset();
  sql.mockImplementation(async (parties: TemplateStringsArray) => {
    const q = parties.join("?").replace(/\s+/g, " ").trim();
    if (q.startsWith("INSERT") || q.startsWith("UPDATE")) {
      ecritures.push(q);
      return [{ id: 1 }];
    }
    if (q.includes("FROM agent_permissions")) return [{ "?column?": 1 }];
    if (q.includes("FROM org_autonomie_seuil")) return seuilRegle === null ? [] : [{ seuil: seuilRegle }];
    if (q.includes("FROM reponse_revisions") || q.includes("FROM suivi_revisions"))
      return [{ categorie: "question", serie, total: serie, corriges: 0, promue: false }];
    if (q.includes("FROM reponse_auto_journal"))
      return [{ id: 7, org_id: "org_a", agent_id: 9, action_key: "reponse_email", categorie: "question", canal: "email", correction_signalee_le: null }];
    throw new Error(`Requête non prévue : ${q}`);
  });
});

describe("seuil de promotion", () => {
  it("vaut 30 par défaut", async () => {
    expect(SEUIL_PROMOTION).toBe(30);
    expect(await getSeuilPromotion("org_a", 9, "reponse_email")).toBe(30);
  });

  it("reprend le seuil réglé pour l'organisation", async () => {
    seuilRegle = 10;
    expect(await getSeuilPromotion("org_a", 9, "reponse_email")).toBe(10);
  });

  it("ignore une valeur invalide en base", async () => {
    for (const v of [0, -5, 2.5]) {
      seuilRegle = v;
      expect(await getSeuilPromotion("org_a", 9, "reponse_email")).toBe(30);
    }
  });
});

describe("accorderPromotion", () => {
  for (const action of ["reponse_email", "envoi_suivi"]) {
    it(`${action} : refuse sous le seuil, sans rien écrire`, async () => {
      serie = 29;
      const r = await accorderPromotion(9, action, "question");
      expect(r.ok).toBe(false);
      expect(r.error).toContain("Seuil non atteint");
      expect(ecritures).toEqual([]);
    });

    it(`${action} : accorde dès que le seuil est atteint`, async () => {
      expect(await accorderPromotion(9, action, "question")).toEqual({ ok: true });
      expect(ecritures).toHaveLength(1);
      expect(ecritures[0]).toContain("INSERT INTO org_autonomie");
    });
  }

  it("applique le seuil réglé, pas le seuil par défaut", async () => {
    seuilRegle = 50;
    expect((await accorderPromotion(9, "reponse_email", "question")).ok).toBe(false);
  });

  it("refuse une catégorie sans historique", async () => {
    expect((await accorderPromotion(9, "reponse_email", "incident")).ok).toBe(false);
    expect(ecritures).toEqual([]);
  });

  it("refuse une action non promouvable", async () => {
    expect((await accorderPromotion(9, "envoi_facture", "question")).ok).toBe(false);
    expect(ecritures).toEqual([]);
  });

  it("est réservé à l'Admin SOCYTAY", async () => {
    session(false);
    expect((await accorderPromotion(9, "reponse_email", "question")).ok).toBe(false);
    expect(ecritures).toEqual([]);
  });
});

describe("definirSeuil", () => {
  it("accepte les bornes 5 et 200", async () => {
    expect((await definirSeuil(9, "reponse_email", 5)).ok).toBe(true);
    expect((await definirSeuil(9, "reponse_email", 200)).ok).toBe(true);
    expect(ecritures).toHaveLength(2);
  });

  it("refuse hors bornes ou non entier", async () => {
    for (const v of [4, 201, 10.5, Number.NaN]) {
      expect((await definirSeuil(9, "reponse_email", v)).ok).toBe(false);
    }
    expect(ecritures).toEqual([]);
  });

  it("est réservé à l'Admin SOCYTAY", async () => {
    session(false);
    expect((await definirSeuil(9, "reponse_email", 20)).ok).toBe(false);
    expect(ecritures).toEqual([]);
  });
});

describe("signalerCorrection", () => {
  it("marque l'entrée puis retire la promotion de la catégorie", async () => {
    expect(await signalerCorrection(7, "Mauvaise réponse")).toEqual({ ok: true });
    expect(ecritures).toHaveLength(2);
    expect(ecritures[0]).toContain("UPDATE reponse_auto_journal");
    expect(ecritures[1]).toContain("UPDATE org_autonomie SET revoked_at");
  });
});