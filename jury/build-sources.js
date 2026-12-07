// Régénère jury/sources.js : copie des pages lues par la Vue Jury, pour qu'elle marche aussi ouverte en double-clic (file://).
// Lancer après chaque modification du contenu : node jury/build-sources.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const files = ['data/index.json', 'index.html', 'projets/vm-infra.html', 'projets/keywoz-shop.html', 'projets/bot-discord-claude.html', 'projets/homelab.html',
  'veille/veillePQC.html', 'e5/e5.html', 'certifications/certifications.html'];
const sources = Object.fromEntries(files.map((file) => [file, fs.readFileSync(path.join(root, file), 'utf8')]));
fs.writeFileSync(path.join(__dirname, 'sources.js'),
  `// Généré par jury/build-sources.js — ne pas modifier à la main.\nwindow.JURY_SOURCES = ${JSON.stringify(sources).replace(/<\//g, '<\/')};\n`);
console.log(`jury/sources.js : ${files.length} fichiers`);
