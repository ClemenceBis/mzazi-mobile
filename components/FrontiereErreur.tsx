import { useRouter } from "expo-router";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Bouton, Ecran } from "./ui/Communs";
import { espacement, tokens, typo } from "../constants/ui";

type Props = { children: React.ReactNode };
type Etat = { erreur: Error | null };

class FrontiereInterne extends React.Component<
  Props & { reinitialiser: () => void },
  Etat
> {
  state: Etat = { erreur: null };

  static getDerivedStateFromError(erreur: Error): Etat {
    return { erreur };
  }

  render() {
    if (!this.state.erreur) return this.props.children;

    return (
      <Ecran
        enfants={
          <ScrollView contentContainerStyle={styles.contenu}>
            <Text style={styles.titre}>Une erreur est survenue</Text>
            <Text style={styles.message}>
              {this.state.erreur.message || "Erreur inconnue"}
            </Text>
            <Bouton
              titre="Recharger l'application"
              onPress={() => {
                this.setState({ erreur: null });
                this.props.reinitialiser();
              }}
              style={styles.bouton}
            />
          </ScrollView>
        }
      />
    );
  }
}

/** Affiche un message lisible au lieu d'un ecran blanc si une route plante. */
export default function FrontiereErreur({ children }: Props) {
  const router = useRouter();
  return (
    <FrontiereInterne reinitialiser={() => router.replace("/")}>
      {children}
    </FrontiereInterne>
  );
}

const styles = StyleSheet.create({
  contenu: {
    flexGrow: 1,
    justifyContent: "center",
    padding: espacement.xl,
  },
  titre: {
    fontSize: typo.titre,
    fontWeight: "800",
    color: tokens.texte,
    textAlign: "center",
    marginBottom: espacement.md,
  },
  message: {
    fontSize: typo.corps,
    color: tokens.texteSecondaire,
    textAlign: "center",
    marginBottom: espacement.xl,
  },
  bouton: { marginBottom: espacement.sm },
});
