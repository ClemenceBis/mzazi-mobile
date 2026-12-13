import Constants from "expo-constants";
import { lireSession, sessionExpiree } from "./storage";

const hostUri = Constants.expoConfig?.hostUri;
const host = hostUri?.split(":")[0];
const baseUrlParDefaut = host ? `http://${host}:3000/api` : "http://localhost:3000/api";

// EXPO_PUBLIC_* est remplacé au build par Expo CLI (voir la doc Environment variables).
export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || baseUrlParDefaut).replace(/\/+$/, "");

async function request(path: string, options: RequestInit = {}, authentifiee = false) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && authentifiee) {
      // On ne touche pas au routeur ici : les layouts écoutent cet événement.
      await sessionExpiree();
      throw new Error("Votre session a expiré. Veuillez vous reconnecter.");
    }
    throw new Error(data.error || "Une erreur est survenue");
  }

  return data;
}

async function requestAuth(path: string, options: RequestInit = {}) {
  const session = await lireSession();
  return request(
    path,
    {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${session?.token ?? ""}`,
      },
    },
    true
  );
}

// --- Auth ---

export function loginPatiente(email: string, password: string) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export type InscriptionPatientePayload = {
  email: string;
  password: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  telephone?: string;
  adresse?: string;
  groupeSanguin?: string;
  etatCivil?: string;
  occupation?: string;
  nomPartenaire?: string;
  taille?: string;
};

export function registerPatiente(payload: InscriptionPatientePayload) {
  return request("/auth/register/patiente", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// --- Grossesses (patiente) ---

export type Grossesse = {
  id: string;
  ddr: string;
  dpa: string;
  statut: "EN_COURS" | "TERMINEE" | "INTERROMPUE";
  dateDebutSuivi: string;
};

export function getMesGrossesses(): Promise<Grossesse[]> {
  return requestAuth("/patiente/grossesses");
}

export function demarrerGrossesse(ddr: string): Promise<Grossesse> {
  return requestAuth("/patiente/grossesses", {
    method: "POST",
    body: JSON.stringify({ ddr }),
  });
}

// --- Paramètres de grossesse / consultations (lecture seule côté patiente) ---

export type ParametreGrossesse = {
  id: string;
  dateMesure: string;
  niveauAlerte: "ROUGE" | "ORANGE" | "VERT" | "NON_EVALUE";
  [cle: string]: any;
};

export function getParametresGrossesse(grossesseId: string): Promise<ParametreGrossesse[]> {
  return requestAuth(`/patiente/grossesses/${grossesseId}/parametres`);
}

// --- Résultats d'examens de la grossesse ---

export type ResultatExamen = {
  id: string;
  type: "LABORATOIRE" | "ECHOGRAPHIE" | "AUTRE";
  titre: string;
  dateResultat: string;
  description?: string | null;
  conclusion?: string | null;
};

export function getResultatsGrossesse(grossesseId: string): Promise<ResultatExamen[]> {
  return requestAuth(`/patiente/grossesses/${grossesseId}/resultats`);
}

// --- Symptômes déclarés par la patiente -> système expert ---

export type SymptomesPayload = {
  pertesSang: boolean;
  cephaleesSeveres: boolean;
  troublesVisuels: boolean;
  oedemesBrutaux: boolean;
  pertesEau: boolean;
  douleursAbdominales: boolean;
  mouvementsFoetauxDiminues: boolean;
  fievre: boolean;
  dyspnee: boolean;
  contractions: boolean;
};

export type SignalementSymptome = SymptomesPayload & {
  id: string;
  grossesseId: string;
  dateSignalement: string;
  niveauAlerte: "ROUGE" | "ORANGE" | "VERT" | "NON_EVALUE";
  detailAlerte: string | null;
  /** Conseil d'orientation renvoye par le systeme expert (non persiste). */
  conseilAlerte?: string | null;
  /** Indique si un medecin actif est lie au compte de la patiente. */
  medecinLie?: boolean;
};

export function declarerSymptomes(grossesseId: string, payload: SymptomesPayload): Promise<SignalementSymptome> {
  return requestAuth(`/patiente/grossesses/${grossesseId}/symptomes`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getMesSymptomes(grossesseId: string): Promise<SignalementSymptome[]> {
  return requestAuth(`/patiente/grossesses/${grossesseId}/symptomes`);
}

// --- Antécédents médicaux ---

export type AntecedentsMedicaux = {
  id: string;
  patienteId: string;
  tuberculose: boolean;
  hypertension: boolean;
  pathologieCardiaque: boolean;
  diabete: boolean;
  hemoglobinopathie: boolean;
  mutilationGenitale: boolean;
  istVihSida: "NEGATIF" | "POSITIF" | "NON_TESTE";
  autresProblemes: string | null;
  cesarienne: boolean;
  cerclage: boolean;
  fibromeUterin: boolean;
  fractureBassin: boolean;
  parite: number | null;
  gestite: number | null;
  enfantsVivants: number | null;
  nombreAvortements: number | null;
  avortement1erTrimestre: boolean;
  primipareAgeRisque: boolean;
  dateDernierAccouchement: string | null;
  intervalleMoins2Ans: boolean;
  dystocieDernierAccouchement: boolean;
  poidsNaissancePlusEleveKg: number | null;
  dernierEnfantPremature: boolean;
  dernierEnfantPostMature: boolean;
  dernierEnfantMortNe: boolean;
  dernierEnfantDecesAvant7Jours: boolean;
} | null;

export function getMesAntecedents(): Promise<AntecedentsMedicaux> {
  return requestAuth("/patiente/antecedents");
}

export function majMesAntecedents(payload: Record<string, any>): Promise<AntecedentsMedicaux> {
  return requestAuth("/patiente/antecedents", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

// --- Médecin lié (patiente) ---

export type Liaison = {
  id: string;
  medecinId: string;
  patienteId: string;
  statut: string;
  medecin: {
    id: string;
    nom: string;
    prenom: string;
    specialite: string;
    user: { email: string };
  };
};

export function getMonMedecin(): Promise<Liaison[]> {
  return requestAuth("/patiente/mon-medecin");
}

export function lierMedecin(code: string) {
  return requestAuth("/patiente/lier-medecin", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}

// --- Conseils par semaine de grossesse (patiente) ---

export type ConseilGrossesse = {
  semaineMin: number;
  semaineMax: number;
  titre: string;
  bebe: string;
  maman: string;
  conseils: string[];
};

export type Recommandations = {
  semaineActuelle: number | null;
  conseils: ConseilGrossesse[];
};

export function getRecommandations(): Promise<Recommandations> {
  return requestAuth("/patiente/recommandations");
}

export type RendezVous = {
  id: string;
  dateRdv: string;
  motif: string;
  statut: string;
  medecinNom: string;
};

export function getMesRendezVous(): Promise<RendezVous[]> {
  return requestAuth("/patiente/rendez-vous");
}

// --- Référentiel des symptômes ---

export type SymptomeReferentiel = { cle: string; libelle: string };

export function getReferentielSymptomes(): Promise<SymptomeReferentiel[]> {
  return requestAuth("/patiente/referentiels/symptomes");
}

export type MessageChatbot = {
  id: string;
  role: "UTILISATRICE" | "ASSISTANT";
  contenu: string;
  patienteId?: string;
  createdAt?: string;
  sources?: string[];
  redirection?: "symptomes";
  intentionId?: string;
};

export function envoyerMessageChatbot(message: string): Promise<MessageChatbot> {
  return requestAuth("/patiente/chatbot/message", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
}

export function getHistoriqueChatbot(): Promise<MessageChatbot[]> {
  return requestAuth("/patiente/chatbot/historique");
}