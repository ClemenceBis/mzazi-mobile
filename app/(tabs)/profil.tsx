import { useRouter } from "expo-router";
import { LogOut, UserRound } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  BandeauErreur,
  Bouton,
  Carte,
  Chargement,
  Ecran,
  LigneInfo,
  PastilleIcone,
  Section,
} from "../../components/ui/Communs";
import { espacement, tokens, typo } from "../../constants/ui";
import { formaterDate } from "../../lib/grossesse";
import { calculerAge, formaterTaille } from "../../lib/patiente";
import { lireSession, supprimerSession } from "../../lib/storage";

type ProfilPatient = {
  nom: string;
  prenom: string;
  dateNaissance: string;
  telephone?: string | null;
  adresse?: string | null;
  groupeSanguin?: string | null;
  etatCivil?: string | null;
  occupation?: string | null;
  nomPartenaire?: string | null;
  taille?: number | null;
};

export default function Profil() {
  const router = useRouter();
  const [profil, setProfil] = useState<ProfilPatient | null>(null);
  const [chargement, setChargement] = useState(true);
  const [deconnexionEnCours, setDeconnexionEnCours] = useState(false);

  useEffect(() => {
    (async () => {
      const session = await lireSession();
      setProfil(session?.profil ?? null);
      setChargement(false);
    })();
  }, []);

  const seDeconnecter = async () => {
    setDeconnexionEnCours(true);
    await supprimerSession();
    router.replace("/login");
  };

  if (chargement) {
    return (
      <Ecran defiler={false} enfants={<Chargement />} />
    );
  }

  if (!profil) {
    return (
      <Ecran defiler={false} enfants={<BandeauErreur message="Impossible de charger votre profil." />} />
    );
  }

  const initiales = `${profil.prenom?.[0] ?? ""}${profil.nom?.[0] ?? ""}`.toUpperCase();
  const age = calculerAge(profil.dateNaissance);

  return (
    <Ecran
      enfants={
        <>
          <View style={styles.entete}>
            <PastilleIcone
              fond={tokens.primaireVif}
              couleur={tokens.inverse}
              taille={76}
              enfants={<Text style={styles.avatarTexte}>{initiales}</Text>}
            />
            <Text style={styles.nom}>
              {profil.prenom} {profil.nom}
            </Text>
            <Text style={styles.sousInfo}>{age} ans</Text>
          </View>

          <Section
            titre="Informations personnelles"
            icone={<UserRound color={tokens.primaire} size={16} />}
            enfants={
              <Carte
                enfants={
                  <>
                    <LigneInfo label="Date de naissance" valeur={formaterDate(profil.dateNaissance)} />
                    <LigneInfo label="Téléphone" valeur={profil.telephone} />
                    <LigneInfo label="Adresse" valeur={profil.adresse} />
                    <LigneInfo label="Groupe sanguin" valeur={profil.groupeSanguin} />
                    <LigneInfo label="État civil" valeur={profil.etatCivil} />
                    <LigneInfo label="Occupation" valeur={profil.occupation} />
                    <LigneInfo label="Partenaire" valeur={profil.nomPartenaire} />
                    <LigneInfo label="Taille" valeur={formaterTaille(profil.taille)} />
                  </>
                }
              />
            }
          />

          <Bouton
            titre={deconnexionEnCours ? "Déconnexion…" : "Se déconnecter"}
            onPress={seDeconnecter}
            variante="danger"
            icone={<LogOut color={tokens.danger} size={18} />}
            charge={deconnexionEnCours}
            style={styles.boutonDeconnexion}
          />
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  entete: { alignItems: "center", marginBottom: espacement.xxl },
  avatarTexte: { fontSize: typo.grandTitre, fontWeight: "800", color: tokens.inverse },
  nom: {
    marginTop: espacement.lg,
    fontSize: typo.titre,
    fontWeight: "800",
    color: tokens.texte,
    textAlign: "center",
  },
  sousInfo: { marginTop: espacement.xs, fontSize: typo.caption, color: tokens.texteSecondaire },
  boutonDeconnexion: { marginTop: espacement.sm },
});
