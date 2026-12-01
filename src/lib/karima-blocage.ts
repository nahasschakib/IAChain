import type { ControleFacture } from "@/lib/nadia";

// Règle de blocage de la facturation (fonction pure, testable) : Karima ne facture que si le
// contrôle de remise est « Conforme ». « null » = contrôle du devis introuvable ou illisible.
export type RefusFacturation = {
  verdict: string; // trace enregistrée dans facture_refus
  motif: string;
  action: string | null;
  message: string; // texte affiché à l'utilisateur
};

export function refusFacturation(controle: ControleFacture | null): RefusFacturation | null {
  if (!controle) {
    const motif = "Le contrôle de remise de Nadia sur ce devis est introuvable ou illisible";
    return {
      verdict: "À contrôler manuellement",
      motif,
      action: "Relancer le contrôle de Nadia sur la proposition, puis faire valider le devis.",
      message: `${motif}. Action corrective : relancer le contrôle de Nadia sur la proposition, puis faire valider le devis.`,
    };
  }
  if (controle.verdict === "Conforme") return null;
  return {
    verdict: controle.verdict,
    motif: controle.motif,
    action: controle.action_corrective ?? null,
    message: `Facture refusée : ${controle.motif}. Action corrective : ${controle.action_corrective ?? "contrôle manuel requis."}`,
  };
}