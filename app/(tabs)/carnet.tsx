import { useFocusEffect } from "expo-router";
import { ChevronDown, ChevronUp, NotebookText } from "lucide-react-native";
import { useCallback, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import ConsultationDetailModal from "../../components/ConsultationDetailModal";
import FichePatiente from "../../components/FichePatiente";
import { BandeauErreur, Carte, Chargement, Ecran, EnTete, EtatVide, Section } from "../../components/ui/Communs";
import { espacement, rayon, tokens, typo } from "../../constants/ui";
import {
  getMesAntecedents,
  getMesGrossesses,
  getParametresGrossesse,
  type AntecedentsMedicaux,
  type Grossesse,
  type ParametreGrossesse,
} from "../../lib/api";
import { COULEURS_NIVEAU_ALERTE } from "../../lib/enums";
import {
  TRIMESTRES,
  calculerSemainesGrossesse,
  formaterDate,
  grouperParTrimestre,
  trimestreDeSemaines,
} from "../../lib/grossesse";
import { lireSession } from "../../lib/storage";

type Consultation = ParametreGrossesse & { semaines: number };

function LigneConsultation({ item, onPress }: { item: Consultation; onPress: () => void }) {
  const niveau = item.niveauAlerte ?? "NON_EVALUE";
  return (
    <TouchableOpacity style={styles.ligneConsultation} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.ligneTexte}>
        <Text style={styles.ligneDate}>
          {formaterDate(item.dateMesure)} <Text style={styles.ligneSA}>· {item.semaines} SA</Text>
        </Text>
        <Text style={styles.ligneDetail}>
          {item.poids ? `${item.poids} kg` : ""}
          {item.tensionSystolique ? ` · ${item.tensionSystolique}/${item.tensionDiastolique ?? "—"} mmHg` : ""}
        </Text>
      </View>
      <View style={[styles.pastille, { backgroundColor: COULEURS_NIVEAU_ALERTE[niveau] }]} />
    </TouchableOpacity>
  );
}

function BlocTrimestre({
  trimestre,
  consultations,
  ouvertParDefaut,
  onVoirDetail,
}: {
  trimestre: (typeof TRIMESTRES)[number];
  consultations: Consultation[];
  ouvertParDefaut: boolean;
  onVoirDetail: (c: Consultation) => void;
}) {
  const [ouvert, setOuvert] = useState(ouvertParDefaut);

  return (
    <Carte
      style={styles.blocTrimestre}
      enfants={
        <>
          <TouchableOpacity
            style={styles.blocEntete}
            onPress={() => setOuvert((v) => !v)}
            accessibilityRole="button"
            accessibilityState={{ expanded: ouvert }}
          >
            <View style={styles.blocEnteteTexte}>
              <Text style={styles.blocTitre}>{trimestre.titre}</Text>
              <Text style={styles.blocSousTitre}>
                {trimestre.sousTitre} · {consultations.length} consultation{consultations.length > 1 ? "s" : ""}
              </Text>
            </View>
            {ouvert ? <ChevronUp color={tokens.accent} size={18} /> : <ChevronDown color={tokens.accent} size={18} />}
          </TouchableOpacity>

          {ouvert && (
            <View style={styles.blocContenu}>
              {consultations.length === 0 ? (
                <Text style={styles.videTexte}>Aucune consultation enregistrée sur cette période.</Text>
              ) : (
                consultations.map((item) => (
                  <LigneConsultation key={item.id} item={item} onPress={() => onVoirDetail(item)} />
                ))
              )}
            </View>
          )}
        </>
      }
    />
  );
}

