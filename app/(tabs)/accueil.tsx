import { useRouter } from "expo-router";
import { Bell, BellRing, CalendarClock, CalendarHeart, LayoutGrid, ShieldCheck, Sparkles, Stethoscope } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import ChampDate from "../../components/ChampDate";
import { AccesRapides } from "../../components/ui/AccesRapides";
import {
  BandeauErreur,
  Bouton,
  Carte,
  ChampTexte,
  Chargement,
  Ecran,
  EnTete,
  PastilleIcone,
  Section,
} from "../../components/ui/Communs";
import { espacement, ombre, rayon, tokens, typo } from "../../constants/ui";
import {
  demarrerGrossesse,
  getMesGrossesses,
  getMesSymptomes,
  getMonMedecin,
  lierMedecin,
  type Grossesse,
  type Liaison,
  type SignalementSymptome
} from "../../lib/api";
import { COULEURS_NIVEAU_ALERTE, LABELS_NIVEAU_ALERTE } from "../../lib/enums";
import { lireDerniereAlerteLocale, type AlerteLocale } from "../../lib/localAlerts";
import { useRendezVousNotifications } from "../../hooks/use-rendez-vous-notifications";
import type { NotificationRdvAffichee } from "../../lib/notificationsRdv";
import {
  calculerSemainesGrossesse,
  calculerTrimestre,
  dateEstimeeContact,
  formaterDate,
  formaterTempsRestant,
  prochainContactRecommande,
} from "../../lib/grossesse";
import { lireSession } from "../../lib/storage";

// --- Carte médecin : affiche le médecin lié, ou permet d'en lier un via code ---
function CarteMedecin({ liaison, onLiee }: { liaison: Liaison | null; onLiee: () => void }) {
  const [ouvert, setOuvert] = useState(false);
  const [code, setCode] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");

  if (liaison) {
    return (
      <Carte
        compacte
        style={styles.carteRangee}
        enfants={
          <>
            <PastilleIcone enfants={<Stethoscope color={tokens.primaireVif} size={22} />} />
            <View style={styles.contenuTexte}>
              <Text style={styles.label}>Suivie par</Text>
              <Text style={styles.valeur}>
                Dr {liaison.medecin.prenom} {liaison.medecin.nom}
              </Text>
              <Text style={styles.detail}>{liaison.medecin.specialite}</Text>
            </View>
          </>
        }
      />
    );
  }

  const lier = async () => {
    if (!code.trim()) {
      setErreur("Veuillez entrer un code d'invitation.");
      return;
    }
    setEnCours(true);
    setErreur("");
    try {
      await lierMedecin(code.trim().toUpperCase());
      setCode("");
      setOuvert(false);
      onLiee();
    } catch (err: any) {
      setErreur(err.message || "Code invalide.");
    } finally {
      setEnCours(false);
    }
  };

  return (
    <Carte
      compacte
      style={styles.carteRangee}
      enfants={
        <>
          <PastilleIcone enfants={<Stethoscope color={tokens.primaireVif} size={22} />} />
          <View style={styles.contenuTexte}>
            <Text style={styles.label}>Vous n’êtes liée à aucun médecin</Text>

            {!ouvert ? (
              <Bouton
                titre="Lier un médecin avec un code"
                variante="secondaire"
                onPress={() => setOuvert(true)}
                style={styles.boutonLien}
              />
            ) : (
              <View style={styles.formulaireCode}>
                {erreur ? <BandeauErreur message={erreur} /> : null}
                <ChampTexte
                  label="Code d'invitation"
                  value={code}
                  onChangeText={setCode}
                  placeholder="Code d'invitation"
                  placeholderTextColor={tokens.texteDoux}
                  autoCapitalize="characters"
                  conteneurStyle={styles.champCode}
                />
                <Bouton
                  titre={enCours ? "Vérification…" : "Valider le code"}
                  onPress={lier}
                  charge={enCours}
                  style={styles.boutonCode}
                />
              </View>
            )}
          </View>
        </>
      }
    />
  );
}

