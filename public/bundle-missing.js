(function () {
  try {
    var message = "Une ancienne version de l'application est encore en mémoire dans ce navigateur.\n\nPour corriger cela :\n1. Appuyez sur Ctrl + F5 pour actualiser la page.\n2. Si la page reste blanche, cliquez sur l'icône cadenas à gauche de l'adresse > Paramètres du site > Supprimer les données.\n3. Rouvrez ensuite https://mzazi-mobile.netlify.app/register";
    var bloc = document.getElementById('__erreur_mzazi__');
    if (!bloc) {
      bloc = document.createElement('div');
      bloc.id = '__erreur_mzazi__';
      bloc.style.cssText = 'position:fixed;inset:0;overflow:auto;padding:24px;background:#FBF7F9;color:#3A2430;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;z-index:2147483647;';
      document.body.appendChild(bloc);
    }
    bloc.innerHTML = '<div style="max-width:720px;margin:40px auto">'
      + '<h1 style="margin:0 0 12px;font-size:24px;color:#C42856">Mise à jour nécessaire</h1>'
      + '<p style="margin:0 0 16px;line-height:1.5">L\'application a été mise à jour, mais votre navigateur essaie encore de charger un ancien fichier.</p>'
      + '<pre style="white-space:pre-wrap;word-break:break-word;background:#fff;border:1px solid #ECDDE4;border-radius:12px;padding:16px;line-height:1.45">' + message.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</pre>'
      + '<p style="margin-top:16px"><a href="/register" style="color:#C42856;font-weight:700">Ouvrir la page d\'inscription</a></p>'
      + '</div>';
    var root = document.getElementById('root');
    if (root) root.style.display = 'none';
  } catch (e) {
    alert('Version ancienne en cache. Faites Ctrl+F5 ou supprimez les données du site puis rouvrez la page.');
  }
})();
