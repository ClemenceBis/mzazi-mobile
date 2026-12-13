export function calculerAge(dateNaissance: string | Date): number {
  const naissance = new Date(dateNaissance);
  const aujourdHui = new Date();
  let age = aujourdHui.getFullYear() - naissance.getFullYear();
  const moisDiff = aujourdHui.getMonth() - naissance.getMonth();
  if (moisDiff < 0 || (moisDiff === 0 && aujourdHui.getDate() < naissance.getDate())) {
    age--;
  }
  return age;
}

/** Le backend stocke la taille en mètres, l'inscription la saisit en cm. */
export function formaterTaille(taille?: number | string | null): string | null {
  const metres = Number(taille);
  if (taille == null || taille === "" || !Number.isFinite(metres) || metres <= 0) return null;
  return `${Math.round(metres * 100)} cm`;
}

export const LABELS_ANTECEDENTS: Record<string, string> = {
  tuberculose: "Tuberculose",
  hypertension: "Hypertension",
  pathologieCardiaque: "Pathologie cardiaque",
  diabete: "Diabète",
  hemoglobinopathie: "Hémoglobinopathie",
  mutilationGenitale: "Mutilation génitale",
  cesarienne: "Antécédent de césarienne",
  cerclage: "Cerclage",
  fibromeUterin: "Fibrome utérin",
  fractureBassin: "Fracture du bassin",
  avortement1erTrimestre: "Avortement au 1er trimestre",
  primipareAgeRisque: "Primiparité à âge à risque",
  intervalleMoins2Ans: "Intervalle inter-génésique < 2 ans",
  dystocieDernierAccouchement: "Dystocie au dernier accouchement",
  dernierEnfantPremature: "Dernier enfant prématuré",
  dernierEnfantPostMature: "Dernier enfant post-mature",
  dernierEnfantMortNe: "Dernier enfant mort-né",
  dernierEnfantDecesAvant7Jours: "Décès du dernier enfant avant 7 jours",
};