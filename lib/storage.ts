import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const CLE_SESSION = "session";

export type Session = {
  token: string;
  role: string;
  profil: any;
};

export async function enregistrerSession(session: Session) {
  const valeur = JSON.stringify(session);
  if (Platform.OS === "web") {
    localStorage.setItem(CLE_SESSION, valeur);
  } else {
    await SecureStore.setItemAsync(CLE_SESSION, valeur);
  }
}

export async function lireSession(): Promise<Session | null> {
  if (Platform.OS === "web") {
    const brut = localStorage.getItem(CLE_SESSION);
    return brut ? JSON.parse(brut) : null;
  }
  const brut = await SecureStore.getItemAsync(CLE_SESSION);
  return brut ? JSON.parse(brut) : null;
}

export async function supprimerSession() {
  if (Platform.OS === "web") {
    localStorage.removeItem(CLE_SESSION);
  } else {
    await SecureStore.deleteItemAsync(CLE_SESSION);
  }
}

// Petit bus d'événements local : évite d'importer le routeur dans lib/api.ts.
export const EVENEMENT_SESSION_EXPIREE = "session-expired";

type EcouteurSession = () => void;
const ecouteursSessionExpiree = new Set<EcouteurSession>();

export function ecouterSessionExpiree(ecouteur: EcouteurSession): () => void {
  ecouteursSessionExpiree.add(ecouteur);
  return () => {
    ecouteursSessionExpiree.delete(ecouteur);
  };
}

/** Session invalide côté serveur (401) : on la supprime et on prévient les layouts. */
export async function sessionExpiree() {
  await supprimerSession();
  ecouteursSessionExpiree.forEach((ecouteur) => ecouteur());
}