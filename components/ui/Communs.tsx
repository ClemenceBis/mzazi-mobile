import { Eye, EyeOff, Info } from "lucide-react-native";
import { ReactNode, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { espacement, margeHauteWeb, ombre, ombreLegere, rayon, tokens, typo } from "../../constants/ui";

type EcranProps = {
  enfants: ReactNode;
  defiler?: boolean;
  fond?: string;
  style?: StyleProp<ViewStyle>;
  contenuStyle?: StyleProp<ViewStyle>;
};

/** Coquille commune : zone sûre, fond cohérent et marges identiques sur tous les écrans. */
export function Ecran({
  enfants,
  defiler = true,
  fond = tokens.fond,
  style,
  contenuStyle,
}: EcranProps) {
  return (
    <SafeAreaView style={[styles.ecran, { backgroundColor: fond }, style]} edges={["top", "left", "right"]}>
      {defiler ? (
        <ScrollView
          contentContainerStyle={[styles.contenu, contenuStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {enfants}
        </ScrollView>
      ) : (
        <View style={[styles.contenu, contenuStyle]}>{enfants}</View>
      )}
    </SafeAreaView>
  );
}

export function EnTete({
  titre,
  sousTitre,
  icone,
  action,
  grand = false,
}: {
  titre: string;
  sousTitre?: string;
  icone?: ReactNode;
  action?: ReactNode;
  grand?: boolean;
}) {
  return (
    <View style={styles.entete}>
      <View style={styles.enteteTexte}>
        <View style={styles.enteteTitreRangee}>
          {icone ? <View style={styles.enteteIcone}>{icone}</View> : null}
          <Text style={[styles.enteteTitre, grand && styles.enteteTitreGrand]}>{titre}</Text>
        </View>
        {sousTitre ? <Text style={styles.enteteSousTitre}>{sousTitre}</Text> : null}
      </View>
      {action}
    </View>
  );
}

export function Carte({
  enfants,
  style,
  compacte = false,
}: {
  enfants: ReactNode;
  style?: StyleProp<ViewStyle>;
  compacte?: boolean;
}) {
  return <View style={[styles.carte, compacte && styles.carteCompacte, style]}>{enfants}</View>;
}

export function Section({
  titre,
  sousTitre,
  icone,
  action,
  enfants,
  style,
}: {
  titre: string;
  sousTitre?: string;
  icone?: ReactNode;
  action?: ReactNode;
  enfants: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.section, style]}>
      <View style={styles.sectionEntete}>
        <View style={styles.sectionTitreRangee}>
          {icone}
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitre}>{titre}</Text>
            {sousTitre ? <Text style={styles.sectionSousTitre}>{sousTitre}</Text> : null}
          </View>
        </View>
        {action}
      </View>
      {enfants}
    </View>
  );
}

export function PastilleIcone({
  enfants,
  fond = tokens.primaireClair,
  couleur = tokens.primaire,
  taille = 44,
}: {
  enfants: ReactNode;
  fond?: string;
  couleur?: string;
  taille?: number;
}) {
  return (
    <View
      style={[
        styles.pastille,
        { backgroundColor: fond, width: taille, height: taille, borderRadius: taille / 2 },
      ]}
    >
      {typeof enfants === "string" || typeof enfants === "number" ? (
        <Text style={{ color: couleur, fontWeight: "700" }}>{enfants}</Text>
      ) : (
        enfants
      )}
    </View>
  );
}

type BoutonProps = {
  titre: string;
  onPress: () => void;
  variante?: "primaire" | "secondaire" | "contour" | "danger";
  icone?: ReactNode;
  charge?: boolean;
  desactive?: boolean;
  style?: StyleProp<ViewStyle>;
  texteStyle?: StyleProp<TextStyle>;
};

export function Bouton({
  titre,
  onPress,
  variante = "primaire",
  icone,
  charge = false,
  desactive = false,
  style,
  texteStyle,
}: BoutonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.bouton,
        styles[`bouton_${variante}`],
        desactive && styles.boutonDesactive,
        style,
      ]}
      onPress={onPress}
      disabled={desactive || charge}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={titre}
    >
      {charge ? <ActivityIndicator size="small" color={variante === "primaire" ? "#fff" : tokens.primaire} /> : icone}
      <Text style={[styles.boutonTexte, styles[`boutonTexte_${variante}`], texteStyle]}>{titre}</Text>
    </TouchableOpacity>
  );
}