// --- Formulaire de première grossesse ---
function FormulairePremiereGrossesse({ onDemarree }: { onDemarree: (g: Grossesse) => void }) {
  const [ddr, setDdr] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");

  const valider = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ddr)) {
      setErreur("Merci d'indiquer la date de vos dernières règles.");
      return;
    }
    setEnCours(true);
    setErreur("");
    try {
      const grossesse = await demarrerGrossesse(ddr);
      onDemarree(grossesse);
    } catch (err: any) {
      setErreur(err.message || "Impossible d'enregistrer cette date.");
    } finally {
      setEnCours(false);
    }
  };

  return (
    <Section
      titre="Démarrer votre suivi"
      icone={
        <PastilleIcone taille={34} enfants={<CalendarHeart color={tokens.primaireVif} size={19} />} />
      }
      enfants={
        <Carte
          enfants={
            <>
              <Text style={styles.formSousTitre}>
                Indiquez la date du premier jour de vos dernières règles. On calculera automatiquement votre date
                probable d’accouchement.
              </Text>

              {erreur ? <BandeauErreur message={erreur} /> : null}

              <ChampDate label="Date des dernières règles" valeur={ddr} onChange={setDdr} obligatoire dateMax={new Date()} />

              <Bouton
                titre={enCours ? "Calcul en cours…" : "Calculer ma date d'accouchement"}
                onPress={valider}
                charge={enCours}
              />
            </>
          }
        />
      }
    />
  );
}

// --- Carte "dernier niveau d'alerte connu" ---
function CarteAlerte({ dernier }: { dernier: SignalementSymptome | AlerteLocale | null }) {
  const niveau = dernier?.niveauAlerte ?? "NON_EVALUE";
  const couleur = COULEURS_NIVEAU_ALERTE[niveau];
  const estLocal = dernier !== null && "payload" in dernier;

  return (
    <Carte
      compacte
      style={styles.carteRangee}
      enfants={
        <>
          <PastilleIcone fond={couleur} couleur={tokens.surface} enfants={<ShieldCheck color={tokens.surface} size={20} />} />
          <View style={styles.contenuTexte}>
            <Text style={styles.label}>
              {estLocal ? "Dernier signalement enregistré" : "Dernière auto-évaluation"}
            </Text>
            <Text style={[styles.valeurAlerte, { color: couleur }]}>{LABELS_NIVEAU_ALERTE[niveau]}</Text>
            <Text style={styles.detail}>
              {dernier
                ? `${estLocal ? "Enregistré" : "Signalé"} le ${formaterDate(dernier.dateSignalement)}`
                : "Vous n'avez pas encore signalé de symptômes"}
            </Text>
            {estLocal && <Text style={styles.noteAlerte}>{dernier.note}</Text>}
          </View>
        </>
      }
    />
  );
}

// --- Carte "prochaine consultation recommandée" (calendrier OMS) ---
function CarteProchainContact({ grossesse, semaines }: { grossesse: Grossesse; semaines: number }) {
  const contact = prochainContactRecommande(semaines);

  return (
    <Carte
      compacte
      style={styles.carteRangee}
      enfants={
        <>
          <PastilleIcone enfants={<CalendarClock color={tokens.primaireVif} size={20} />} />
          <View style={styles.contenuTexte}>
            <Text style={styles.label}>Prochaine consultation recommandée</Text>
            {contact ? (
              <>
                <Text style={styles.valeurContact}>
                  {contact.numero}ᵉ contact · {contact.label}
                </Text>
                <Text style={styles.detail}>
                  Aux alentours du {formaterDate(dateEstimeeContact(grossesse.ddr, contact.semainesCible))}
                </Text>
              </>
            ) : (
              <Text style={styles.valeurContact}>Tous les contacts recommandés ont été atteints</Text>
            )}
          </View>
        </>
      }
    />
  );
}

// --- Carte "prochain rappel de rendez-vous" (notification in-app) ---
function CarteRappel({
  notification,
  onPress,
}: {
  notification: NotificationRdvAffichee;
  onPress: () => void;
}) {
  const important = notification.niveau === "important";

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} accessibilityRole="button">
      <Carte
        compacte
        style={styles.carteRangee}
        enfants={
          <>
            <PastilleIcone
              fond={important ? tokens.avertissementClair : tokens.primaireClair}
              couleur={important ? tokens.avertissement : tokens.primaireVif}
              enfants={<BellRing color={important ? tokens.avertissement : tokens.primaireVif} size={20} />}
            />
            <View style={styles.contenuTexte}>
              <Text style={styles.label}>Prochain rappel de rendez-vous</Text>
              <Text style={styles.valeur}>{notification.titre}</Text>
              <Text style={styles.detail} numberOfLines={2}>{notification.message}</Text>
            </View>
          </>
        }
      />
    </TouchableOpacity>
  );
}

