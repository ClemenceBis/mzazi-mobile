import { useRouter } from "expo-router";
import { MessageCircleHeart, Send, ShieldAlert } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Chargement, Ecran, EtatVide, PastilleIcone } from "../../components/ui/Communs";
import { espacement, margeHauteWeb, ombreLegere, rayon, tokens, typo } from "../../constants/ui";
import { envoyerMessageChatbot, getHistoriqueChatbot, type MessageChatbot } from "../../lib/api";

const PHRASE_REDIRECTION = "Signalez ces signes";

// Sépare la phrase de redirection vers le système expert du reste de la
// réponse afin de l'afficher en gras, dans son propre paragraphe.
function separerConseil(message: MessageChatbot) {
  const contenu = message.contenu ?? "";
  if (message.role !== "ASSISTANT" || message.redirection !== "symptomes") {
    return { principal: contenu, conseil: "" };
  }
  const index = contenu.lastIndexOf(PHRASE_REDIRECTION);
  if (index <= 0) return { principal: contenu, conseil: "" };
  return {
    principal: contenu.slice(0, index).trim(),
    conseil: contenu.slice(index).trim(),
  };
}

function Bulle({ message }: { message: MessageChatbot }) {
  const estUtilisatrice = message.role === "UTILISATRICE";
  const { principal, conseil } = separerConseil(message);
  return (
    <View style={[styles.rangeeBulle, estUtilisatrice ? styles.rangeeDroite : styles.rangeeGauche]}>
      <View style={[styles.bulle, estUtilisatrice ? styles.bulleUtilisatrice : styles.bulleAssistant]}>
        <Text style={[styles.texteBulle, estUtilisatrice ? styles.texteBulleUtilisatrice : styles.texteBulleAssistant]}>
          {principal}
        </Text>
        {conseil ? (
          <Text style={[styles.texteBulle, styles.texteBulleAssistant, styles.conseilRedirection]}>
            {conseil}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const SUGGESTIONS = [
  "Que manger pendant la grossesse ?",
  "Quels aliments éviter ?",
  "J'ai des nausées, que faire ?",
  "Quels sont les signes d'alerte ?",
];

export default function Chatbot() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<MessageChatbot[]>([]);
  const [texte, setTexte] = useState("");
  const [chargement, setChargement] = useState(true);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [redirectionSymptomes, setRedirectionSymptomes] = useState(false);
  const listeRef = useRef<FlatList<MessageChatbot>>(null);

  useEffect(() => {
    getHistoriqueChatbot()
      .then(setMessages)
      .catch(() => setMessages([]))
      .finally(() => setChargement(false));
  }, []);

  const envoyer = async (contenuPasse?: unknown) => {
    const contenu = (typeof contenuPasse === "string" ? contenuPasse : texte).trim();
    if (!contenu || envoiEnCours) return;

    setTexte("");
    setEnvoiEnCours(true);

    const messageTemporaire: MessageChatbot = {
      id: `temp-${Date.now()}`,
      patienteId: "",
      role: "UTILISATRICE",
      contenu,
      createdAt: new Date().toISOString(),
    };
    setMessages((old) => [...old, messageTemporaire]);

    try {
      const reponse = await envoyerMessageChatbot(contenu);
      setMessages((old) => [...old, reponse]);
      if (reponse.redirection === "symptomes") setRedirectionSymptomes(true);
    } catch {
      setMessages((old) => [
        ...old,
        {
          id: `erreur-${Date.now()}`,
          patienteId: "",
          role: "ASSISTANT",
          contenu: "Désolé, une erreur est survenue. Veuillez réessayer.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setEnvoiEnCours(false);
      setTimeout(() => listeRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  if (chargement) {
    return (
      <Ecran defiler={false} enfants={<Chargement />} />
    );
  }

  const conversation = messages.length === 0 ? (
    <View style={styles.videCentre}>
      <EtatVide
        titre="Bienvenue dans votre assistant grossesse"
        texte="Je réponds à vos questions générales sur la grossesse, l’alimentation, le suivi et le bien-être, à partir de recommandations validées (OMS, PNNS). Je ne réalise pas de diagnostic : pour un symptôme inquiétant, utilisez l’onglet « Symptômes » ou contactez un professionnel de santé."
        icone={<MessageCircleHeart color={tokens.primaireVif} size={32} />}
        action={
          <View style={styles.suggestions}>
            {SUGGESTIONS.map((question) => (
              <TouchableOpacity
                key={question}
                style={styles.suggestion}
                onPress={() => envoyer(question)}
                activeOpacity={0.8}
              >
                <Text style={styles.suggestionTexte}>{question}</Text>
              </TouchableOpacity>
            ))}
          </View>
        }
      />
    </View>
  ) : (
    <FlatList
      ref={listeRef}
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <Bulle message={item} />}
      style={styles.liste}
      contentContainerStyle={styles.listeContenu}
      onContentSizeChange={() => listeRef.current?.scrollToEnd({ animated: false })}
      keyboardShouldPersistTaps="handled"
    />
  );

  return (
    <Ecran
      defiler={false}
      contenuStyle={styles.contenu}
      enfants={
        <KeyboardAvoidingView
          style={styles.conteneur}
          behavior={Platform.OS === "ios" || Platform.OS === "web" ? "padding" : undefined}
        >
          <View style={styles.entete}>
            <PastilleIcone
              fond={tokens.primaireClair}
              couleur={tokens.primaire}
              taille={40}
              enfants={<MessageCircleHeart color={tokens.primaire} size={20} />}
            />
            <View style={styles.enteteTexte}>
              <Text style={styles.enteteTitre}>Assistant grossesse</Text>
              <Text style={styles.enteteSousTitre}>Conseils validés (OMS, PNNS) — pas de diagnostic</Text>
            </View>
          </View>

          {redirectionSymptomes ? (
            <TouchableOpacity
              style={styles.banniere}
              onPress={() => router.push("/(tabs)/symptomes")}
              activeOpacity={0.75}
            >
              <ShieldAlert color={tokens.primaire} size={18} />
              <Text style={styles.banniereTexte}>Voir la liste des symptômes à signaler →</Text>
            </TouchableOpacity>
          ) : null}

          {conversation}

          <View style={[styles.barreSaisie, { paddingBottom: Math.max(insets.bottom, espacement.md) }]}>
            <TextInput
              style={styles.champSaisie}
              value={texte}
              onChangeText={setTexte}
              placeholder="Écrivez votre message…"
              placeholderTextColor={tokens.texteDoux}
              multiline
              onSubmitEditing={envoyer}
            />
            <TouchableOpacity
              style={[styles.boutonEnvoyer, (!texte.trim() || envoiEnCours) && styles.boutonEnvoyerDesactive]}
              onPress={envoyer}
              disabled={envoiEnCours || !texte.trim()}
              activeOpacity={0.85}
            >
              <Send color={tokens.inverse} size={19} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      }
    />
  );
}

const styles = StyleSheet.create({
  contenu: { flex: 1, paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0 },
  conteneur: { flex: 1, backgroundColor: tokens.fond, paddingTop: margeHauteWeb },

  entete: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacement.md,
    paddingHorizontal: espacement.xl,
    paddingBottom: espacement.lg,
    backgroundColor: tokens.surface,
    borderBottomWidth: 1,
    borderBottomColor: tokens.bordure,
  },
  enteteTexte: { flex: 1, flexShrink: 1 },
  enteteTitre: { fontSize: typo.sousTitre, fontWeight: "800", color: tokens.texte },
  enteteSousTitre: { marginTop: 2, fontSize: typo.legende, color: tokens.texteSecondaire },

  banniere: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacement.md,
    marginHorizontal: espacement.xl,
    marginTop: espacement.md,
    backgroundColor: tokens.primaireClair,
    borderRadius: rayon.md,
    padding: espacement.lg,
  },
  banniereTexte: { flex: 1, flexShrink: 1, fontSize: typo.caption, fontWeight: "800", color: tokens.primaire },

  videCentre: { flex: 1, justifyContent: "center", paddingHorizontal: espacement.xl },
  suggestions: { width: "100%", marginTop: espacement.xl, gap: espacement.sm },
  suggestion: {
    borderWidth: 1,
    borderColor: tokens.bordure,
    backgroundColor: tokens.surface,
    borderRadius: rayon.lg,
    paddingHorizontal: espacement.lg,
    paddingVertical: espacement.md,
  },
  suggestionTexte: { fontSize: typo.caption, fontWeight: "700", color: tokens.primaire },

  liste: { flex: 1 },
  listeContenu: {
    paddingHorizontal: espacement.xl,
    paddingVertical: espacement.lg,
    gap: espacement.xs,
  },
  rangeeBulle: { flexDirection: "row", marginVertical: espacement.xs },
  rangeeDroite: { justifyContent: "flex-end" },
  rangeeGauche: { justifyContent: "flex-start" },
  bulle: {
    maxWidth: "82%",
    borderRadius: rayon.lg,
    paddingHorizontal: espacement.lg,
    paddingVertical: espacement.md,
    ...ombreLegere,
  },
  bulleUtilisatrice: {
    backgroundColor: tokens.primaire,
    borderBottomRightRadius: rayon.sm,
  },
  bulleAssistant: {
    backgroundColor: tokens.surface,
    borderWidth: 1,
    borderColor: tokens.bordure,
    borderBottomLeftRadius: rayon.sm,
  },
  texteBulle: { flexShrink: 1, fontSize: typo.corps, lineHeight: 21 },
  texteBulleUtilisatrice: { color: tokens.inverse },
  texteBulleAssistant: { color: tokens.texte },
  conseilRedirection: { marginTop: espacement.sm, fontWeight: "800" },

  barreSaisie: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: espacement.md,
    paddingHorizontal: espacement.xl,
    paddingTop: espacement.md,
    backgroundColor: tokens.surface,
    borderTopWidth: 1,
    borderTopColor: tokens.bordure,
  },
  champSaisie: {
    flex: 1,
    borderWidth: 1,
    borderColor: tokens.bordure,
    backgroundColor: tokens.surfaceDouce,
    borderRadius: rayon.lg,
    paddingHorizontal: espacement.lg,
    paddingVertical: espacement.md,
    fontSize: typo.corps,
    color: tokens.texte,
    maxHeight: 110,
    textAlignVertical: "top",
  },
  boutonEnvoyer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: tokens.primaire,
    alignItems: "center",
    justifyContent: "center",
  },
  boutonEnvoyerDesactive: { backgroundColor: tokens.bordure },
});
