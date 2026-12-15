import DateTimePicker from "@react-native-community/datetimepicker";
import type { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Modal, Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { espacement, ombre, ombreLegere, rayon, tokens, typo } from "../constants/ui";
import { Bouton } from "./ui/Communs";

type Props = {
  label: string;
  valeur: string; // format "AAAA-MM-JJ", vide si non renseigné
  onChange: (valeur: string) => void;
  obligatoire?: boolean;
  dateMax?: Date;
  dateMin?: Date;
};

function versDate(valeur: string): Date {
  if (!valeur) return new Date();
  const [a, m, j] = valeur.split("-").map(Number);
  return new Date(a, (m || 1) - 1, j || 1);
}

function versChaine(date: Date): string {
  const a = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const j = String(date.getDate()).padStart(2, "0");
  return `${a}-${m}-${j}`;
}

export default function ChampDate({ label, valeur, onChange, obligatoire, dateMax, dateMin }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [valeurTemporaire, setValeurTemporaire] = useState<Date>(versDate(valeur));

  const texteAffiche = valeur
    ? versDate(valeur).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })
    : "Sélectionner une date";

  // --- Version web : input HTML natif (le picker natif RN ne fonctionne pas sur web) ---
  if (Platform.OS === "web") {
    return (
      <View style={styles.conteneur}>
        <Text style={styles.label}>{label}{obligatoire && " *"}</Text>
        {/* @ts-ignore : élément HTML natif, valide seulement en web via react-native-web */}
        <input
          type="date"
          value={valeur}
          onChange={(e: any) => onChange(e.target.value)}
          max={dateMax ? versChaine(dateMax) : undefined}
          min={dateMin ? versChaine(dateMin) : undefined}
          style={{
            border: `1px solid ${tokens.bordure}`,
            backgroundColor: tokens.surface,
            borderRadius: rayon.md,
            padding: "14px 16px",
            fontSize: typo.corps,
            color: tokens.texte,
            fontFamily: "inherit",
            width: "100%",
            boxSizing: "border-box",
          }}
        />
      </View>
    );
  }

  const ouvrir = () => {
    setValeurTemporaire(versDate(valeur));
    setOuvert(true);
  };

  // --- Android : le picker natif se ferme tout seul après le choix ---
  const onChangementAndroid = (event: DateTimePickerEvent, date?: Date) => {
    setOuvert(false);
    if (event.type === "set" && date) onChange(versChaine(date));
  };

  return (
    <View style={styles.conteneur}>
      <Text style={styles.label}>{label}{obligatoire && " *"}</Text>
      <TouchableOpacity style={styles.champ} onPress={ouvrir} accessibilityRole="button">
        <Text style={valeur ? styles.texte : styles.placeholder}>{texteAffiche}</Text>
      </TouchableOpacity>

      {ouvert && Platform.OS === "android" && (
        <DateTimePicker
          value={valeurTemporaire}
          mode="date"
          display="default"
          onChange={onChangementAndroid}
          maximumDate={dateMax}
          minimumDate={dateMin}
        />
      )}

      {Platform.OS === "ios" && (
        <Modal visible={ouvert} transparent animationType="slide">
          <Pressable style={styles.fond} onPress={() => setOuvert(false)}>
            <Pressable style={styles.feuille}>
              <View style={styles.poignee} />
              <DateTimePicker
                value={valeurTemporaire}
                mode="date"
                display="spinner"
                onChange={(_, date) => date && setValeurTemporaire(date)}
                maximumDate={dateMax}
                minimumDate={dateMin}
              />
              <Bouton
                titre="Valider"
                onPress={() => {
                  onChange(versChaine(valeurTemporaire));
                  setOuvert(false);
                }}
                style={styles.boutonValider}
              />
            </Pressable>
          </Pressable>
        </Modal>
      )}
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
    justifyContent: "center",
    ...ombreLegere,
  },
  texte: { fontSize: typo.corps, color: tokens.texte },
  placeholder: { fontSize: typo.corps, color: tokens.texteDoux },
  fond: { flex: 1, backgroundColor: "rgba(58, 26, 36, 0.45)", justifyContent: "flex-end" },
  feuille: {
    backgroundColor: tokens.surface,
    borderTopLeftRadius: rayon.xl,
    borderTopRightRadius: rayon.xl,
    padding: espacement.xl,
    paddingBottom: espacement.xxxl,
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
  boutonValider: {
    marginTop: espacement.md,
    borderRadius: rayon.md,
  },
});
