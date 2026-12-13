import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { getMesRendezVous, type RendezVous } from "../lib/api";
import {
  construireNotificationsRdv,
  lireNotificationsLues,
  marquerNotificationsLues,
  type NotificationRdvAffichee,
} from "../lib/notificationsRdv";

/**
 * Charge les rendez-vous de la patiente et les rappels associés.
 * Les identifiants lus sont conservés localement afin que le badge
 * « non lues » survive au redémarrage de l'application.
 */
export function useRendezVousNotifications() {
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
  const [notifications, setNotifications] = useState<NotificationRdvAffichee[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const charger = useCallback(async () => {
    try {
      const [liste, lues] = await Promise.all([getMesRendezVous(), lireNotificationsLues()]);
      const ensembleLues = new Set(lues);
      setRendezVous(liste);
      setNotifications(
        construireNotificationsRdv(liste).map((notification) => ({
          ...notification,
          lu: ensembleLues.has(notification.id),
        }))
      );
      setErreur("");
    } catch (err: any) {
      setErreur(err?.message || "Impossible de charger vos rendez-vous.");
    } finally {
      setChargement(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      charger();
    }, [charger])
  );

  const marquerLues = useCallback(async (identifiants: string[]) => {
    if (identifiants.length === 0) return;
    const lues = await marquerNotificationsLues(identifiants);
    const ensembleLues = new Set(lues);
    setNotifications((actuelles) =>
      actuelles.map((notification) => (ensembleLues.has(notification.id) ? { ...notification, lu: true } : notification))
    );
  }, []);

  const marquerToutLu = useCallback(async () => {
    await marquerLues(notifications.filter((notification) => !notification.lu).map((notification) => notification.id));
  }, [marquerLues, notifications]);

  return {
    rendezVous,
    notifications,
    nonLues: notifications.filter((notification) => !notification.lu).length,
    chargement,
    erreur,
    charger,
    marquerLues,
    marquerToutLu,
  };
}
