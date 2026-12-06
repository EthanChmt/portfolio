# Portfolio — Prénom Nom
Lancer en local : `python -m http.server 8000` puis http://localhost:8000
- Navigation / liens : `assets/js/core.js` (objet SITE, source unique)
- Thèmes : `assets/css/themes.css` (neon, paper, terminal, sunset) — `<body data-theme="...">`
- Un projet = un dossier `projets/<slug>/` (index.html, project.css, project.js, img/, models/)
- Nouveau projet : `.\nouveau-projet.ps1 -Slug projet-4 -Titre "..." -Theme paper`
- CV : mets `assets/cv.pdf` + l'URL du CV déployé dans cv.html
- Déploiement : Netlify (glisser-déposer le dossier) ou GitHub Pages ; 404.html est pris en charge
- Pense à remplacer VOTRE-SITE dans sitemap.xml / robots.txt et VOTRE_ID (Formspree) dans contact.html