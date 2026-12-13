import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import * as Haptics from "expo-haptics";
import {
  House,
  MessageCircleHeart,
  NotebookText,
  ShieldAlert,
  UserRound,
  type LucideIcon,
} from "lucide-react-native";
import { Platform, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { espacement, rayon, tokens, typo } from "../../constants/ui";

/**
 * La barre basse ne garde que les cinq destinations essentielles, comme dans
 * la plupart des applications mobiles. Les conseils, les rendez-vous et les
 * résultats restent accessibles en un geste depuis l'accueil ("Accès rapides").
 * Les écrans correspondants demeurent enregistrés dans le navigateur : on ne
 * filtre que l'affichage de la barre, pas la navigation elle-même.
 */
const ONGLETS: Record<string, { libelle: string; icone: LucideIcon }> = {
  accueil: { libelle: "Accueil", icone: House },
  carnet: { libelle: "Carnet", icone: NotebookText },
  symptomes: { libelle: "Symptômes", icone: ShieldAlert },
  chatbot: { libelle: "Chatbot", icone: MessageCircleHeart },
  profil: { libelle: "Profil", icone: UserRound },
};

const LIBELLES_COMPACTS: Record<string, string> = {
  symptomes: "Signes",
  chatbot: "Assistant",
};

export function BarreOnglets({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compact = width < 340;

  const routesVisibles = state.routes.filter((route) => route.name in ONGLETS);
  const routeCourante = state.routes[state.index];
  const nomActif = routeCourante && routeCourante.name in ONGLETS ? routeCourante.name : "accueil";

  return (
    <View style={[styles.barre, { paddingBottom: Math.max(insets.bottom, espacement.sm) }]}>
      {routesVisibles.map((route) => {
        const actif = route.name === nomActif;
        const options = descriptors[route.key]?.options;
        const configuration = ONGLETS[route.name];
        const Icone = configuration.icone;
        const libelle = compact
          ? LIBELLES_COMPACTS[route.name] ?? configuration.libelle
          : configuration.libelle;

        const presser = () => {
          const evenement = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (actif || evenement.defaultPrevented) return;
          if (Platform.OS !== "web") {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
          }
          navigation.navigate(route.name);
        };

        return (
          <TouchableOpacity
            key={route.key}
            style={styles.onglet}
            onPress={presser}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{ selected: actif }}
            accessibilityLabel={options?.title ?? libelle}
          >
            <View style={[styles.pastille, actif && styles.pastilleActive]}>
              <Icone
                color={actif ? tokens.primaire : tokens.texteDoux}
                size={compact ? 19 : 20}
                strokeWidth={actif ? 2.3 : 1.9}
              />
            </View>
            <Text
              style={[styles.libelle, actif && styles.libelleActif]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {libelle}
            </Text>
            <View style={[styles.indicateur, actif && styles.indicateurActif]} />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  barre: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: tokens.surface,
    borderTopWidth: 1,
    borderTopColor: tokens.bordure,
    paddingTop: 6,
    paddingHorizontal: 2,
    shadowColor: tokens.texte,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 12,
    zIndex: 10,
  },
  onglet: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 1,
  },
  pastille: {
    width: 36,
    height: 28,
    borderRadius: rayon.sm,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  pastilleActive: { backgroundColor: tokens.primaireClair },
  libelle: {
    fontSize: typo.micro + 0.5,
    fontWeight: "600",
    color: tokens.texteDoux,
    textAlign: "center",
    maxWidth: "100%",
  },
  libelleActif: { color: tokens.primaire, fontWeight: "800" },
  indicateur: {
    width: 8,
    height: 3,
    borderRadius: 2,
    backgroundColor: "transparent",
    marginTop: 3,
  },
  indicateurActif: { width: 18, backgroundColor: tokens.primaire },
});