// --- Tableau de bord une fois la grossesse en cours déclarée ---
function BlocGrossesse({ grossesse }: { grossesse: Grossesse }) {
  const semaines = calculerSemainesGrossesse(grossesse.ddr);

  return (
    <Section
      titre="Ma grossesse"
      icone={<PastilleIcone taille={34} enfants={<Sparkles color={tokens.primaireVif} size={19} />} />}
      enfants={
        <>
          <View style={styles.carteSombre}>
            <View style={styles.carteAccentEntete}>
              <Sparkles color={tokens.primaireClair} size={20} />
              <Text style={styles.carteAccentLabel}>Temps restant avant l’accouchement</Text>
            </View>
            <Text style={styles.dpaGras}>{formaterTempsRestant(grossesse.dpa)}</Text>
            <Text style={styles.carteAccentDate}>Date prévue : {formaterDate(grossesse.dpa)}</Text>
          </View>

          <CarteProchainContact grossesse={grossesse} semaines={semaines} />

          <View style={styles.rangStats}>
            <Carte
              compacte
              style={styles.statCarte}
              enfants={
                <>
                  <Text style={styles.statValeur}>{semaines}</Text>
                  <Text style={styles.statLabel}>semaines d’aménorrhée</Text>
                </>
              }
            />
            <Carte
              compacte
              style={styles.statCarte}
              enfants={
                <>
                  <Text style={styles.statValeur}>{calculerTrimestre(semaines)}</Text>
                  <Text style={styles.statLabel}>trimestre actuel</Text>
                </>
              }
            />
          </View>
        </>
      }
    />
  );
}

