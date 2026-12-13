import { ClipboardList, FlaskConical } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  Badge,
  Bandeau,
  BandeauErreur,
  Carte,
  Chargement,
  Ecran,
  EnTete,
  EtatVide,
  PastilleIcone,
} from "../../components/ui/Communs";
import { colors } from "../../constants/palette";
import { espacement, rayon, tokens, typo } from "../../constants/ui";
import { getMesGrossesses, getResultatsGrossesse, type ResultatExamen } from "../../lib/api";
import { formaterDate } from "../../lib/grossesse";

const TEXTE_VIDE = "Aucun résultat d'examen disponible pour le moment.";

function libellerType(type: ResultatExamen["type"]): string {
  switch (type) {
    case "LABORATOIRE":
      return "Laboratoire";
    case "ECHOGRAPHIE":
      return "Échographie";
    default:
      return "Autre";
  }
}

function couleurType(type: ResultatExamen["type"]): string {
  switch (type) {
    case "LABORATOIRE":
      return colors.rose500;
    case "ECHOGRAPHIE":
      return colors.wine700;
    default:
      return colors.rose400;
  }
}

function formaterDateResultat(dateResultat: string): string {
  const date = new Date(dateResultat);
  return Number.isNaN(date.getTime()) ? dateResultat : formaterDate(date);
}

export default function Resultats() {
  const [resultats, setResultats] = useState<ResultatExamen[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const charger = async () => {
    setChargement(true);
    setErreur("");
    try {
      const grossesses = await getMesGrossesses();
      const grossesseActive = grossesses.find((g) => g.statut === "EN_COURS") ?? null;
      setResultats(grossesseActive ? await getResultatsGrossesse(grossesseActive.id) : []);
    } catch (err: any) {
      setErreur(err.message || "Impossible de charger vos résultats.");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, []);

  if (chargement) {
    return <Ecran defiler={false} enfants={<Chargement />} />;
  }

  const contenu = erreur ? (
    <BandeauErreur message={erreur} onReessayer={charger} />
  ) : resultats.length === 0 ? (
    <EtatVide titre={TEXTE_VIDE} icone={<ClipboardList color={tokens.primaireVif} size={30} />} />
  ) : (
    <View style={styles.liste}>
      {resultats.map((resultat) => (
        <Carte
          key={resultat.id}
          style={styles.carteResultat}
          enfants={
            <>
              <View style={styles.rangeeEntete}>
                <View style={styles.badgeConteneur}>
                  <Badge texte={libellerType(resultat.type)} couleur={couleurType(resultat.type)} plein />
                </View>
                <Text style={styles.date}>{formaterDateResultat(resultat.dateResultat)}</Text>
              </View>

              <View style={styles.ligneTitre}>
                <PastilleIcone
                  enfants={<FlaskConical color={tokens.primaireVif} size={17} />}
                  fond={tokens.primaireClair}
                  couleur={tokens.primaireVif}
                  taille={34}
                />
                <Text style={styles.titreResultat}>{resultat.titre}</Text>
              </View>

              {resultat.description ? <Text style={styles.description}>{resultat.description}</Text> : null}

              {resultat.conclusion ? (
                <View style={styles.conclusion}>
                  <Text style={styles.conclusionLabel}>Conclusion</Text>
                  <Text style={styles.conclusionTexte}>{resultat.conclusion}</Text>
                </View>
              ) : null}
            </>
          }
        />
      ))}
    </View>
  );

  return (
    <Ecran
      enfants={
        <>
          <EnTete
            titre="Résultats d’examens"
            sousTitre="Les résultats transmis par votre médecin, du plus récent au plus ancien."
            icone={<FlaskConical color={tokens.primaireVif} size={20} />}
          />

          <Bandeau
            ton="info"
            enfants="Ces résultats doivent être interprétés par un professionnel de santé. En cas de doute, contactez votre médecin ou votre sage-femme."
          />

          {contenu}
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  liste: { gap: espacement.sm },
  carteResultat: { marginBottom: 0 },
  rangeeEntete: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: espacement.md,
    minWidth: 0,
    marginBottom: espacement.lg,
  },
  badgeConteneur: { alignSelf: "center", flexShrink: 0, maxWidth: "60%" },
  date: { flexShrink: 1, minWidth: 0, fontSize: typo.caption, color: tokens.texteDoux, textAlign: "right" },
  ligneTitre: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacement.md,
    minWidth: 0,
    marginBottom: espacement.md,
  },
  titreResultat: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    fontSize: typo.sousTitre,
    fontWeight: "800",
    color: tokens.texte,
    lineHeight: 22,
  },
  description: { flexShrink: 1, fontSize: typo.corps, color: tokens.texteSecondaire, lineHeight: 21 },
  conclusion: {
    marginTop: espacement.lg,
    padding: espacement.lg,
    backgroundColor: tokens.surfaceDouce,
    borderLeftWidth: 3,
    borderLeftColor: tokens.primaireVif,
    borderRadius: rayon.md,
  },
  conclusionLabel: {
    marginBottom: espacement.xs,
    fontSize: typo.micro,
    fontWeight: "800",
    color: tokens.primaire,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  conclusionTexte: { fontSize: typo.corps, color: tokens.texte, lineHeight: 21 },
});
