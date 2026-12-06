# CLAUDE.md

Portfolio de Killian Hoyez, BTS SIO SISR à MyDigitalSchool Saint-Herblain, en recherche d'alternance infra, réseaux et cybersécurité (septembre 2026).

## Règles

- Répondre en français. Pas d'emojis.
- Ne rien modifier, committer ni pousser sans mon accord explicite. Proposer d'abord, puis appliquer.
- Documentation minimale : seulement ce que les consignes demandent.
- HTML, CSS et JS séparés, sans framework ni dépendance.
- Garder le site bilingue : tout texte visible a son équivalent anglais dans `data-en`.

## Mise en ligne

- GitHub Pages sur khoyez.me (branche `main`, fichier `CNAME`) : chaque push sur `main` publie le site.
- Infomaniak (killian.hoyez.mds-nantes.fr) via le script de déploiement FTP.

## Structure

- `index.html`, `index.css`, `index.js` : accueil. Le contenu texte vient de `data/index.json`.
- `assets/site.css`, `assets/site.js` : style et script communs (thème sombre/clair, langue FR/EN, formulaire FormSpree).
- `dossier-bts/` : page du Dossier BTS, qui mène à `veille/` (cryptographie post-quantique), `projets/` (maquette VirtualBox, AD/GPO, GLPI 11 sur Debian 13), `e5/` (Tableau E5) et `certifications/`.
- `parcours-professionnel/` : stages et formation.
- `jury/` : Vue Jury. Après toute modification d'une page qu'elle lit, lancer `node jury/build-sources.js` (ne pas éditer `jury/sources.js` à la main).
- `sitemap.xml`, `robots.txt` : à mettre à jour si une page est ajoutée ou renommée.

## Design

Thème sombre avec accent vert (`--green`), variante claire crème, très grands titres, cartes numérotées avec tags, grille réactive. Réutiliser les variables de `assets/site.css` plutôt que de nouvelles couleurs. Vérifier le rendu mobile et ordinateur portable, faire attention au user friendly (très important).
