import { StyleSheet, Text, TextInput, View } from "react-native";
import { espacement, ombreLegere, rayon, tokens, typo } from "../constants/ui";

type Props = {
  label: string;
  valeur: string; // format "AAAA-MM-JJ"
  onChange: (valeur: string) => void;
  obligatoire?: boolean;
  dateMax?: Date;
  dateMin?: Date;
};

// Sur le web, un champ texte simple evite le native module du date picker.
// Le format est controlé par l'ecran d'inscription.
export default function ChampDate({ label, valeur, onChange, obligatoire }: Props) {
  return (
    <View style={styles.conteneur}>
      <Text style={styles.label}>{label}{obligatoire ? " *" : ""}</Text>
      <TextInput
        style={styles.champ}
        value={valeur}
        onChangeText={onChange}
        placeholder="AAAA-MM-JJ"
        placeholderTextColor={tokens.texteDoux}
        autoCapitalize="none"
        keyboardType="numbers-and-punctuation"
        maxLength={10}
        accessibilityLabel={label}
      />
      <Text style={styles.aide}>Format attendu : AAAA-MM-JJ</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { marginBottom: espacement.md },
  label: {
    fontSize: typo.caption,
    fontWeight: "700",
    color: tokens.texteSecondaire,
    marginBottom: 7,
  },
  champ: {
    borderWidth: 1,
    borderColor: tokens.bordure,
    backgroundColor: tokens.surface,
    borderRadius: rayon.md,
    paddingHorizontal: espacement.lg,
    paddingVertical: 14,
    minHeight: 50,
    fontSize: typo.corps,
    color: tokens.texte,
    ...ombreLegere,
  },
  aide: {
    marginTop: 6,
    fontSize: typo.caption,
    color: tokens.texteDoux,
  },
});
