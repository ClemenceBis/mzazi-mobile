export function calculerSemainesGrossesse(ddr: string | Date): number {
  const diffMs = Date.now() - new Date(ddr).getTime();
  const diffJours = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.floor(diffJours / 7);
}

export function calculerSemainesAMoment(ddr: string | Date, date: string | Date): number {
  const diffMs = new Date(date).getTime() - new Date(ddr).getTime();
  const diffJours = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.floor(diffJours / 7);
}

export function calculerJoursRestants(dpa: string | Date): number {
  const diffMs = new Date(dpa).getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formaterTempsRestant(dpa: string | Date): string {
  const jours = calculerJoursRestants(dpa);

  if (jours < 0) {
    const retard = Math.abs(jours);
    return `Terme dépassé de ${retard} jour${retard > 1 ? "s" : ""}`;
  }
  if (jours === 0) return "C'est aujourd'hui !";

  const semaines = Math.floor(jours / 7);
  const joursRestants = jours % 7;

  if (semaines === 0) return `${jours} jour${jours > 1 ? "s" : ""}`;
  return `${semaines} semaine${semaines > 1 ? "s" : ""}${joursRestants > 0 ? ` et ${joursRestants} jour${joursRestants > 1 ? "s" : ""}` : ""}`;
}

export function calculerTrimestre(semaines: number): string {
  if (semaines < 14) return "1er trimestre";
  if (semaines < 28) return "2ème trimestre";
  return "3ème trimestre";
}

export function trimestreDeSemaines(semaines: number): "T1" | "T2" | "T3" {
  if (semaines < 14) return "T1";
  if (semaines < 28) return "T2";
  return "T3";
}

export function formaterDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export type GroupeTrimestre = { cle: "T1" | "T2" | "T3"; titre: string; sousTitre: string };

export const TRIMESTRES: GroupeTrimestre[] = [
  { cle: "T1", titre: "1er trimestre", sousTitre: "< 14 SA" },
  { cle: "T2", titre: "2ème trimestre", sousTitre: "14 à 27 SA" },
  { cle: "T3", titre: "3ème trimestre", sousTitre: "28 SA et plus" },
];

export function grouperParTrimestre<T extends { dateMesure: string }>(
  parametres: T[],
  ddr: string | Date
): Record<"T1" | "T2" | "T3", (T & { semaines: number })[]> {
  const groupes: Record<"T1" | "T2" | "T3", (T & { semaines: number })[]> = { T1: [], T2: [], T3: [] };
  for (const parametre of parametres) {
    const semaines = calculerSemainesAMoment(ddr, parametre.dateMesure);
    const cle = trimestreDeSemaines(semaines);
    groupes[cle].push({ ...parametre, semaines });
  }
  for (const cle of Object.keys(groupes) as Array<"T1" | "T2" | "T3">) {
    groupes[cle].sort((a, b) => new Date(a.dateMesure).getTime() - new Date(b.dateMesure).getTime());
  }
  return groupes;
}

// Calendrier des 8 contacts prénatals recommandés par l'OMS (2016)
export type ContactPrenatal = { numero: number; semainesCible: number; label: string };

export const CALENDRIER_CONTACTS_OMS: ContactPrenatal[] = [
  { numero: 1, semainesCible: 12, label: "Avant 12 SA" },
  { numero: 2, semainesCible: 20, label: "Vers 20 SA" },
  { numero: 3, semainesCible: 26, label: "Vers 26 SA" },
  { numero: 4, semainesCible: 30, label: "Vers 30 SA" },
  { numero: 5, semainesCible: 34, label: "Vers 34 SA" },
  { numero: 6, semainesCible: 36, label: "Vers 36 SA" },
  { numero: 7, semainesCible: 38, label: "Vers 38 SA" },
  { numero: 8, semainesCible: 40, label: "Vers 40 SA" },
];

export function prochainContactRecommande(semainesActuelles: number): ContactPrenatal | null {
  return CALENDRIER_CONTACTS_OMS.find((c) => c.semainesCible > semainesActuelles) ?? null;
}

export function dateEstimeeContact(ddr: string | Date, semainesCible: number): Date {
  const date = new Date(ddr);
  date.setDate(date.getDate() + semainesCible * 7);
  return date;
}