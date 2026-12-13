import { Platform } from "react-native";
import { colors } from "./palette";

/**
 * Jetons d'interface partagés par tous les écrans.
 * Les couleurs historiques restent exposées dans `palette.ts` pour ne rien casser.
 */
export const tokens = {
  fond: "#FBF7F9",
  surface: colors.white,
  surfaceDouce: colors.blush50,
  texte: colors.wine900,
  texteSecondaire: "#6F5661",
  texteDoux: "#937C86",
  bordure: "#F0E1E8",
  primaire: colors.rose600,
  primaireVif: colors.rose500,
  primaireClair: colors.blush100,
  primaireTresClair: colors.blush50,
  accent: colors.wine700,
  succes: "#2F9E70",
  succesClair: "#E6F6EF",
  avertissement: "#D98924",
  avertissementClair: "#FFF3E2",
  danger: "#D92D4B",
  dangerClair: "#FDEBEE",
  info: "#4E7CB5",
  infoClair: "#EDF3FA",
  inverse: colors.white,
} as const;

export const espacement = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const rayon = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const typo = {
  micro: 10,
  legende: 11,
  caption: 12,
  corps: 14,
  sousTitre: 16,
  titre: 20,
  grandTitre: 26,
  hero: 32,
} as const;

export const ombre = {
  shadowColor: colors.wine900,
  shadowOffset: { width: 0, height: 5 },
  shadowOpacity: 0.07,
  shadowRadius: 14,
  elevation: 3,
} as const;

export const ombreLegere = {
  shadowColor: colors.wine900,
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.05,
  shadowRadius: 8,
  elevation: 2,
} as const;

/** Marge haute supplémentaire sur le web, où SafeAreaView ne pose aucun padding. */
export const margeHauteWeb = Platform.OS === "web" ? 16 : 0;
