import { useRouter } from "expo-router";
import { ActivitySquare, MessageCircleHeart, ShieldAlert } from "lucide-react-native";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  Bandeau,
  BandeauErreur,
  Bouton,
  Carte,
  Chargement,
  Ecran,
  EnTete,
  PastilleIcone,
} from "../../components/ui/Communs";
import { espacement, rayon, tokens, typo } from "../../constants/ui";
import {
  declarerSymptomes,
  getMesGrossesses,
  getMonMedecin,
  getReferentielSymptomes,
  type Grossesse,
  type Liaison,
  type SymptomeReferentiel,
  type SymptomesPayload
} from "../../lib/api";
import { COULEURS_NIVEAU_ALERTE, LABELS_NIVEAU_ALERTE } from "../../lib/enums";
import { enregistrerAlerteLocale } from "../../lib/localAlerts";

function Case({ label, valeur, onChange }: { label: string; valeur: boolean; onChange: (v: boolean) => void }) {
  return (
    <TouchableOpacity style={styles.case} onPress={() => onChange(!valeur)} activeOpacity={0.75}>
      <View style={[styles.caseBoite, valeur && styles.caseBoiteCochee]}>
        {valeur ? <View style={styles.caseCoche} /> : null}
      </View>
      <Text style={styles.caseTexte}>{label}</Text>
    </TouchableOpacity>
  );
}

