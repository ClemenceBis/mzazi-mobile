import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import type { RendezVous } from "./api";

/**
 * Notifications de rendez-vous affichées dans l'application.
 *
 * Le backend envoie déjà des rappels par e-mail (24 h et 1 h avant). Ici, on
 * construit un rappel dans l'application à partir des rendez-vous à venir, pour
 * que la patiente retrouve ses échéances même sans consulter sa boîte mail.
 */

const CLE_STOCKAGE = "suivi-grossesse.notifications-rdv-lues";
const NOMBRE_MAX_LUES = 200;

export type NotificationRdv = {
  id: string;
  rdvId: string;
  titre: string;
  message: string;
  dateRdv: string;
  niveau: "important" | "info";
};

export type NotificationRdvAffichee = NotificationRdv & { lu: boolean };

let memoireLues: string[] = [];

function estWeb() {
  return Platform.OS === "web" && typeof localStorage !== "undefined";
}

async function lireIdentifiantsLus(): Promise<string[]> {
  try {
    const brut = estWeb()
      ? localStorage.getItem(CLE_STOCKAGE)
      : await SecureStore.getItemAsync(CLE_STOCKAGE);
    if (!brut) return memoireLues;
    const analyse = JSON.parse(brut);
    return Array.isArray(analyse) ? analyse.filter((item): item is string => typeof item === "string") : memoireLues;
  } catch {
    return memoireLues;
  }
}

async function ecrireIdentifiantsLus(identifiants: string[]): Promise<void> {
  const liste = [...new Set(identifiants)].slice(-NOMBRE_MAX_LUES);
  memoireLues = liste;
  const valeur = JSON.stringify(liste);
  try {
    if (estWeb()) {
      localStorage.setItem(CLE_STOCKAGE, valeur);
    } else {
      await SecureStore.setItemAsync(CLE_STOCKAGE, valeur);
    }
  } catch {
    // Stockage indisponible : la copie mémoire permet de continuer la session.
  }
}

export async function lireNotificationsLues(): Promise<string[]> {
  return lireIdentifiantsLus();
}

export async function marquerNotificationsLues(identifiants: string[]): Promise<string[]> {
  const actuels = await lireIdentifiantsLus();
  await ecrireIdentifiantsLus([...actuels, ...identifiants]);
  return lireIdentifiantsLus();
}

function debutDuJour(date: Date): Date {
  const copie = new Date(date);
  copie.setHours(0, 0, 0, 0);
  return copie;
}

function dateAvecHeure(dateRdv: string): boolean {
  return dateRdv.includes("T") || dateRdv.includes(" ");
}

// Une date sans heure ("2026-12-10") est interprétée à midi local pour éviter
// tout décalage de fuseau horaire sur l'affichage du jour.
function versDate(dateRdv: string): Date {
  return dateAvecHeure(dateRdv) ? new Date(dateRdv) : new Date(`${dateRdv}T12:00:00`);
}

function formaterHeure(date: Date): string {
  return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function formaterJour(date: Date): string {
  return date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

/**
 * Transforme les rendez-vous à venir en rappels lisibles. L'identifiant dépend
 * du palier (jour / semaine / mois) : un rendez-vous qui se rapproche redevient
 * ainsi une notification non lue.
 */
export function construireNotificationsRdv(
  rendezVous: RendezVous[],
  maintenant: Date = new Date()
): NotificationRdv[] {
  const aujourdHui = debutDuJour(maintenant);

  return rendezVous
    .map((rdv) => {
      const date = versDate(rdv.dateRdv);
      if (Number.isNaN(date.getTime())) return null;

      const jours = Math.round((debutDuJour(date).getTime() - aujourdHui.getTime()) / 86_400_000);
      if (jours < 0) return null;

      const palier = jours <= 1 ? "jour" : jours <= 7 ? "semaine" : "mois";
      const avecHeure = dateAvecHeure(rdv.dateRdv);
      const quand =
        jours === 0 ? "aujourd'hui" : jours === 1 ? "demain" : `dans ${jours} jours`;
      const heure = avecHeure ? ` à ${formaterHeure(date)}` : "";
      const medecin = rdv.medecinNom?.trim() ? rdv.medecinNom : "votre médecin";
      const motif = rdv.motif?.trim() ? ` (${rdv.motif.trim()})` : "";

      const titre =
        jours === 0
          ? "Rendez-vous aujourd'hui"
          : jours === 1
            ? "Rendez-vous demain"
            : jours <= 7
              ? `Rendez-vous dans ${jours} jours`
              : "Rendez-vous planifié";

      return {
        id: `rdv:${rdv.id}:${palier}`,
        rdvId: rdv.id,
        titre,
        message: `Votre consultation prénatale${motif} avec ${medecin} est prévue ${quand}${heure}, le ${formaterJour(date)}.`,
        dateRdv: rdv.dateRdv,
        niveau: jours <= 1 ? "important" : "info",
      } satisfies NotificationRdv;
    })
    .filter((notification): notification is NotificationRdv => notification !== null)
    .sort((a, b) => new Date(a.dateRdv).getTime() - new Date(b.dateRdv).getTime());
}
