# Portfolio — Prénom Nom
Lancer en local : `python -m http.server 8000` puis http://localhost:8000
- Navigation / liens : `assets/js/core.js` (objet SITE, source unique)
- Thèmes : `assets/css/themes.css` (neon, paper, terminal, sunset) — `<body data-theme="...">`
- Un projet = un dossier `projets/<slug>/` (index.html, project.css, project.js, img/, models/)
- Nouveau projet : `.\nouveau-projet.ps1 -Slug projet-4 -Titre "..." -Theme paper`
- CV interactif : ouvrir `cv/index.html`. Les fichiers PDF français et anglais se trouvent dans `cv/cv/`.
- Déploiement sur GitHub Pages à partir de la racine du dépôt. Si l’adresse publique change, mettre à jour `sitemap.xml` et `robots.txt`.
- Contact : remplacer `VOTRE_ID` dans `contact.html` pour activer Formspree.
