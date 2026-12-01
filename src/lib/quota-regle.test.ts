import { describe, expect, it } from "vitest";
import { QUOTA_MENSUEL_DEFAUT, SEUIL_ALERTE_POURCENT, etatQuota } from "./quota-regle";

describe("etatQuota", () => {
  it("fixe le plafond à 1 000 et l'alerte à 80 %", () => {
    expect(QUOTA_MENSUEL_DEFAUT).toBe(1000);
    expect(SEUIL_ALERTE_POURCENT).toBe(80);
  });

  it("zéro exécution : ok", () => {
    expect(etatQuota(0)).toEqual({ niveau: "ok", compte: 0, plafond: 1000, pourcentage: 0 });
  });

  it("799 : encore ok, 79 %", () => {
    expect(etatQuota(799)).toEqual({ niveau: "ok", compte: 799, plafond: 1000, pourcentage: 79 });
  });

  it("800 : alerte à 80 %", () => {
    expect(etatQuota(800)).toEqual({ niveau: "alerte", compte: 800, plafond: 1000, pourcentage: 80 });
  });

  it("999 : toujours en alerte, 99 %", () => {
    expect(etatQuota(999)).toEqual({ niveau: "alerte", compte: 999, plafond: 1000, pourcentage: 99 });
  });

  it("1 000 : plafond atteint", () => {
    expect(etatQuota(1000)).toEqual({ niveau: "depasse", compte: 1000, plafond: 1000, pourcentage: 100 });
  });

  it("au-delà du plafond : dépassé, pourcentage non plafonné", () => {
    expect(etatQuota(1250)).toEqual({ niveau: "depasse", compte: 1250, plafond: 1000, pourcentage: 125 });
  });

  it("plafond personnalisé : 39 sur 50 ok, 40 sur 50 alerte", () => {
    expect(etatQuota(39, 50).niveau).toBe("ok");
    expect(etatQuota(40, 50).niveau).toBe("alerte");
  });

  it("compte illisible : inconnu, jamais ok", () => {
    for (const c of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(etatQuota(c).niveau).toBe("inconnu");
    }
  });

  it("plafond invalide : inconnu", () => {
    for (const p of [0, -5, 2.5, Number.NaN]) {
      expect(etatQuota(10, p).niveau).toBe("inconnu");
    }
  });
});