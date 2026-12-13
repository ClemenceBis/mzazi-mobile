import { Link, useRouter } from "expo-router";
import { HeartPulse } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  BandeauErreur,
  Bouton,
  Carte,
  ChampTexte,
  Ecran,
  PastilleIcone,
} from "../components/ui/Communs";
import MzaziLogo from "../components/ui/MzaziLogo";
import { espacement, rayon, tokens, typo } from "../constants/ui";
import { loginPatiente } from "../lib/api";
import { enregistrerSession } from "../lib/storage";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");

  const seConnecter = async () => {
    if (!email || !password) {
      setErreur("Veuillez renseigner votre email et votre mot de passe.");
      return;
    }
    setEnCours(true);
    setErreur("");
    try {
      const data = await loginPatiente(email.trim().toLowerCase(), password);
      if (data.role !== "PATIENTE") {
        setErreur("Ce compte n'est pas un compte patiente.");
        return;
      }
      await enregistrerSession({ token: data.token, role: data.role, profil: data.profil });
      router.replace("/(tabs)/accueil");
    } catch (err: any) {
      setErreur(err.message || "Connexion impossible.");
    } finally {
      setEnCours(false);
    }
  };

  const formulaire = (
    <>
      <View style={styles.intro}>
        <MzaziLogo size={44} style={styles.logo} />
        <Text style={styles.titre}>Bon retour</Text>
        <Text style={styles.sousTitre}>Connectez-vous pour retrouver votre suivi de grossesse.</Text>
      </View>

      <Carte
        enfants={
          <>
            {erreur ? <BandeauErreur message={erreur} /> : null}

            <ChampTexte
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="vous@exemple.com"
            />

            <ChampTexte
              label="Mot de passe"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="••••••••"
            />

            <Bouton
              titre={enCours ? "Connexion…" : "Se connecter"}
              onPress={seConnecter}
              charge={enCours}
              style={styles.bouton}
            />
          </>
        }
      />

      <View style={styles.piedDePage}>
        <Text style={styles.piedTexte}>Pas encore de compte ?</Text>
        <Link href="/register" style={styles.lien}>Créer un compte</Link>
      </View>
    </>
  );

  return (
    <KeyboardAvoidingView style={styles.clavier} behavior="padding">
      <Ecran
        defiler={false}
        enfants={
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.contenuScroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {formulaire}
          </ScrollView>
        }
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  clavier: { flex: 1 },
  scroll: { flex: 1 },
  contenuScroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingTop: espacement.lg,
    paddingBottom: espacement.xl,
  },
  intro: {
    alignItems: "center",
    marginBottom: espacement.xxl,
  },
  logo: {
    marginBottom: espacement.md,
  },
  titre: {
    marginTop: espacement.lg,
    fontSize: typo.grandTitre,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: tokens.texte,
    textAlign: "center",
  },
  sousTitre: {
    marginTop: espacement.sm,
    fontSize: typo.corps,
    color: tokens.texteSecondaire,
    textAlign: "center",
    lineHeight: 20,
  },
  bouton: {
    marginTop: espacement.sm,
    borderRadius: rayon.md,
  },
  piedDePage: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: espacement.xs,
    marginTop: espacement.xl,
  },
  piedTexte: { color: tokens.texteDoux, fontSize: typo.corps },
  lien: { color: tokens.primaire, fontWeight: "800", fontSize: typo.corps },
});
