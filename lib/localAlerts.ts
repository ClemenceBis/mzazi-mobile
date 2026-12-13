import { Platform } from "react-native";
import type { SymptomesPayload } from "./api";

/**
 * Alertes enregistrées uniquement sur l'appareil lorsqu'aucun professionnel
 * n'est lié : aucune évaluation automatique n'est faite localement.
 */
export const NOTE_EVALUATION_LOCALE =
  "évaluation automatique indisponible : en cas de signe de danger, rendez-vous immédiatement à l'hôpital le plus proche";

const CLE_STOCKAGE = "suivi-grossesse.alertes-locales";
const NOMBRE_MAX = 20;

export type AlerteLocale = {
  id: string;
  dateSignalement: string;
  payload: SymptomesPayload;
  note: string;
  niveauAlerte: "NON_EVALUE";
};

// Fallback natif : pas de nouvelle dépendance, les alertes vivent le temps de la session.
let alertesEnMemoire: AlerteLocale[] = [];

function lireAlertes(): AlerteLocale[] {
  if (Platform.OS === "web" && typeof localStorage !== "undefined") {
    try {
      const brut = localStorage.getItem(CLE_STOCKAGE);
      const analyse = brut ? JSON.parse(brut) : [];
      return Array.isArray(analyse) ? (analyse as AlerteLocale[]) : [];
    } catch {
      return [];
    }
  }
  return alertesEnMemoire;
}

function ecrireAlertes(alertes: AlerteLocale[]) {
  if (Platform.OS === "web" && typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(alertes));
    } catch {
      // Stockage indisponible (mode privé par exemple) : on garde la copie mémoire.
      alertesEnMemoire = alertes;
    }
    return;
  }
  alertesEnMemoire = alertes;
}

export function enregistrerAlerteLocale(payload: SymptomesPayload): AlerteLocale {
  const alerte: AlerteLocale = {
    id: `locale-${Date.now()}`,
    dateSignalement: new Date().toISOString(),
    payload: { ...payload },
    note: NOTE_EVALUATION_LOCALE,
    niveauAlerte: "NON_EVALUE",
  };
  ecrireAlertes([alerte, ...lireAlertes()].slice(0, NOMBRE_MAX));
  return alerte;
}

export function lireAlertesLocales(): AlerteLocale[] {
  return lireAlertes();
}

export function lireDerniereAlerteLocale(): AlerteLocale | null {
  return lireAlertes()[0] ?? null;
}
