import { useRouter } from "expo-router";
import { BookOpen, CalendarDays, ChevronRight, FlaskConical, type LucideIcon } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { espacement, rayon, tokens, typo } from "../../constants/ui";

type RouteRaccourci = "/(tabs)/recommandations" | "/(tabs)/rendez-vous" | "/(tabs)/resultats";

type Raccourci = {
  route: RouteRaccourci;
  titre: string;
  description: string;
  icone: LucideIcon;
};

/**
 * Ces trois écrans ne figurent plus dans la barre d'onglets, trop dense.
 * Ils restent accessibles en un geste depuis l'accueil, sous forme de boutons.
 */
const RACCOURCIS: Raccourci[] = [
  {
    route: "/(tabs)/recommandations",
    titre: "Conseils prénataux",
    description: "Conseils adaptés à votre semaine de grossesse",
    icone: BookOpen,
  },
  {
    route: "/(tabs)/rendez-vous",
    titre: "Mes rendez-vous",
    description: "Les consultations planifiées avec votre médecin",
    icone: CalendarDays,
  },
  {
    route: "/(tabs)/resultats",
    titre: "Résultats d’examens",
    description: "Les comptes rendus transmis par votre médecin",
    icone: FlaskConical,
  },
];

export function AccesRapides() {
  const router = useRouter();

  return (
    <View style={styles.liste}>
      {RACCOURCIS.map(({ route, titre, description, icone: Icone }) => (
        <TouchableOpacity
          key={route}
          style={styles.raccourci}
          onPress={() => router.push(route)}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={`${titre}. ${description}`}
        >
          <View style={styles.pastille}>
            <Icone color={tokens.primaire} size={20} strokeWidth={2} />
          </View>
          <View style={styles.texte}>
            <Text style={styles.titre}>{titre}</Text>
            <Text style={styles.description}>{description}</Text>
          </View>
          <ChevronRight color={tokens.texteDoux} size={18} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  liste: { gap: espacement.sm },
  raccourci: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacement.md,
    backgroundColor: tokens.surface,
    borderRadius: rayon.md,
    padding: espacement.lg,
    borderWidth: 1,
    borderColor: tokens.bordure,
  },
  pastille: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: tokens.primaireClair,
    alignItems: "center",
    justifyContent: "center",
  },
  texte: { flex: 1, minWidth: 0, flexShrink: 1 },
  titre: { fontSize: typo.corps, fontWeight: "700", color: tokens.texte, lineHeight: 19 },
  description: { marginTop: 2, fontSize: typo.legende, color: tokens.texteDoux, lineHeight: 16 },
});
