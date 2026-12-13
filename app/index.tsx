import { Image } from "expo-image";
import { useRouter } from "expo-router";
import {
  AlertTriangle,
  BellRing,
  FileCheck2,
  HeartPulse,
  MessageCircleHeart,
  type LucideIcon,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { Bouton, Chargement, Ecran, PastilleIcone } from "../components/ui/Communs";
import MzaziLogo from "../components/ui/MzaziLogo";
import { espacement, ombre, ombreLegere, rayon, tokens, typo } from "../constants/ui";
import { lireSession } from "../lib/storage";

const DUREE_AUTO_PLAY = 4000; // ms entre chaque slide

type Slide = {
  id: string;
  Icone: LucideIcon;
  titre: string;
  texte: string;
};

const SLIDES: Slide[] = [
  {
    id: "1",
    Icone: HeartPulse,
    titre: "Suivez votre grossesse, étape par étape",
    texte: "Un carnet de suivi numérique toujours accessible, avec l'historique de toutes vos consultations prénatales.",
  },
  {
    id: "2",
    Icone: FileCheck2,
    titre: "Vos résultats en un clic",
    texte: "Consultez les résultats de vos examens de laboratoire et d'échographie dès qu'ils sont transmis par votre médecin.",
  },
  {
    id: "3",
    Icone: AlertTriangle,
    titre: "Signalez vos symptômes",
    texte: "Renseignez ce que vous ressentez et recevez une évaluation du niveau d'alerte, transmise aussi à votre professionnel de santé.",
  },
  {
    id: "4",
    Icone: MessageCircleHeart,
    titre: "Un assistant à votre écoute",
    texte: "Posez vos questions à tout moment à notre chatbot, basé sur des connaissances médicales validées.",
  },
  {
    id: "5",
    Icone: BellRing,
    titre: "Ne manquez plus un rendez-vous",
    texte: "Recevez des rappels pour vos consultations prénatales, au bon moment.",
  },
];

function Pastille({ Icone }: { Icone: LucideIcon }) {
  return (
    <View style={styles.halo}>
      <PastilleIcone
        fond={tokens.primaireClair}
        couleur={tokens.primaireVif}
        taille={116}
        enfants={<Icone color={tokens.primaireVif} size={58} strokeWidth={1.6} />}
      />
    </View>
  );
}

function Puces({ total, index }: { total: number; index: number }) {
  return (
    <View style={styles.puces}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={[styles.puce, i === index && styles.puceActive]} />
      ))}
    </View>
  );
}

export default function Onboarding() {
  const router = useRouter();
  // La largeur est observée en direct : rotation, redimensionnement et web restent synchronisés.
  const { width } = useWindowDimensions();
  const listeRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);
  const [autoPlayActif, setAutoPlayActif] = useState(true);
  const [verificationSession, setVerificationSession] = useState(true);
  const dernier = index === SLIDES.length - 1;

  // Une patiente déjà connectée n'a pas besoin de revoir l'onboarding.
  useEffect(() => {
    let actif = true;
    lireSession()
      .then((session) => {
        if (actif && session?.token) router.replace("/(tabs)/accueil");
      })
      .catch(() => undefined)
      .finally(() => {
        if (actif) setVerificationSession(false);
      });
    return () => {
      actif = false;
    };
  }, [router]);

  useEffect(() => {
    if (!autoPlayActif) return;

    const minuteur = setInterval(() => {
      setIndex((actuel) => {
        const prochain = actuel === SLIDES.length - 1 ? 0 : actuel + 1;
        listeRef.current?.scrollToOffset({ offset: width * prochain, animated: true });
        return prochain;
      });
    }, DUREE_AUTO_PLAY);

    return () => clearInterval(minuteur);
  }, [autoPlayActif, width]);

  const suivant = () => {
    setAutoPlayActif(false);
    if (dernier) {
      router.replace("/login");
      return;
    }
    const prochain = index + 1;
    listeRef.current?.scrollToOffset({ offset: width * prochain, animated: true });
    setIndex(prochain);
  };

  const passer = () => {
    setAutoPlayActif(false);
    router.replace("/login");
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nouvelIndex = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndex(nouvelIndex);
  };

  const onGlissementManuel = () => setAutoPlayActif(false);

  if (verificationSession) {
    return (
      <Ecran defiler={false} enfants={<Chargement texte="Préparation de votre espace…" />} />
    );
  }

  const contenu = (
    <>
      <View style={styles.haut}>
        <MzaziLogo size={34} />
        {!dernier ? (
          <TouchableOpacity style={styles.passer} onPress={passer} accessibilityRole="button">
            <Text style={styles.passerTexte}>Passer</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 72 }} />
        )}
      </View>

      <View style={styles.heroWrap}>
        <Image
          source={require("../assets/images/hero-maternite.png")}
          style={styles.hero}
          contentFit="cover"
          contentPosition="top center"
          transition={200}
        />
        <View style={styles.heroVoile} />
      </View>

      <FlatList
        ref={listeRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={styles.liste}
        onMomentumScrollEnd={onScrollEnd}
        onScrollBeginDrag={onGlissementManuel}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <Pastille Icone={item.Icone} />
            <Text style={styles.titre}>{item.titre}</Text>
            <Text style={styles.texte}>{item.texte}</Text>
          </View>
        )}
      />

      <View style={styles.bas}>
        <Puces total={SLIDES.length} index={index} />
        <Bouton
          titre={dernier ? "Commencer" : "Suivant"}
          onPress={suivant}
          style={styles.bouton}
        />
      </View>
    </>
  );

  return <Ecran defiler={false} contenuStyle={styles.contenu} enfants={contenu} />;
}

const styles = StyleSheet.create({
  contenu: {
    // La FlatList doit occuper toute la largeur pour que la pagination reste exacte.
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  haut: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: espacement.xl,
  },
  heroWrap: {
    marginHorizontal: espacement.xl,
    marginBottom: espacement.md,
    borderRadius: rayon.xl,
    overflow: "hidden",
    
  },
  hero: {
    width: "80%",
    height: 220,
  },
  heroVoile: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(251,247,249,0.08)",
  },
  passer: {
    paddingHorizontal: espacement.md,
    paddingVertical: espacement.sm,
    borderRadius: rayon.pill,
    backgroundColor: tokens.surface,
    borderWidth: 1,
    borderColor: tokens.bordure,
  },
  passerTexte: {
    color: tokens.primaire,
    fontSize: typo.caption,
    fontWeight: "700",
  },
  liste: { flex: 1 },
  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: espacement.xxl + espacement.sm,
    paddingBottom: espacement.lg,
  },
  halo: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: tokens.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: espacement.xxl,
    ...ombre,
  },
  titre: {
    fontSize: typo.grandTitre,
    fontWeight: "800",
    letterSpacing: -0.4,
    lineHeight: 31,
    color: tokens.texte,
    textAlign: "center",
    marginBottom: espacement.md,
  },
  texte: {
    fontSize: typo.corps,
    color: tokens.texteSecondaire,
    textAlign: "center",
    lineHeight: 22,
  },
  bas: {
    paddingHorizontal: espacement.xl,
    paddingBottom: espacement.xxxl,
    alignItems: "center",
  },
  puces: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacement.sm,
    marginBottom: espacement.xl,
  },
  puce: {
    width: 7,
    height: 7,
    borderRadius: rayon.pill,
    backgroundColor: tokens.bordure,
  },
  puceActive: {
    width: 24,
    backgroundColor: tokens.primaireVif,
  },
  bouton: {
    width: "100%",
    minHeight: 54,
    borderRadius: rayon.pill,
    ...ombreLegere,
  },
});
