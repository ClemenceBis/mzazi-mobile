import { ChevronDown, ChevronUp, UserRound } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { espacement, ombre, rayon, tokens, typo } from "../constants/ui";
import type { AntecedentsMedicaux } from "../lib/api";
import { LABELS_RESULTAT_TEST, libelle } from "../lib/enums";
import { formaterDate } from "../lib/grossesse";
import { calculerAge, formaterTaille, LABELS_ANTECEDENTS } from "../lib/patiente";

type Profil = {
  nom: string;
  prenom: string;
  dateNaissance: string;
  taille?: number | null;
  groupeSanguin?: string | null;
  etatCivil?: string | null;
  occupation?: string | null;
  nomPartenaire?: string | null;
};

function Ligne({ label, valeur }: { label: string; valeur: string | number | null | undefined }) {
  if (valeur == null || valeur === "") return null;
  return (
    <View style={styles.ligne}>
      <Text style={styles.ligneLabel}>{label}</Text>
      <Text style={styles.ligneValeur}>{valeur}</Text>
    </View>
  );
}

function ListeDrapeaux({ antecedents }: { antecedents: NonNullable<AntecedentsMedicaux> }) {
  const cles = Object.keys(LABELS_ANTECEDENTS);
  const actifs = cles.filter((cle) => (antecedents as any)[cle] === true);

  if (actifs.length === 0 && antecedents.istVihSida === "NON_TESTE" && !antecedents.autresProblemes) {
    return <Text style={styles.videTexte}>Aucun antécédent particulier signalé.</Text>;
  }

  return (
    <View style={styles.listeDrapeaux}>
      {actifs.map((cle) => (
        <View key={cle} style={styles.puceLigne}>
          <View style={styles.puce} />
          <Text style={styles.puceTexte}>{LABELS_ANTECEDENTS[cle]}</Text>
        </View>
      ))}
      {antecedents.istVihSida !== "NON_TESTE" && (
        <View style={styles.puceLigne}>
          <View style={styles.puce} />
          <Text style={styles.puceTexte}>IST / VIH-SIDA : {libelle(LABELS_RESULTAT_TEST, antecedents.istVihSida)}</Text>
        </View>
      )}
      {antecedents.autresProblemes ? (
        <View style={styles.puceLigne}>
          <View style={styles.puce} />
          <Text style={styles.puceTexte}>{antecedents.autresProblemes}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function FichePatiente({ profil, antecedents }: { profil: Profil; antecedents: AntecedentsMedicaux }) {
  const [ouvert, setOuvert] = useState(true);
  const age = calculerAge(profil.dateNaissance);

  return (
    <View style={styles.carte}>
      <TouchableOpacity
        style={[styles.entete, ouvert && styles.enteteOuvert]}
        onPress={() => setOuvert((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={ouvert ? "Replier la fiche patiente" : "Déplier la fiche patiente"}
      >
        <View style={styles.enteteGauche}>
          <View style={styles.avatar}>
            <UserRound color={tokens.primaireVif} size={22} strokeWidth={1.8} />
          </View>
          <View style={styles.enteteTexte}>
            <Text style={styles.nom}>{profil.prenom} {profil.nom}</Text>
            <Text style={styles.sousInfo}>
              {age} ans{profil.groupeSanguin ? ` · Groupe ${profil.groupeSanguin}` : ""}
            </Text>
          </View>
        </View>
        {ouvert
          ? <ChevronUp color={tokens.primaire} size={18} strokeWidth={2.2} />
          : <ChevronDown color={tokens.primaire} size={18} strokeWidth={2.2} />}
      </TouchableOpacity>

      {ouvert && (
        <View style={styles.contenu}>
          <Text style={styles.sectionTitre}>Informations générales</Text>
          <Ligne label="Date de naissance" valeur={formaterDate(profil.dateNaissance)} />
          <Ligne label="Taille" valeur={formaterTaille(profil.taille)} />
          <Ligne label="État civil" valeur={profil.etatCivil} />
          <Ligne label="Occupation" valeur={profil.occupation} />
          <Ligne label="Partenaire" valeur={profil.nomPartenaire} />

          <Text style={[styles.sectionTitre, styles.sectionTitreEspace]}>Antécédents obstétricaux</Text>
          {antecedents ? (
            <>
              <Ligne label="Gestité" valeur={antecedents.gestite} />
              <Ligne label="Parité" valeur={antecedents.parite} />
              <Ligne label="Enfants vivants" valeur={antecedents.enfantsVivants} />
              <Ligne label="Avortements" valeur={antecedents.nombreAvortements} />
              <Ligne
                label="Dernier accouchement"
                valeur={antecedents.dateDernierAccouchement ? formaterDate(antecedents.dateDernierAccouchement) : null}
              />
            </>
          ) : (
            <Text style={styles.videTexte}>Pas encore renseigné par votre médecin.</Text>
          )}

          <Text style={[styles.sectionTitre, styles.sectionTitreEspace]}>Antécédents et facteurs de risque</Text>
          {antecedents ? (
            <ListeDrapeaux antecedents={antecedents} />
          ) : (
            <Text style={styles.videTexte}>Pas encore renseigné par votre médecin.</Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: tokens.surface,
    borderRadius: rayon.lg,
    overflow: "hidden",
    marginBottom: espacement.lg,
    ...ombre,
  },
  entete: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: espacement.md,
    padding: espacement.lg,
  },
  enteteOuvert: { borderBottomWidth: 1, borderBottomColor: tokens.bordure },
  enteteGauche: { flexDirection: "row", alignItems: "center", gap: espacement.md, flexShrink: 1 },
  enteteTexte: { flexShrink: 1 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: tokens.primaireClair,
    alignItems: "center",
    justifyContent: "center",
  },
  nom: { fontSize: typo.sousTitre, fontWeight: "800", color: tokens.texte },
  sousInfo: { marginTop: 2, fontSize: typo.caption, color: tokens.texteDoux },
  contenu: {
    paddingHorizontal: espacement.lg,
    paddingTop: espacement.md,
    paddingBottom: espacement.lg,
  },
  sectionTitre: {
    fontSize: typo.legende,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: tokens.primaire,
    marginBottom: espacement.sm,
  },
  sectionTitreEspace: { marginTop: espacement.lg },
  ligne: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: espacement.md,
    paddingVertical: espacement.sm,
    borderBottomWidth: 1,
    borderBottomColor: tokens.bordure,
  },
  ligneLabel: { flexShrink: 1, fontSize: typo.caption, color: tokens.texteDoux },
  ligneValeur: {
    flex: 1,
    fontSize: typo.caption,
    fontWeight: "700",
    color: tokens.texte,
    textAlign: "right",
  },
  videTexte: { fontSize: typo.caption, color: tokens.texteDoux, fontStyle: "italic" },
  listeDrapeaux: { gap: espacement.sm },
  puceLigne: { flexDirection: "row", alignItems: "center", gap: espacement.sm },
  puce: { width: 6, height: 6, borderRadius: 3, backgroundColor: tokens.primaireVif },
  puceTexte: { flexShrink: 1, fontSize: typo.caption, color: tokens.texte },
});
