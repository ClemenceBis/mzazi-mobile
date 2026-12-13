import { Redirect, Tabs } from "expo-router";
import { useEffect, useState } from "react";
import { BarreOnglets } from "../../components/ui/BarreOnglets";
import { ecouterSessionExpiree, lireSession, type Session } from "../../lib/storage";

export default function TabLayout() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    let actif = true;
    lireSession()
      .then((s) => {
        if (actif) setSession(s);
      })
      .catch(() => {
        if (actif) setSession(null);
      });
    return () => {
      actif = false;
    };
  }, []);

  // Un 401 dans lib/api.ts vide la session : on renvoie vers la connexion.
  useEffect(() => ecouterSessionExpiree(() => setSession(null)), []);

  if (session === undefined) return null;
  if (!session?.token) return <Redirect href="/login" />;

  return (
    <Tabs
      tabBar={(props) => <BarreOnglets {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen name="accueil" options={{ title: "Accueil" }} />
      <Tabs.Screen name="carnet" options={{ title: "Carnet" }} />
      <Tabs.Screen name="symptomes" options={{ title: "Symptômes" }} />
      <Tabs.Screen name="chatbot" options={{ title: "Assistant" }} />
      <Tabs.Screen name="profil" options={{ title: "Profil" }} />

      {/* Écrans secondaires : toujours navigables, mais retirés de la barre basse.
          La barre personnalisée (BarreOnglets) n'affiche que les cinq ci-dessus. */}
      <Tabs.Screen name="recommandations" options={{ title: "Recommandations", href: null }} />
      <Tabs.Screen name="rendez-vous" options={{ title: "Rendez-vous", href: null }} />
      <Tabs.Screen name="resultats" options={{ title: "Résultats", href: null }} />
    </Tabs>
  );
}
