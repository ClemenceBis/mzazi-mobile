import React from "react";

const scriptErreur = `
(function () {
  function afficherErreur(message) {
    try {
      var root = document.getElementById('root');
      var texte = String(message || 'Erreur inconnue');
      var bloc = document.getElementById('__erreur_mzazi__');
      if (!bloc) {
        bloc = document.createElement('div');
        bloc.id = '__erreur_mzazi__';
        bloc.style.cssText = 'position:fixed;inset:0;overflow:auto;padding:24px;background:#FBF7F9;color:#3A2430;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;z-index:2147483647;';
        document.body.appendChild(bloc);
      }
      bloc.innerHTML = '<div style="max-width:720px;margin:40px auto">'
        + '<h1 style="margin:0 0 12px;font-size:24px;color:#C42856">Un problème est survenu</h1>'
        + '<p style="margin:0 0 16px;line-height:1.5">L\\'application n\\'a pas pu s\\'afficher. Le message ci-dessous aide à corriger le problème.</p>'
        + '<pre style="white-space:pre-wrap;word-break:break-word;background:#fff;border:1px solid #ECDDE4;border-radius:12px;padding:16px;line-height:1.45">' 
        + texte.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</pre>'
        + '<p style="margin:16px 0 0;line-height:1.5">Essayez d\\'actualiser la page. Si le problème reste, supprimez les données du site dans Chrome (icône cadenas → Paramètres du site → Supprimer les données), puis rouvrez le lien.</p>'
        + '</div>';
      if (root) root.style.display = 'none';
    } catch (e) {}
  }
  window.addEventListener('error', function (event) {
    var cible = event && event.target;
    if (cible && (cible.tagName === 'SCRIPT' || cible.tagName === 'LINK')) {
      var src = cible.src || cible.href || 'ressource inconnue';
      afficherErreur('Impossible de charger un fichier nécessaire : ' + src + '\\n\\nCela arrive souvent quand le navigateur garde une ancienne version. Actualisez la page (Ctrl+F5) ou supprimez les données du site.');
      return;
    }
    var msg = (event && event.error && event.error.stack) || (event && event.message) || 'Erreur de chargement';
    afficherErreur(msg);
  }, true);
  window.addEventListener('unhandledrejection', function (event) {
    var reason = event && event.reason;
    var msg = (reason && reason.stack) || (reason && reason.message) || String(reason || 'Promesse rejetée');
    afficherErreur(msg);
  });
})();
`;

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
        />
        <meta name="theme-color" content="#E91E63" />
        <meta
          name="description"
          content="M'zazi, votre application intelligente de suivi de grossesse."
        />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="M'zazi" />
      </head>
      <body>
        {children}
        <noscript>
          <div style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
            JavaScript est nécessaire pour ouvrir Mzazi.
          </div>
        </noscript>
        <script dangerouslySetInnerHTML={{ __html: scriptErreur }} />
      </body>
    </html>
  );
}
