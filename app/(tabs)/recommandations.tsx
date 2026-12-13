import { Baby, BookHeart, Heart } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  Bandeau,
  BandeauErreur,
  Carte,
  Chargement,
  Ecran,
  EnTete,
  EtatVide,
  PastilleIcone,
  Section,
} from "../../components/ui/Communs";
import { espacement, tokens, typo } from "../../constants/ui";
import {
  getRecommandations,
  type ConseilGrossesse,
  type Recommandations as RecommandationsData,
} from "../../lib/api";

function correspond(conseil: ConseilGrossesse, semaine: number | null) {
  if (semaine == null) return false;
  return semaine >= conseil.semaineMin && semaine <= conseil.semaineMax;
}

function BlocConseil({ conseil, actuel }: { conseil: ConseilGrossesse; actuel: boolean }) {
  return (
    <Carte
      style={actuel ? [styles.bloc, styles.blocActuel] : styles.bloc}
      enfants={
        <>
          <View style={styles.blocEntete}>
            <View style={styles.blocTexte}>
              <Text style={styles.periode}>
                Semaines {conseil.semaineMin} à {conseil.semaineMax}
              </Text>
              <Text style={styles.blocTitre}>{conseil.titre}</Text>
            </View>
            {actuel && <Text style={styles.badge}>Votre semaine</Text>}
          </View>

          <View style={styles.sousBloc}>
            <View style={styles.sousTitreLigne}>
              <Baby color={tokens.primaireVif} size={16} />
              <Text style={styles.sousTitre}>Votre bébé</Text>
            </View>
            <Text style={styles.paragraphe}>{conseil.bebe}</Text>
          </View>

          <View style={styles.sousBloc}>
            <View style={styles.sousTitreLigne}>
              <Heart color={tokens.primaireVif} size={16} />
              <Text style={styles.sousTitre}>Votre corps</Text>
            </View>
            <Text style={styles.paragraphe}>{conseil.maman}</Text>
          </View>

          <View style={styles.sousBloc}>
            <Text style={styles.sousTitre}>Conseils pratiques</Text>
            {(conseil.conseils ?? []).map((item, i) => (
              <Text key={i} style={styles.puce}>
                • {item}
              </Text>
            ))}
          </View>
        </>
      }
    />
  );
}

export default function Recommandations() {
  const [donnees, setDonnees] = useState<RecommandationsData | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const charger = async () => {
    setChargement(true);
    setErreur("");
    try {
      setDonnees(await getRecommandations());
    } catch (err: any) {
      setErreur(err.message || "Impossible de charger les conseils.");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, []);

  if (chargement) {
    return <Ecran defiler={false} enfants={<Chargement texte="Chargement des conseils…" />} />;
  }

  const semaine = donnees?.semaineActuelle ?? null;
  const conseils = donnees?.conseils ?? [];
  const actuel = conseils.find((c) => correspond(c, semaine));
  const autres = conseils.filter((c) => !correspond(c, semaine));

  return (
    <Ecran
      enfants={
        <>
          <EnTete
            titre="Conseils de grossesse"
            sousTitre="Des repères adaptés à votre semaine de grossesse, pour suivre l’évolution de votre bébé et les changements de votre corps."
            icone={<BookHeart color={tokens.primaireVif} size={20} />}
          />

          <Bandeau
            enfants={
              semaine != null
                ? `Vous êtes actuellement à la semaine ${semaine} de grossesse.`
                : "Ces informations sont indicatives et ne remplacent pas un avis médical."
            }
          />

          {erreur ? (
            <BandeauErreur message={erreur} onReessayer={charger} />
          ) : conseils.length === 0 ? (
            <EtatVide titre="Aucun conseil disponible pour le moment." />
          ) : (
            <>
              {actuel && (
                <Section
                  titre="Pour votre semaine"
                  icone={<PastilleIcone taille={34} enfants={<BookHeart color={tokens.primaireVif} size={19} />} />}
                  enfants={<BlocConseil conseil={actuel} actuel />}
                />
              )}

              <Section
                titre={actuel ? "Les autres semaines" : "Conseils par semaine"}
                icone={<PastilleIcone taille={34} fond={tokens.infoClair} couleur={tokens.info} enfants={<Baby color={tokens.info} size={19} />} />}
                enfants={<View style={styles.liste}>{(actuel ? autres : conseils).map((c, i) => <BlocConseil key={`${c.semaineMin}-${i}`} conseil={c} actuel={false} />)}</View>}
              />
            </>
          )}
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  liste: { gap: espacement.md },
  bloc: { gap: espacement.md },
  blocActuel: { borderColor: tokens.primaire, borderWidth: 1.5 },
  blocEntete: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: espacement.sm },
  blocTexte: { flex: 1 },
  periode: {
    fontSize: typo.legende,
    fontWeight: "800",
    color: tokens.primaire,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  blocTitre: { fontSize: typo.sousTitre, fontWeight: "700", color: tokens.texte, lineHeight: 22 },
  badge: {
    fontSize: typo.legende,
    fontWeight: "700",
    color: tokens.primaireVif,
    backgroundColor: tokens.primaireClair,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: "hidden",
  },
  sousBloc: { gap: 4 },
  sousTitreLigne: { flexDirection: "row", alignItems: "center", gap: 6 },
  sousTitre: { fontSize: typo.caption, fontWeight: "700", color: tokens.texte },
  paragraphe: { fontSize: typo.caption, color: tokens.texteSecondaire, lineHeight: 20 },
  puce: { fontSize: typo.caption, color: tokens.texteSecondaire, lineHeight: 20 },
});
