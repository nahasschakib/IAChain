import { describe, it, expect } from "vitest";
import { refusFacturation } from "./karima-blocage";
import type { ControleFacture } from "./nadia";

const controle = (p: Partial<ControleFacture> = {}): ControleFacture => ({
  verdict: "Conforme",
  motif: "Remise dans le plafond",
  action_corrective: null,
  remise_pct: 5,
  segment: "PME",
  plafond_pct: 5,
  derogation_couverte: false,
  politique_version: 3,
  politique_devis_version: 3,
  nadia_run_id: 42,
  ...p,
});

describe("refusFacturation", () => {
  it("laisse passer un contrôle conforme", () => {
    expect(refusFacturation(controle())).toBeNull();
  });

  it("laisse passer une dérogation déjà validée sur le devis", () => {
    expect(refusFacturation(controle({ derogation_couverte: true }))).toBeNull();
  });

  it("bloque quand le contrôle du devis est introuvable ou illisible", () => {
    const r = refusFacturation(null);
    expect(r?.verdict).toBe("À contrôler manuellement");
    expect(r?.action).toContain("Relancer le contrôle de Nadia");
    expect(r?.message).toContain("introuvable ou illisible");
  });

  for (const verdict of ["Non conforme", "À contrôler manuellement"] as const) {
    it(`bloque le verdict « ${verdict} » avec son motif et son action corrective`, () => {
      const r = refusFacturation(controle({ verdict, motif: "Remise trop élevée", action_corrective: "Rechiffrer." }));
      expect(r).toEqual({
        verdict,
        motif: "Remise trop élevée",
        action: "Rechiffrer.",
        message: "Facture refusée : Remise trop élevée. Action corrective : Rechiffrer.",
      });
    });
  }

  it("indique un contrôle manuel quand aucune action corrective n'est fournie", () => {
    const r = refusFacturation(controle({ verdict: "Non conforme" }));
    expect(r?.action).toBeNull();
    expect(r?.message).toContain("contrôle manuel requis.");
  });
});