export default function Carnet() {
  const [chargement, setChargement] = useState(true);
  const [profil, setProfil] = useState<any>(null);
  const [grossesse, setGrossesse] = useState<Grossesse | null>(null);
  const [parametres, setParametres] = useState<ParametreGrossesse[]>([]);
  const [antecedents, setAntecedents] = useState<AntecedentsMedicaux>(null);
  const [consultationDetail, setConsultationDetail] = useState<Consultation | null>(null);
  const [erreur, setErreur] = useState("");

  const charger = useCallback(async () => {
    setErreur("");
    try {
      const session = await lireSession();
      setProfil(session?.profil ?? null);

      const [grossesses, antecedentsData] = await Promise.all([getMesGrossesses(), getMesAntecedents()]);
      setAntecedents(antecedentsData);

      const active = grossesses.find((g) => g.statut === "EN_COURS") ?? null;
      setGrossesse(active);
      if (active) {
        const data = await getParametresGrossesse(active.id);
        setParametres(data);
      }
    } catch (err: any) {
      setErreur(err.message || "Impossible de charger votre carnet de suivi.");
    } finally {
      setChargement(false);
    }
  }, []);

  // Recharger à chaque retour sur l'onglet : une consultation enregistrée par
  // le médecin doit apparaître immédiatement dans le carnet de la patiente.
  useFocusEffect(
    useCallback(() => {
      charger();
    }, [charger])
  );

  if (chargement) {
    return <Ecran defiler={false} enfants={<Chargement />} />;
  }

  if (erreur) {
    return (
      <Ecran
        enfants={
          <>
            <EnTete
              titre="Carnet de suivi"
              sousTitre="Votre fiche et l’historique de vos consultations prénatales."
            />
            <BandeauErreur message={erreur} onReessayer={charger} />
          </>
        }
      />
    );
  }

  const semainesActuelles = grossesse ? calculerSemainesGrossesse(grossesse.ddr) : null;
  const trimestreActuel = semainesActuelles != null ? trimestreDeSemaines(semainesActuelles) : null;
  const groupes = grossesse ? grouperParTrimestre(parametres, grossesse.ddr) : null;

  return (
    <Ecran
      enfants={
        <>
          <EnTete
            titre="Carnet de suivi"
            sousTitre="Votre fiche et l’historique de vos consultations prénatales."
          />

          {profil && <FichePatiente profil={profil} antecedents={antecedents} />}

          {!grossesse ? (
            <EtatVide
              titre="Aucun suivi de grossesse en cours"
              texte="Déclarez votre grossesse depuis l’accueil pour voir apparaître vos consultations ici."
              icone={<NotebookText color={tokens.primaireVif} size={30} />}
            />
          ) : (
            <Section
              titre="Consultations prénatales"
              enfants={
                <View style={styles.trimestres}>
                  {TRIMESTRES.map((trimestre) => (
                    <BlocTrimestre
                      key={trimestre.cle}
                      trimestre={trimestre}
                      consultations={groupes![trimestre.cle]}
                      ouvertParDefaut={trimestre.cle === trimestreActuel}
                      onVoirDetail={setConsultationDetail}
                    />
                  ))}
                </View>
              }
            />
          )}

          <ConsultationDetailModal consultation={consultationDetail} onFermer={() => setConsultationDetail(null)} />
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  trimestres: { gap: espacement.sm },
  blocTrimestre: { padding: 0, marginBottom: espacement.sm },
  blocEntete: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: espacement.md,
    paddingVertical: espacement.lg,
    paddingHorizontal: espacement.lg,
    backgroundColor: tokens.surfaceDouce,
    borderTopLeftRadius: rayon.lg,
    borderTopRightRadius: rayon.lg,
    borderLeftWidth: 3,
    borderLeftColor: tokens.primaireVif,
  },
  blocEnteteTexte: { flex: 1, minWidth: 0 },
  blocTitre: { flexShrink: 1, fontSize: typo.sousTitre, fontWeight: "800", color: tokens.texte },
  blocSousTitre: {
    flexShrink: 1,
    marginTop: espacement.xs,
    fontSize: typo.caption,
    color: tokens.texteSecondaire,
  },
  blocContenu: { padding: espacement.lg, gap: espacement.sm },
  videTexte: { fontSize: typo.caption, color: tokens.texteDoux, fontStyle: "italic" },

  ligneConsultation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: espacement.md,
    paddingVertical: espacement.md + 2,
    paddingHorizontal: espacement.lg,
    backgroundColor: tokens.surfaceDouce,
    borderWidth: 1,
    borderColor: tokens.bordure,
    borderRadius: rayon.md,
  },
  ligneTexte: { flex: 1, minWidth: 0 },
  ligneDate: { flexShrink: 1, fontSize: typo.corps, fontWeight: "700", color: tokens.texte },
  ligneSA: { fontSize: typo.caption, fontWeight: "400", color: tokens.texteDoux },
  ligneDetail: { flexShrink: 1, marginTop: espacement.xs, fontSize: typo.caption, color: tokens.texteSecondaire },
  pastille: { width: 12, height: 12, borderRadius: 6, marginLeft: espacement.sm, flexShrink: 0 },
});
