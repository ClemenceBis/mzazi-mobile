import { X } from "lucide-react-native";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { espacement, ombre, rayon, tokens, typo } from "../constants/ui";
import type { ParametreGrossesse } from "../lib/api";
import {
  COULEURS_NIVEAU_ALERTE,
  LABELS_ACCESSIBILITE,
  LABELS_DECISION_CENTRE,
  LABELS_NIVEAU_ALERTE,
  LABELS_PRESENTATION,
  LABELS_RESULTAT_TEST,
  libelle,
  ouiNon,
} from "../lib/enums";
import { formaterDate } from "../lib/grossesse";
import { Badge } from "./ui/Communs";

function Ligne({ label, valeur }: { label: string; valeur: string | number | null | undefined }) {
  return (
    <View style={styles.ligne}>
      <Text style={styles.ligneLabel}>{label}</Text>
      <Text style={styles.ligneValeur}>{valeur ?? "Non renseigné"}</Text>
    </View>
  );
}

function Groupe({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <View style={styles.groupe}>
      <Text style={styles.groupeTitre}>{titre}</Text>
      {children}
    </View>
  );
}

type Props = {
  consultation: (ParametreGrossesse & { semaines?: number }) | null;
  onFermer: () => void;
};

export default function ConsultationDetailModal({ consultation, onFermer }: Props) {
  if (!consultation) return null;
  const c = consultation;
  const niveau = c.niveauAlerte ?? "NON_EVALUE";

  return (
    <Modal visible={!!consultation} transparent animationType="fade" onRequestClose={onFermer}>
      <Pressable style={styles.fond} onPress={onFermer}>
        <Pressable style={styles.feuille}>
          <View style={styles.poignee} />
          <View style={styles.entete}>
            <View style={styles.enteteTexte}>
              <Text style={styles.eteLabel}>Consultation du</Text>
              <Text style={styles.eteDate}>{formaterDate(c.dateMesure)}</Text>
              {c.semaines != null && <Text style={styles.eteSemaines}>{c.semaines} SA</Text>}
            </View>
            <View style={styles.enteteDroite}>
              <Badge
                texte={LABELS_NIVEAU_ALERTE[niveau]}
                couleur={COULEURS_NIVEAU_ALERTE[niveau]}
                plein
              />
              <Pressable
                style={styles.fermer}
                onPress={onFermer}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel="Fermer le détail"
              >
                <X color={tokens.primaire} size={18} strokeWidth={2.2} />
              </Pressable>
            </View>
          </View>

          <ScrollView style={styles.corps} showsVerticalScrollIndicator={false}>
            <Groupe titre="Constantes maternelles">
              <Ligne label="Poids" valeur={c.poids ? `${c.poids} kg` : null} />
              <Ligne label="Tension artérielle" valeur={c.tensionSystolique ? `${c.tensionSystolique}/${c.tensionDiastolique ?? "—"} mmHg` : null} />
              <Ligne label="Glycémie" valeur={c.glycemie} />
              <Ligne label="Œdèmes" valeur={ouiNon(c.oedemes)} />
              <Ligne label="Mictalgie" valeur={ouiNon(c.mictalgie)} />
            </Groupe>

            <Groupe titre="Évaluation fœtale">
              <Ligne label="Hauteur utérine" valeur={c.hauteurUterine ? `${c.hauteurUterine} cm` : null} />
              <Ligne label="BCF" valeur={c.bcf} />
              <Ligne label="Mouvements fœtaux" valeur={c.mouvementsFoetaux} />
              <Ligne label="Présentation" valeur={libelle(LABELS_PRESENTATION, c.presentation)} />
            </Groupe>

            <Groupe titre="Signes d'alerte">
              <Ligne label="Pertes de sang" valeur={ouiNon(c.pertesSang)} />
              <Ligne label="Pertes d'eau" valeur={ouiNon(c.pertesEau)} />
              <Ligne label="Pertes de pus" valeur={ouiNon(c.pertesPus)} />
              <Ligne label="Contractions" valeur={ouiNon(c.contractions)} />
            </Groupe>

            <Groupe titre="Examens">
              <Ligne label="Albuminurie" valeur={libelle(LABELS_RESULTAT_TEST, c.albuminurie)} />
              <Ligne label="Glycosurie" valeur={libelle(LABELS_RESULTAT_TEST, c.glycosurie)} />
              <Ligne label="Bassin / promontoire" valeur={libelle(LABELS_ACCESSIBILITE, c.bassinPromontoire)} />
            </Groupe>

            <Groupe titre="Décision et suivi">
              <Ligne label="Décision du centre" valeur={libelle(LABELS_DECISION_CENTRE, c.decisionCentre)} />
              <Ligne label="Raison de référence" valeur={c.raisonReference} />
              <Ligne label="Traitement / observation" valeur={c.traitementObservation} />
              <Ligne label="Notes" valeur={c.notes} />
            </Groupe>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fond: {
    flex: 1,
    backgroundColor: "rgba(58, 26, 36, 0.5)",
    justifyContent: "center",
    padding: espacement.lg,
  },
  feuille: {
    backgroundColor: tokens.surface,
    borderRadius: rayon.xl,
    padding: espacement.xl,
    maxHeight: "85%",
    ...ombre,
  },
  poignee: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: rayon.pill,
    backgroundColor: tokens.bordure,
    marginBottom: espacement.lg,
  },
  entete: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: espacement.md,
    marginBottom: espacement.lg,
    paddingBottom: espacement.md,
    borderBottomWidth: 1,
    borderBottomColor: tokens.bordure,
  },
  enteteTexte: { flexShrink: 1 },
  eteLabel: {
    fontSize: typo.legende,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: tokens.texteDoux,
  },
  eteDate: {
    marginTop: 4,
    fontSize: typo.titre,
    fontWeight: "800",
    color: tokens.texte,
  },
  eteSemaines: {
    marginTop: 2,
    fontSize: typo.caption,
    fontWeight: "700",
    color: tokens.primaire,
  },
  enteteDroite: { flexDirection: "row", alignItems: "center", gap: espacement.sm },
  fermer: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: tokens.primaireClair,
    alignItems: "center",
    justifyContent: "center",
  },
  groupe: { marginBottom: espacement.xl },
  groupeTitre: {
    fontSize: typo.legende,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: tokens.primaire,
    marginBottom: espacement.sm,
  },
  corps: { maxHeight: 480 },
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
    maxWidth: "55%",
    textAlign: "right",
  },
});
