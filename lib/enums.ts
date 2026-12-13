export const LABELS_NIVEAU_ALERTE: Record<string, string> = {
  ROUGE: "Alerte critique",
  ORANGE: "À surveiller",
  VERT: "Stable",
  NON_EVALUE: "Pas encore évaluée",
};

export const COULEURS_NIVEAU_ALERTE: Record<string, string> = {
  ROUGE: "#dc2626",
  ORANGE: "#d97706",
  VERT: "#16a34a",
  NON_EVALUE: "#9ca3af",
};

export const LABELS_PRESENTATION: Record<string, string> = {
  CEPHALIQUE: "Céphalique",
  SIEGE: "Siège",
  TRANSVERSE: "Transverse",
};

export const LABELS_RESULTAT_TEST: Record<string, string> = {
  NEGATIF: "Négatif",
  POSITIF: "Positif",
  NON_TESTE: "Non testé",
};

export const LABELS_ACCESSIBILITE: Record<string, string> = {
  ACCESSIBLE: "Accessible",
  NON_ACCESSIBLE: "Non accessible",
  NON_EVALUE: "Non évalué",
};

export const LABELS_DECISION_CENTRE: Record<string, string> = {
  CPN_NORMALE: "CPN normale",
  REFEREE: "Référée",
};

export function libelle(map: Record<string, string>, valeur?: string | null): string {
  if (!valeur) return "Non renseigné";
  return map[valeur] ?? valeur;
}

export function ouiNon(valeur?: boolean | null): string {
  return valeur ? "Oui" : "Non";
}