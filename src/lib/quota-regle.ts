// Règle du quota d'exécutions : fonctions pures, sans accès à la base.
// Offre unique : plafond d'équité de 1 000 exécutions par mois et par organisation, alerte à 80 %.
// Le service n'est jamais coupé : cette règle décrit un état, elle n'interdit rien.

export const QUOTA_MENSUEL_DEFAUT = 1000;
export const SEUIL_ALERTE_POURCENT = 80;

export type NiveauQuota = "ok" | "alerte" | "depasse" | "inconnu";

export type EtatQuota = {
  niveau: NiveauQuota;
  compte: number;
  plafond: number;
  pourcentage: number; // arrondi à l'entier inférieur, non plafonné (125 = 125 %)
};

// En cas de doute sur un nombre, le niveau est « inconnu » : on n'affiche jamais un faux « ok ».
export function etatQuota(compte: number, plafond: number = QUOTA_MENSUEL_DEFAUT): EtatQuota {
  if (!Number.isInteger(compte) || compte < 0 || !Number.isInteger(plafond) || plafond < 1)
    return { niveau: "inconnu", compte: 0, plafond: QUOTA_MENSUEL_DEFAUT, pourcentage: 0 };
  const pourcentage = Math.floor((compte * 100) / plafond);
  if (compte >= plafond) return { niveau: "depasse", compte, plafond, pourcentage };
  if (compte * 100 >= plafond * SEUIL_ALERTE_POURCENT) return { niveau: "alerte", compte, plafond, pourcentage };
  return { niveau: "ok", compte, plafond, pourcentage };
}