export function Bandeau({
  enfants,
  ton = "info",
  style,
}: {
  enfants: ReactNode;
  ton?: "info" | "attention" | "succes";
  style?: StyleProp<ViewStyle>;
}) {
  const fond = ton === "attention" ? tokens.avertissementClair : ton === "succes" ? tokens.succesClair : tokens.primaireClair;
  const couleur = ton === "attention" ? tokens.avertissement : ton === "succes" ? tokens.succes : tokens.primaire;
  return (
    <View style={[styles.bandeau, { backgroundColor: fond }, style]}>
      <Info color={couleur} size={17} strokeWidth={2.2} />
      <Text style={[styles.bandeauTexte, { color: tokens.texte }]}>{enfants}</Text>
    </View>
  );
}

export function BandeauErreur({ message, onReessayer }: { message: string; onReessayer?: () => void }) {
  return (
    <View style={styles.erreur}>
      <Text style={styles.erreurTexte}>{message}</Text>
      {onReessayer ? (
        <TouchableOpacity onPress={onReessayer} accessibilityRole="button">
          <Text style={styles.erreurLien}>Réessayer</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function EtatVide({
  titre,
  texte,
  icone,
  action,
}: {
  titre: string;
  texte?: string;
  icone?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <View style={styles.etatVide}>
      {icone ? <View style={styles.etatVideIcone}>{icone}</View> : null}
      <Text style={styles.etatVideTitre}>{titre}</Text>
      {texte ? <Text style={styles.etatVideTexte}>{texte}</Text> : null}
      {action}
    </View>
  );
}

export function Chargement({ texte }: { texte?: string }) {
  return (
    <View style={styles.chargement}>
      <ActivityIndicator size="large" color={tokens.primaire} />
      {texte ? <Text style={styles.chargementTexte}>{texte}</Text> : null}
    </View>
  );
}

export function Badge({
  texte,
  couleur,
  plein = false,
}: {
  texte: string;
  couleur?: string;
  plein?: boolean;
}) {
  const teinte = couleur ?? tokens.primaire;
  return (
    <View
      style={[
        styles.badge,
        plein ? { backgroundColor: teinte } : { backgroundColor: `${teinte}1F` },
      ]}
    >
      <Text style={[styles.badgeTexte, plein ? { color: "#fff" } : { color: teinte }]}>{texte}</Text>
    </View>
  );
}

export function ChampTexte({ label, obligatoire, aide, conteneurStyle, secureTextEntry, ...props }: TextInputProps & {
  label: string;
  obligatoire?: boolean;
  aide?: string;
  conteneurStyle?: StyleProp<ViewStyle>;
}) {
  const [motDePasseVisible, setMotDePasseVisible] = useState(false);
  return (
    <View style={[styles.champConteneur, conteneurStyle]}>
      <Text style={styles.champLabel}>
        {label}
        {obligatoire ? <Text style={styles.obligatoire}> *</Text> : null}
      </Text>
      <View style={styles.champZone}>
        <TextInput
          style={[styles.champ, secureTextEntry && styles.champMotDePasse]}
          placeholderTextColor={tokens.texteDoux}
          secureTextEntry={secureTextEntry ? !motDePasseVisible : undefined}
          {...props}
        />
        {secureTextEntry ? (
          <TouchableOpacity
            style={styles.oeilMotDePasse}
            onPress={() => setMotDePasseVisible((visible) => !visible)}
            accessibilityRole="button"
            accessibilityLabel={
              motDePasseVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"
            }
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            {motDePasseVisible ? (
              <EyeOff color={tokens.texteDoux} size={19} />
            ) : (
              <Eye color={tokens.texteDoux} size={19} />
            )}
          </TouchableOpacity>
        ) : null}
      </View>
      {aide ? <Text style={styles.champAide}>{aide}</Text> : null}
    </View>
  );
}

export function LigneInfo({ label, valeur }: { label: string; valeur?: string | number | null }) {
  return (
    <View style={styles.ligneInfo}>
      <Text style={styles.ligneLabel}>{label}</Text>
      <Text style={styles.ligneValeur}>{valeur ?? "Non renseigné"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, minHeight: 0 },
  contenu: {
    paddingHorizontal: espacement.xl,
    paddingTop: espacement.lg + margeHauteWeb,
    paddingBottom: espacement.xxxl + espacement.sm,
    flexGrow: 1,
    minHeight: 0,
  },

  entete: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: espacement.md,
    marginBottom: espacement.xl,
  },
  enteteTexte: { flex: 1 },
  enteteTitreRangee: { flexDirection: "row", alignItems: "center", gap: espacement.md },
  enteteIcone: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: tokens.primaireClair,
    alignItems: "center",
    justifyContent: "center",
  },
  enteteTitre: {
    flexShrink: 1,
    fontSize: typo.grandTitre,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: tokens.texte,
    lineHeight: 32,
  },
  enteteTitreGrand: { fontSize: typo.hero, lineHeight: 38 },
  enteteSousTitre: {
    marginTop: 6,
    fontSize: typo.corps,
    color: tokens.texteSecondaire,
    lineHeight: 20,
  },

  carte: {
    backgroundColor: tokens.surface,
    borderRadius: rayon.lg,
    padding: espacement.xl,
    marginBottom: espacement.md,
    ...ombre,
  },
  carteCompacte: { padding: espacement.lg, borderRadius: rayon.md },

  section: { marginBottom: espacement.lg },
  sectionEntete: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: espacement.sm,
    marginBottom: espacement.md,
  },
  sectionTitreRangee: { flexDirection: "row", alignItems: "center", gap: espacement.sm, flex: 1 },
  sectionTitre: {
    fontSize: typo.legende,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: tokens.primaire,
  },
  sectionSousTitre: { fontSize: typo.caption, color: tokens.texteDoux, marginTop: 2 },

  pastille: { alignItems: "center", justifyContent: "center", flexShrink: 0 },

  bouton: {
    minHeight: 50,
    borderRadius: rayon.md,
    paddingHorizontal: espacement.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: espacement.sm,
  },
  bouton_primaire: { backgroundColor: tokens.primaire },
  bouton_secondaire: { backgroundColor: tokens.primaireClair },
  bouton_contour: { backgroundColor: tokens.surface, borderWidth: 1, borderColor: tokens.primaire },
  bouton_danger: { backgroundColor: tokens.dangerClair },
  boutonTexte: { flexShrink: 1, fontSize: typo.corps, fontWeight: "700", textAlign: "center" },
  boutonTexte_primaire: { color: "#fff" },
  boutonTexte_secondaire: { color: tokens.primaire },
  boutonTexte_contour: { color: tokens.primaire },
  boutonTexte_danger: { color: tokens.danger },
  boutonDesactive: { opacity: 0.55 },

  bandeau: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: espacement.md,
    borderRadius: rayon.md,
    padding: espacement.lg,
    marginBottom: espacement.lg,
  },
  bandeauTexte: { flex: 1, fontSize: typo.caption, lineHeight: 19 },

  erreur: {
    backgroundColor: tokens.dangerClair,
    borderRadius: rayon.md,
    padding: espacement.lg,
    marginBottom: espacement.lg,
  },
  erreurTexte: { color: tokens.danger, fontSize: typo.caption, fontWeight: "600", lineHeight: 19 },
  erreurLien: { color: tokens.danger, fontSize: typo.caption, fontWeight: "800", marginTop: espacement.sm },

  etatVide: {
    backgroundColor: tokens.surface,
    borderRadius: rayon.lg,
    padding: espacement.xxl,
    alignItems: "center",
    ...ombreLegere,
  },
  etatVideIcone: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: tokens.primaireClair,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: espacement.lg,
  },
  etatVideTitre: { fontSize: typo.sousTitre, fontWeight: "700", color: tokens.texte, textAlign: "center" },
  etatVideTexte: {
    marginTop: espacement.sm,
    fontSize: typo.caption,
    color: tokens.texteSecondaire,
    lineHeight: 20,
    textAlign: "center",
  },

  chargement: { flex: 1, alignItems: "center", justifyContent: "center", gap: espacement.md },
  chargementTexte: { fontSize: typo.caption, color: tokens.texteSecondaire },

  badge: {
    alignSelf: "flex-start",
    borderRadius: rayon.pill,
    paddingHorizontal: espacement.md,
    paddingVertical: 6,
  },
  badgeTexte: { fontSize: typo.micro, fontWeight: "800", letterSpacing: 0.2 },

  champConteneur: { marginBottom: espacement.md },
  champLabel: { fontSize: typo.caption, fontWeight: "700", color: tokens.texteSecondaire, marginBottom: 7 },
  obligatoire: { color: tokens.primaire },
  champZone: { position: "relative", justifyContent: "center" },
  champMotDePasse: { paddingRight: 46 },
  oeilMotDePasse: {
    position: "absolute",
    right: 8,
    top: 0,
    bottom: 0,
    width: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  champ: {
    borderWidth: 1,
    borderColor: tokens.bordure,
    backgroundColor: tokens.surface,
    borderRadius: rayon.md,
    paddingHorizontal: espacement.lg,
    paddingVertical: 14,
    fontSize: typo.corps,
    color: tokens.texte,
    minHeight: 50,
  },
  champAide: { fontSize: typo.micro, color: tokens.texteDoux, marginTop: 5 },

  ligneInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: espacement.md,
    paddingVertical: 11,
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
});