export default function Accueil() {
  const router = useRouter();
  const { notifications, nonLues } = useRendezVousNotifications();
  const rappelNonLu = notifications.find((notification) => !notification.lu) ?? null;
  const [chargement, setChargement] = useState(true);
  const [grossesse, setGrossesse] = useState<Grossesse | null>(null);
  const [liaison, setLiaison] = useState<Liaison | null>(null);
  const [prenom, setPrenom] = useState("");
  const [erreur, setErreur] = useState("");
  const [alerte, setAlerte] = useState<SignalementSymptome | AlerteLocale | null>(() => lireDerniereAlerteLocale());

  const chargerMedecin = async () => {
    try {
      const liaisons = await getMonMedecin();
      setLiaison(liaisons[0] ?? null);
    } catch (err: any) {
      setErreur(err.message || "Impossible de charger votre médecin.");
    }
  };

  useEffect(() => {
    (async () => {
      const session = await lireSession();
      setPrenom(session?.profil?.prenom ?? "");

      try {
        const [grossesses, liaisons] = await Promise.all([getMesGrossesses(), getMonMedecin()]);
        const grossesseEnCours = grossesses.find((g) => g.statut === "EN_COURS") ?? null;
        setGrossesse(grossesseEnCours);
        setLiaison(liaisons[0] ?? null);

        // On n'affiche l'historique local que si le serveur n'a aucun signalement.
        const alerteLocale = lireDerniereAlerteLocale();
        if (grossesseEnCours) {
          try {
            const signalements = await getMesSymptomes(grossesseEnCours.id);
            setAlerte(signalements[0] ?? alerteLocale);
          } catch {
            setAlerte(alerteLocale);
          }
        } else {
          setAlerte(alerteLocale);
        }
      } catch (err: any) {
        setErreur(err.message || "Impossible de charger votre suivi.");
      } finally {
        setChargement(false);
      }
    })();
  }, []);

  if (chargement) {
    return <Ecran defiler={false} enfants={<Chargement texte="Chargement de votre suivi…" />} />;
  }

  return (
    <Ecran
      enfants={
        <>
          <EnTete
            grand
            titre={`Bonjour ${prenom} 👋`}
            icone={<Sparkles color={tokens.primaireVif} size={20} />}
            action={
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/rendez-vous")}
                accessibilityRole="button"
                accessibilityLabel={
                  nonLues > 0
                    ? `${nonLues} notification${nonLues > 1 ? "s" : ""} de rendez-vous non lue${nonLues > 1 ? "s" : ""}`
                    : "Mes rendez-vous et rappels"
                }
                style={styles.boutonNotifications}
              >
                <Bell color={tokens.primaire} size={22} />
                {nonLues > 0 ? (
                  <View style={styles.pastilleNonLues}>
                    <Text style={styles.texteNonLues}>{nonLues > 9 ? "9+" : nonLues}</Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            }
          />

          {erreur ? <BandeauErreur message={erreur} /> : null}

          <Section
            titre="Mon suivi"
            icone={<PastilleIcone taille={34} enfants={<ShieldCheck color={tokens.primaireVif} size={19} />} />}
            enfants={
              <>
                <CarteMedecin liaison={liaison} onLiee={chargerMedecin} />

                <CarteAlerte dernier={alerte} />

                {rappelNonLu ? (
                  <CarteRappel
                    notification={rappelNonLu}
                    onPress={() => router.push("/(tabs)/rendez-vous")}
                  />
                ) : null}
              </>
            }
          />

          <Section
            titre="Accès rapides"
            sousTitre="Conseils, rendez-vous et résultats restent à portée de main."
            icone={<PastilleIcone taille={34} enfants={<LayoutGrid color={tokens.primaireVif} size={19} />} />}
            enfants={<AccesRapides />}
          />

          {grossesse ? <BlocGrossesse grossesse={grossesse} /> : <FormulairePremiereGrossesse onDemarree={setGrossesse} />}
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  carteRangee: { flexDirection: "row", alignItems: "flex-start", gap: espacement.md },
  contenuTexte: { flex: 1, flexShrink: 1 },
  label: { fontSize: typo.caption, color: tokens.texteDoux, marginBottom: espacement.xs, lineHeight: 17 },
  valeur: { fontSize: typo.sousTitre, fontWeight: "700", color: tokens.texte, lineHeight: 22 },
  detail: { marginTop: 2, fontSize: typo.caption, color: tokens.texteSecondaire, lineHeight: 18 },
  boutonLien: { alignSelf: "flex-start", marginTop: espacement.xs },
  formulaireCode: { marginTop: espacement.md, gap: espacement.sm },
  champCode: { marginBottom: 0 },
  boutonCode: { alignSelf: "flex-start" },
  valeurAlerte: { fontSize: typo.sousTitre, fontWeight: "800", marginBottom: 2, lineHeight: 21 },
  noteAlerte: { marginTop: espacement.sm, fontSize: typo.legende, color: tokens.primaire, lineHeight: 16 },
  valeurContact: { fontSize: typo.corps, fontWeight: "700", color: tokens.texte, lineHeight: 20, marginBottom: 3 },
  formSousTitre: {
    fontSize: typo.corps,
    color: tokens.texteSecondaire,
    lineHeight: 21,
    marginBottom: espacement.lg,
  },

  // Carte sombre "temps restant"
  carteSombre: {
    backgroundColor: tokens.texte,
    borderRadius: rayon.lg,
    padding: espacement.xl,
    marginBottom: espacement.md,
    ...ombre,
  },
  carteAccentEntete: { flexDirection: "row", alignItems: "center", gap: espacement.sm, marginBottom: espacement.md },
  carteAccentLabel: { flexShrink: 1, color: tokens.primaireClair, fontSize: typo.caption, fontWeight: "600", lineHeight: 18 },
  dpaGras: { color: tokens.surface, fontSize: typo.hero, fontWeight: "800", lineHeight: 38, marginBottom: espacement.sm },
  carteAccentDate: { color: tokens.primaireClair, fontSize: typo.caption, opacity: 0.85, lineHeight: 18 },

  // Statistiques
  rangStats: { flexDirection: "row", gap: espacement.md, marginBottom: espacement.md },
  statCarte: { flex: 1, alignItems: "center", marginBottom: 0 },
  statValeur: { fontSize: typo.titre, fontWeight: "800", color: tokens.primaire, marginBottom: espacement.xs },
  statLabel: {
    flexShrink: 1,
    fontSize: typo.caption,
    color: tokens.texteSecondaire,
    textAlign: "center",
    lineHeight: 17,
  },

  // Cloche de notifications (rappels de rendez-vous)
  boutonNotifications: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: tokens.primaireClair,
    alignItems: "center",
    justifyContent: "center",
  },
  pastilleNonLues: {
    position: "absolute",
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: tokens.danger,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: tokens.fond,
  },
  texteNonLues: { fontSize: 9, fontWeight: "800", color: tokens.surface },
});