// Redirige vers le chatbot pour les questions générales sur la grossesse.
function CarteVersChatbot() {
  const router = useRouter();
  return (
    <View style={styles.carteAssistant}>
      <PastilleIcone
        fond={tokens.primaireClair}
        couleur={tokens.primaire}
        taille={38}
        enfants={<MessageCircleHeart color={tokens.primaire} size={19} />}
      />
      <View style={styles.carteAssistantTexteZone}>
        <Text style={styles.carteAssistantTexte}>
          Si vous avez une question sur votre grossesse en général ?
        </Text>
        <TouchableOpacity onPress={() => router.push("/(tabs)/chatbot")} activeOpacity={0.75}>
          <Text style={styles.carteAssistantLien}>Discuter avec le chatbot →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const SYMPTOMES_VIDE: SymptomesPayload = {
  pertesSang: false,
  cephaleesSeveres: false,
  troublesVisuels: false,
  oedemesBrutaux: false,
  pertesEau: false,
  douleursAbdominales: false,
  mouvementsFoetauxDiminues: false,
  fievre: false,
  dyspnee: false,
  contractions: false,
};

const LABELS_SYMPTOMES: Record<keyof SymptomesPayload, string> = {
  pertesSang: "Pertes de sang",
  cephaleesSeveres: "Maux de tête sévères",
  troublesVisuels: "Troubles de la vision (vision floue, points lumineux)",
  oedemesBrutaux: "Gonflement soudain du visage ou des mains",
  pertesEau: "Perte des eaux",
  douleursAbdominales: "Douleurs abdominales intenses",
  mouvementsFoetauxDiminues: "Diminution des mouvements du bébé",
  fievre: "Fièvre élevée",
  dyspnee: "Difficultés à respirer",
  contractions: "Contractions",
};

// Conseil affiché lorsqu'aucune évaluation automatique n'est possible
// (pas de grossesse suivie sur le serveur).
const CONSEIL_SANS_EVALUATION =
  "En cas de saignement, de perte des eaux, de douleur intense ou de tout autre signe inhabituel, rendez-vous immédiatement aux urgences de l'hôpital le plus proche.";

type ResultatSymptomes = {
  niveau: string;
  detail: string | null;
  conseil: string;
  local: boolean;
  medecinLie?: boolean;
};

/** N'utilise le référentiel que pour les 10 champs connus ; garde les libellés actuels sinon. */
function appliquerReferentiel(liste: SymptomeReferentiel[]): Record<keyof SymptomesPayload, string> {
  const libelles: Record<keyof SymptomesPayload, string> = { ...LABELS_SYMPTOMES };
  const correspondances = new Map(
    (Object.keys(LABELS_SYMPTOMES) as (keyof SymptomesPayload)[]).map((cle) => [
      cle.toLowerCase().replace(/[^a-z]/g, ""),
      cle,
    ])
  );

  for (const entree of Array.isArray(liste) ? liste : []) {
    if (!entree || typeof entree.cle !== "string" || !entree.libelle) continue;
    const cleNormalisee = entree.cle.toLowerCase().replace(/[^a-z]/g, "");
    const cleConnue = correspondances.get(cleNormalisee);
    if (cleConnue) libelles[cleConnue] = entree.libelle;
  }
  return libelles;
}

export default function Symptomes() {
  const router = useRouter();
  const [chargement, setChargement] = useState(true);
  const [grossesse, setGrossesse] = useState<Grossesse | null>(null);
  const [liaison, setLiaison] = useState<Liaison | null>(null);
  const [etape, setEtape] = useState<"symptomes" | "resultat">("symptomes");

  const [symptomes, setSymptomes] = useState<SymptomesPayload>(SYMPTOMES_VIDE);
  const [libellesSymptomes, setLibellesSymptomes] = useState<Record<keyof SymptomesPayload, string>>({
    ...LABELS_SYMPTOMES,
  });
  const [resultat, setResultat] = useState<ResultatSymptomes | null>(null);

  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [grossesses, liaisons] = await Promise.all([
          getMesGrossesses(),
          getMonMedecin(),
        ]);
        setGrossesse(grossesses.find((g) => g.statut === "EN_COURS") ?? null);
        setLiaison(liaisons[0] ?? null);
      } catch (err: any) {
        setErreur(err.message || "Impossible de charger vos informations.");
      } finally {
        setChargement(false);
      }

      // La liste du serveur est autoritaire ; en cas d'échec on garde les 10 libellés intégrés.
      getReferentielSymptomes()
        .then((liste) => setLibellesSymptomes(appliquerReferentiel(liste)))
        .catch(() => undefined);
    })();
  }, []);

  // L'évaluation experte ne dépend pas de la liaison : même sans médecin,
  // la patiente doit recevoir le conseil d'orientation (dont l'hôpital).
  const peutEvaluer = !!grossesse;

  const analyser = async () => {
    setEnCours(true);
    setErreur("");
    try {
      if (grossesse) {
        const signalement = await declarerSymptomes(grossesse.id, symptomes);
        setResultat({
          niveau: signalement.niveauAlerte,
          detail: signalement.detailAlerte,
          conseil: signalement.conseilAlerte ?? CONSEIL_SANS_EVALUATION,
          local: false,
          medecinLie: signalement.medecinLie ?? false,
        });
      } else {
        // Aucun suivi serveur : on enregistre le signalement sur l'appareil
        // et on affiche un conseil de sécurité, sans fausse évaluation.
        const alerte = enregistrerAlerteLocale(symptomes);
        setResultat({
          niveau: alerte.niveauAlerte,
          detail: alerte.note,
          conseil: CONSEIL_SANS_EVALUATION,
          local: true,
        });
      }
      setEtape("resultat");
    } catch (err: any) {
      setErreur(err.message || "Impossible d'analyser vos symptômes.");
    } finally {
      setEnCours(false);
    }
  };

  if (chargement) {
    return (
      <Ecran defiler={false} enfants={<Chargement />} />
    );
  }

  const sousTitre =
    etape === "symptomes"
      ? "Indiquez ce que vous ressentez en ce moment."
      : "Voici le résultat de votre signalement.";

  const avertissementSansSuivi = !grossesse ? (
    <Bandeau
      ton="attention"
      enfants="Aucun suivi de grossesse actif : votre signalement sera enregistré sur cet appareil, sans évaluation automatique. En cas de signe de danger, rendez-vous immédiatement à l'hôpital."
    />
  ) : null;

  const avertissementSansMedecin = grossesse && !liaison ? (
    <Bandeau
      ton="attention"
      enfants="Aucun médecin n'est lié à votre compte : votre signalement sera évalué, mais aucun médecin ne sera notifié. En cas de signe de danger, rendez-vous à l'hôpital le plus proche."
    />
  ) : null;

  const etapeSymptomes = (
    <Carte
      enfants={
        <>
          <Text style={styles.sectionTitre}>Ce que vous ressentez</Text>
          <View style={styles.listeCases}>
            {(Object.keys(LABELS_SYMPTOMES) as (keyof typeof LABELS_SYMPTOMES)[]).map((cle) => (
              <Case
                key={cle}
                label={libellesSymptomes[cle]}
                valeur={symptomes[cle]}
                onChange={(v) => setSymptomes((o) => ({ ...o, [cle]: v }))}
              />
            ))}
          </View>

          <View style={styles.carteAssistantZone}>
            <CarteVersChatbot />
          </View>

          <Bouton
            titre={
              enCours
                ? "Enregistrement…"
                : peutEvaluer
                  ? "Analyser mes symptômes"
                  : "Enregistrer mes symptômes"
            }
            onPress={analyser}
            charge={enCours}
            icone={<ShieldAlert color="#fff" size={18} />}
            style={styles.bouton}
          />
        </>
      }
    />
  );

  const etapeResultat = resultat ? (
    <Carte
      enfants={
        <>
          <View style={styles.resultatPastilleZone}>
            <PastilleIcone
              fond={COULEURS_NIVEAU_ALERTE[resultat.niveau]}
              couleur="#fff"
              taille={64}
              enfants={<ActivitySquare color="#fff" size={28} />}
            />
          </View>
          <Text style={[styles.resultatNiveau, { color: COULEURS_NIVEAU_ALERTE[resultat.niveau] }]}>
            {LABELS_NIVEAU_ALERTE[resultat.niveau]}
          </Text>
          <Text style={styles.resultatDetail}>{resultat.detail}</Text>

          <View style={styles.conseilZone}>
            <Text style={styles.conseilTitre}>Que faire ?</Text>
            <Text style={styles.conseilTexte}>{resultat.conseil}</Text>
          </View>

          <Text style={styles.resultatNote}>
            {resultat.local
              ? "Signalement enregistré sur cet appareil uniquement."
              : resultat.medecinLie
                ? "Ce résultat a aussi été transmis à votre médecin et reste visible sur votre écran d'accueil."
                : "Aucun médecin n'est lié à votre compte : ce résultat n'a pas été transmis. Suivez le conseil ci-dessus."}
          </Text>

          <Bouton
            titre="Retour à l’accueil"
            onPress={() => router.replace("/(tabs)/accueil")}
            variante="secondaire"
            style={styles.bouton}
          />
        </>
      }
    />
  ) : null;

  return (
    <KeyboardAvoidingView
      style={styles.conteneur}
      behavior={Platform.OS === "ios" || Platform.OS === "web" ? "padding" : undefined}
    >
      <Ecran
        enfants={
          <>
            <EnTete
              titre="Signaler mes symptômes"
              sousTitre={sousTitre}
              icone={<ShieldAlert color={tokens.primaire} size={20} />}
            />

            {!grossesse ? avertissementSansSuivi : null}
            {avertissementSansMedecin}

            {erreur ? <BandeauErreur message={erreur} /> : null}

            {etape === "symptomes" ? etapeSymptomes : null}
            {etape === "resultat" ? etapeResultat : null}
          </>
        }
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: tokens.fond },

  sectionTitre: {
    fontSize: typo.legende,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: tokens.primaire,
    marginBottom: espacement.sm,
  },

  listeCases: { gap: espacement.md },
  case: { flexDirection: "row", alignItems: "center", gap: espacement.md },
  caseBoite: {
    width: 22,
    height: 22,
    borderRadius: rayon.sm - 4,
    borderWidth: 1.5,
    borderColor: tokens.bordure,
    alignItems: "center",
    justifyContent: "center",
  },
  caseBoiteCochee: { backgroundColor: tokens.primaireVif, borderColor: tokens.primaireVif },
  caseCoche: { width: 10, height: 10, borderRadius: 2, backgroundColor: tokens.inverse },
  caseTexte: { flex: 1, flexShrink: 1, fontSize: typo.corps, color: tokens.texte, lineHeight: 20 },



  carteAssistantZone: { marginTop: espacement.xl },
  carteAssistant: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: espacement.md,
    backgroundColor: tokens.primaireTresClair,
    borderRadius: rayon.md,
    padding: espacement.lg,
  },
  carteAssistantTexteZone: { flex: 1, flexShrink: 1 },
  carteAssistantTexte: {
    fontSize: typo.caption,
    color: tokens.texte,
    lineHeight: 19,
    marginBottom: espacement.xs,
  },
  carteAssistantLien: { fontSize: typo.caption, fontWeight: "800", color: tokens.primaire },

  bouton: { marginTop: espacement.xl },

  resultatPastilleZone: { alignItems: "center", marginBottom: espacement.lg },
  resultatNiveau: {
    fontSize: typo.titre,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: espacement.md,
  },
  resultatDetail: {
    fontSize: typo.corps,
    color: tokens.texte,
    textAlign: "center",
    lineHeight: 21,
    marginBottom: espacement.md,
  },
  conseilZone: {
    backgroundColor: tokens.primaireTresClair,
    borderRadius: rayon.md,
    borderWidth: 1,
    borderColor: tokens.bordure,
    padding: espacement.lg,
    marginBottom: espacement.md,
  },
  conseilTitre: {
    fontSize: typo.legende,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: tokens.primaire,
    marginBottom: espacement.xs,
  },
  conseilTexte: {
    fontSize: typo.corps,
    color: tokens.texte,
    lineHeight: 21,
    fontWeight: "600",
  },
  resultatNote: {
    fontSize: typo.caption,
    color: tokens.texteSecondaire,
    textAlign: "center",
    lineHeight: 19,
  },
});
