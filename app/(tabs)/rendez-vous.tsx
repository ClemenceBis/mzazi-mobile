import { Link } from "expo-router";
import { BellRing, CalendarDays, CalendarX2, CheckCheck, Stethoscope } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  Badge,
  BandeauErreur,
  Carte,
  Chargement,
  Ecran,
  EnTete,
  EtatVide,
  PastilleIcone,
  Section,
} from "../../components/ui/Communs";
import { colors } from "../../constants/palette";
import { espacement, tokens, typo } from "../../constants/ui";
import { useRendezVousNotifications } from "../../hooks/use-rendez-vous-notifications";
import type { NotificationRdvAffichee } from "../../lib/notificationsRdv";
import { formaterDate } from "../../lib/grossesse";

function formaterDateRdv(dateRdv: string): string {
  const date = new Date(dateRdv);
  if (Number.isNaN(date.getTime())) return dateRdv;
  const dateFr = formaterDate(date);
  if (!dateRdv.includes("T") && !dateRdv.includes(" ")) return dateFr;
  return `${dateFr} à ${date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
}

function couleurStatut(statut: string): string {
  switch (statut.toUpperCase()) {
    case "CONFIRME":
    case "CONFIRMEE":
    case "VALIDE":
      return "#16a34a";
    case "EN_ATTENTE":
    case "PLANIFIE":
      return "#d97706";
    case "ANNULE":
    case "ANNULEE":
      return "#dc2626";
    default:
      return colors.rose500;
  }
}

function libellerStatut(statut: string): string {
  switch (statut.toUpperCase()) {
    case "CONFIRME":
    case "CONFIRMEE":
    case "VALIDE":
      return "Confirmé";
    case "EN_ATTENTE":
    case "PLANIFIE":
      return "En attente";
    case "ANNULE":
    case "ANNULEE":
      return "Annulé";
    case "TERMINE":
      return "Terminé";
    default:
      return statut;
  }
}

function LigneNotification({
  notification,
  onMarquerLue,
}: {
  notification: NotificationRdvAffichee;
  onMarquerLue: () => void;
}) {
  const important = notification.niveau === "important";

  return (
    <Carte
      compacte
      style={styles.carteNotification}
      enfants={
        <View style={styles.notificationRangee}>
          <PastilleIcone
            taille={40}
            fond={important ? tokens.avertissementClair : tokens.primaireClair}
            couleur={important ? tokens.avertissement : tokens.primaireVif}
            enfants={<BellRing color={important ? tokens.avertissement : tokens.primaireVif} size={18} />}
          />
          <View style={styles.contenuNotification}>
            <View style={styles.notificationEntete}>
              <Text style={styles.notificationTitre}>{notification.titre}</Text>
              {!notification.lu ? <Badge texte="Nouveau" couleur={tokens.primaireVif} /> : null}
            </View>
            <Text style={styles.notificationMessage}>{notification.message}</Text>
            <TouchableOpacity
              onPress={onMarquerLue}
              disabled={notification.lu}
              accessibilityRole="button"
              accessibilityLabel={notification.lu ? "Notification déjà lue" : "Marquer cette notification comme lue"}
            >
              <Text style={[styles.notificationAction, notification.lu && styles.notificationActionLue]}>
                {notification.lu ? "Lu" : "Marquer comme lu"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      }
    />
  );
}

export default function RendezVous() {
  const { rendezVous, notifications, nonLues, chargement, erreur, charger, marquerLues, marquerToutLu } =
    useRendezVousNotifications();

  const debutDuJour = new Date();
  debutDuJour.setHours(0, 0, 0, 0);
  const aVenir = rendezVous.filter((rdv) => {
    const date = new Date(rdv.dateRdv);
    return !Number.isNaN(date.getTime()) && date >= debutDuJour;
  });

  if (chargement) {
    return <Ecran defiler={false} enfants={<Chargement />} />;
  }

  const contenu = erreur ? (
    <BandeauErreur message={erreur} onReessayer={charger} />
  ) : aVenir.length === 0 ? (
    <EtatVide
      titre="Aucun rendez-vous à venir"
      texte="Dès qu’une consultation est planifiée, elle apparaîtra ici. Vous pouvez lier un médecin depuis l’accueil."
      icone={<CalendarX2 color={tokens.primaireVif} size={30} />}
      action={
        <Link href="/(tabs)/accueil" style={styles.lien}>
          Lier un médecin depuis l’accueil →
        </Link>
      }
    />
  ) : (
    <View style={styles.liste}>
      {aVenir.map((rdv) => (
        <Carte
          key={rdv.id}
          style={styles.carteRdv}
          enfants={
            <>
              <View style={styles.dateRangee}>
                <PastilleIcone
                  enfants={<CalendarDays color={tokens.primaireVif} size={21} strokeWidth={2} />}
                  fond={tokens.primaireClair}
                  couleur={tokens.primaireVif}
                  taille={46}
                />
                <Text style={styles.date}>{formaterDateRdv(rdv.dateRdv)}</Text>
              </View>

              <Text style={styles.motif}>{rdv.motif}</Text>

              <View style={styles.piedCarte}>
                <View style={styles.medecinRangee}>
                  <Stethoscope color={tokens.accent} size={16} />
                  <Text style={styles.medecin}>{rdv.medecinNom}</Text>
                </View>
                <View style={styles.badgeConteneur}>
                  <Badge texte={libellerStatut(rdv.statut)} couleur={couleurStatut(rdv.statut)} plein />
                </View>
              </View>
            </>
          }
        />
      ))}
    </View>
  );

  return (
    <Ecran
      enfants={
        <>
          <EnTete
            titre="Mes rendez-vous"
            sousTitre="Vos consultations prénatales à venir, planifiées avec votre médecin."
            icone={<CalendarDays color={tokens.primaireVif} size={20} />}
          />

          {!erreur && notifications.length > 0 ? (
            <Section
              titre="Rappels de rendez-vous"
              sousTitre="Les notifications liées à vos prochaines consultations."
              icone={
                <PastilleIcone
                  taille={34}
                  fond={nonLues > 0 ? tokens.primaireClair : tokens.surfaceDouce}
                  enfants={
                    <BellRing color={nonLues > 0 ? tokens.primaireVif : tokens.texteDoux} size={18} />
                  }
                />
              }
              action={
                nonLues > 0 ? (
                  <TouchableOpacity onPress={marquerToutLu} accessibilityRole="button">
                    <View style={styles.actionToutLu}>
                      <CheckCheck color={tokens.primaire} size={14} />
                      <Text style={styles.texteToutLu}>Tout lu</Text>
                    </View>
                  </TouchableOpacity>
                ) : undefined
              }
              enfants={
                <View style={styles.listeNotifications}>
                  {notifications.map((notification) => (
                    <LigneNotification
                      key={notification.id}
                      notification={notification}
                      onMarquerLue={() => marquerLues([notification.id])}
                    />
                  ))}
                </View>
              }
            />
          ) : null}

          {contenu}
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  liste: { gap: espacement.sm },
  carteRdv: { marginBottom: 0 },
  dateRangee: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacement.md,
    minWidth: 0,
    marginBottom: espacement.lg,
  },
  date: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    fontSize: typo.sousTitre,
    fontWeight: "800",
    color: tokens.texte,
    textTransform: "capitalize",
  },
  motif: {
    flexShrink: 1,
    fontSize: typo.corps,
    color: tokens.texteSecondaire,
    lineHeight: 21,
  },
  piedCarte: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: espacement.md,
    marginTop: espacement.lg,
    paddingTop: espacement.md,
    borderTopWidth: 1,
    borderTopColor: tokens.bordure,
  },
  medecinRangee: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: espacement.sm,
  },
  medecin: { flexShrink: 1, fontSize: typo.caption, color: tokens.texteSecondaire },
  badgeConteneur: { alignSelf: "center", flexShrink: 0, maxWidth: "55%" },
  lien: {
    marginTop: espacement.lg,
    paddingHorizontal: espacement.lg,
    paddingVertical: espacement.sm,
    color: tokens.primaire,
    fontSize: typo.corps,
    fontWeight: "800",
  },

  // Rappels / notifications de rendez-vous
  listeNotifications: { gap: espacement.sm },
  carteNotification: { marginBottom: 0 },
  notificationRangee: { flexDirection: "row", alignItems: "flex-start", gap: espacement.md },
  contenuNotification: { flex: 1, minWidth: 0 },
  notificationEntete: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: espacement.sm,
  },
  notificationTitre: {
    flex: 1,
    minWidth: 0,
    fontSize: typo.corps,
    fontWeight: "800",
    color: tokens.texte,
    lineHeight: 19,
  },
  notificationMessage: {
    marginTop: espacement.xs,
    fontSize: typo.caption,
    color: tokens.texteSecondaire,
    lineHeight: 18,
  },
  notificationAction: {
    marginTop: espacement.sm,
    fontSize: typo.legende,
    fontWeight: "800",
    color: tokens.primaire,
  },
  notificationActionLue: { color: tokens.texteDoux, fontWeight: "600" },
  actionToutLu: { flexDirection: "row", alignItems: "center", gap: 4 },
  texteToutLu: { fontSize: typo.legende, fontWeight: "800", color: tokens.primaire },
});
