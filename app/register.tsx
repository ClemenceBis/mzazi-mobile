import { Link, useRouter } from "expo-router";
import { UserRound } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import ChampDate from "../components/ChampDate";
import {
  BandeauErreur,
  Bouton,
  Carte,
  ChampTexte,
  Ecran,
  PastilleIcone,
} from "../components/ui/Communs";
import MzaziLogo from "../components/ui/MzaziLogo";
import { espacement, margeHauteWeb, rayon, tokens, typo } from "../constants/ui";
import { loginPatiente, registerPatiente } from "../lib/api";
import { enregistrerSession } from "../lib/storage";

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");
  const [telephone, setTelephone] = useState("");
  const [adresse, setAdresse] = useState("");
  const [groupeSanguin, setGroupeSanguin] = useState("");
  const [etatCivil, setEtatCivil] = useState("");
  const [occupation, setOccupation] = useState("");
  const [nomPartenaire, setNomPartenaire] = useState("");
  const [taille, setTaille] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");

  const sInscrire = async () => {
    if (!email || !password || !nom || !prenom || !dateNaissance) {
      setErreur("Veuillez renseigner les champs obligatoires (*).");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateNaissance)) {
      setErreur("La date de naissance doit être au format AAAA-MM-JJ.");
      return;
    }

    // La saisie est en cm, l'API stocke la taille en mètres.
    const tailleEnMetres = taille.trim() ? Number(taille) / 100 : undefined;
    if (tailleEnMetres !== undefined && (!Number.isFinite(tailleEnMetres) || tailleEnMetres <= 0)) {
      setErreur("La taille doit être indiquée en centimètres (ex. 160).");
      return;
    }

    setEnCours(true);
    setErreur("");
    try {
      await registerPatiente({
        email: email.trim().toLowerCase(),
        password,
        nom,
        prenom,
        dateNaissance,
        telephone: telephone || undefined,
        adresse: adresse || undefined,
        groupeSanguin: groupeSanguin || undefined,
        etatCivil: etatCivil || undefined,
        occupation: occupation || undefined,
        nomPartenaire: nomPartenaire || undefined,
        taille: tailleEnMetres !== undefined ? String(tailleEnMetres) : undefined,
      });

      // Le backend renvoie déjà un token à l'inscription, mais on se reconnecte
      // pour récupérer le "profil" complet et standardisé, comme sur le web.
      const donneesConnexion = await loginPatiente(email.trim().toLowerCase(), password);
      await enregistrerSession({
        token: donneesConnexion.token,
        role: donneesConnexion.role,
        profil: donneesConnexion.profil,
      });
      router.replace("/(tabs)/accueil");
    } catch (err: any) {
      setErreur(err.message || "Inscription impossible.");
    } finally {
      setEnCours(false);
    }
  };

  const formulaire = (
    <>
      <View style={styles.intro}>
        <MzaziLogo size={44} style={styles.logo} />
        <Text style={styles.titre}>Créer votre compte</Text>
        <Text style={styles.sousTitre}>Ces informations aident votre médecin à personnaliser votre suivi.</Text>
      </View>

      <Carte
        enfants={
          <>
            {erreur ? <BandeauErreur message={erreur} /> : null}

            <ChampTexte label="Email" value={email} onChangeText={setEmail} placeholder="vous@exemple.com" obligatoire autoCapitalize="none" keyboardType="email-address" />
            <ChampTexte label="Mot de passe" value={password} onChangeText={setPassword} placeholder="••••••••" obligatoire secureTextEntry />
            <ChampTexte label="Nom" value={nom} onChangeText={setNom} placeholder="Nabintu" obligatoire />
            <ChampTexte label="Prénom" value={prenom} onChangeText={setPrenom} placeholder="Clémence" obligatoire />

            <ChampDate
              label="Date de naissance"
              valeur={dateNaissance}
              onChange={setDateNaissance}
              obligatoire
              dateMax={new Date()}
            />
          </>
        }
      />

      <Carte
        enfants={
          <>
            <Text style={styles.sectionTitre}>Informations complémentaires</Text>
            <ChampTexte label="Téléphone" value={telephone} onChangeText={setTelephone} placeholder="+243 ..." keyboardType="phone-pad" />
            <ChampTexte label="Adresse" value={adresse} onChangeText={setAdresse} placeholder="Quartier, avenue…" />
            <ChampTexte label="Groupe sanguin" value={groupeSanguin} onChangeText={setGroupeSanguin} placeholder="O+, A-, …" autoCapitalize="characters" />
            <ChampTexte label="État civil" value={etatCivil} onChangeText={setEtatCivil} placeholder="Mariée, célibataire…" />
            <ChampTexte label="Occupation" value={occupation} onChangeText={setOccupation} placeholder="Profession" />
            <ChampTexte label="Nom du partenaire" value={nomPartenaire} onChangeText={setNomPartenaire} placeholder="Optionnel" />
            <ChampTexte label="Taille (cm)" value={taille} onChangeText={setTaille} placeholder="160" keyboardType="numeric" />
          </>
        }
      />

      <Bouton
        titre={enCours ? "Création du compte…" : "Créer mon compte"}
        onPress={sInscrire}
        charge={enCours}
        style={styles.bouton}
      />

      <View style={styles.piedDePage}>
        <Text style={styles.piedTexte}>Déjà un compte ?</Text>
        <Link href="/login" style={styles.lien}>Se connecter</Link>
      </View>
    </>
  );

  return (
    <KeyboardAvoidingView
      style={styles.clavier}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      enabled={Platform.OS !== "web"}
    >
      <Ecran
        defiler={false}
        style={styles.ecran}
        contenuStyle={styles.contenuEcran}
        enfants={
          <ScrollView
            style={[styles.scroll, Platform.OS === "web" && ({ overflowY: "auto", touchAction: "pan-y" } as any)]}
            contentContainerStyle={styles.contenuScroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
          >
            {formulaire}
          </ScrollView>
        }
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  clavier: { flex: 1, minHeight: 0 },
  ecran: { flex: 1, minHeight: 0 },
  contenuEcran: { flex: 1, minHeight: 0, paddingTop: 0, paddingBottom: 0 },
  scroll: { flex: 1, minHeight: 0 },
  contenuScroll: {
    flexGrow: 1,
    paddingTop: espacement.lg + margeHauteWeb,
    paddingBottom: espacement.xxxl * 2,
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
  sectionTitre: {
    fontSize: typo.legende,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: tokens.primaire,
    marginBottom: espacement.md,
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
