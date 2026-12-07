(() => {
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

const normalize = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const fold = (value) => normalize(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const required = (root, selector, source) => {
  const element = root.querySelector(selector);
  if (!element) throw new Error(`Élément ${selector} introuvable dans ${source}.`);
  return element;
};

const fetchText = async (url, label) => {
  // Ouverte en file://, le navigateur bloque fetch : on lit la copie de jury/sources.js
  if (location.protocol === 'file:' && window.JURY_SOURCES?.[label] !== undefined) return window.JURY_SOURCES[label];
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Chargement de ${label} impossible (${response.status}).`);
  return response.text();
};

const fetchDocument = async (url, label) => {
  const html = await fetchText(url, label);
  return new DOMParser().parseFromString(html, 'text/html');
};

const textWithSpaces = (element) => {
  if (!element) return '';
  return normalize(Array.from(element.childNodes, (node) => node.textContent)
    .filter(Boolean)
    .join(' ')).replace(/\s+([,.;:!?])/g, '$1');
};

const plainText = (element) => normalize(element?.textContent ?? '');

const makeExternalAnchor = (href, label) =>
  `<a href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)}</a>`;

const renderProjectCard = ({ title, href, descriptions, status, technologies, competencies }) => `
  <article class="project-card">
    <h3><a href="${escapeHTML(href)}">${escapeHTML(title)}</a></h3>
    ${descriptions.map((description) => `<p>${escapeHTML(description)}</p>`).join('')}
    <dl class="project-meta">
      <dt>Statut</dt><dd>${escapeHTML(status)}</dd>
      <dt>Technologies</dt><dd>${escapeHTML(technologies || '—')}</dd>
      <dt>Compétences</dt><dd>${escapeHTML(competencies || '—')}</dd>
    </dl>
  </article>
`;

const splitCommaList = (value) => {
  const values = [];
  let start = 0;
  let depth = 0;
  for (let index = 0; index < value.length; index += 1) {
    if (value[index] === '(') depth += 1;
    if (value[index] === ')') depth -= 1;
    if (value[index] === ',' && depth === 0) {
      values.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }
  values.push(value.slice(start).trim());
  return values.map((value) => value.replace(/[.!?;:]+$/g, '').trim()).filter(Boolean);
};

const technologyMatches = (technology, sectionText) => {
  const cleanTechnology = technology.replace(/[.,;:!?]+$/g, '').trim();
  const parenthetical = cleanTechnology.match(/^(.+?)\s*\(([^)]+)\)$/);
  const terms = parenthetical
    ? [parenthetical[1], parenthetical[2].split(',')[0].trim()]
    : [cleanTechnology];
  if (cleanTechnology.startsWith('Windows Server ')) terms.push('Windows Server');
  return terms.some((term) => sectionText.includes(fold(term)));
};

const getProjectSources = (vmDocument, shopDocument, botDocument, homelabDocument) => {
  const vmTechText = plainText(required(vmDocument, '#presentation .project-overview p', 'projets/vm-infra.html'))
    .replace(/^Technologies\s*:\s*/i, '');
  const vmTechnologies = splitCommaList(vmTechText.replace(/\s+et\s+/i, ', '));
  const vmStatusLines = required(vmDocument, '.hero-panel .panel-foot', 'projets/vm-infra.html')
    .innerHTML.split(/<br\s*\/?>/i)
    .map((line) => normalize(line.replace(/<[^>]*>/g, '')));
  const vmStatus = vmStatusLines[1] || vmStatusLines[0];
  const vmProjects = ['etape-1', 'etape-2', 'etape-3'].map((id) => {
    const section = required(vmDocument, `#${id}`, 'projets/vm-infra.html');
    const skillsCard = [...section.querySelectorAll('.project-overview')]
      .find((card) => fold(plainText(card.querySelector('h3'))).startsWith('competences mises en'));
    if (!skillsCard) throw new Error(`Compétences de ${id} introuvables dans projets/vm-infra.html.`);
    const objective = plainText(required(section, '.project-objective', 'projets/vm-infra.html'))
      .replace(/^Objectif\.\s*/i, '');
    const sectionText = fold(section.textContent);
    const technologies = vmTechnologies.filter((technology) => technologyMatches(technology, sectionText));
    return {
      title: textWithSpaces(required(section, 'h2', 'projets/vm-infra.html')),
      href: `../projets/vm-infra.html#${id}`,
      descriptions: [plainText(required(section, '.section-note', 'projets/vm-infra.html')), objective],
      status: vmStatus,
      technologies: technologies.join(', '),
      competencies: plainText(required(skillsCard, 'p', 'projets/vm-infra.html'))
    };
  });

  const shopTitle = plainText(required(shopDocument, 'title', 'projets/keywoz-shop.html'))
    .split('—')[0].trim();
  const shopTechs = [...shopDocument.querySelectorAll('#technologies .tool-card h3')].map(plainText);
  const shopCompetencies = [...shopDocument.querySelectorAll('#technologies .keyword-box .tags > span')]
    .map(plainText)
    .filter((tag) => !shopTechs.some((technology) => fold(technology) === fold(tag)));
  const shopStatus = textWithSpaces(required(shopDocument, '#avancement h2', 'projets/keywoz-shop.html'));
  const shopSummary = plainText(required(shopDocument, '#presentation .section-note', 'projets/keywoz-shop.html'));
  const shopObjective = plainText(required(shopDocument, '#presentation .concept-wide p', 'projets/keywoz-shop.html'));
  const shopProject = {
    title: shopTitle,
    href: '../projets/keywoz-shop.html',
    descriptions: [shopSummary, shopObjective],
    status: shopStatus,
    technologies: shopTechs.join(', '),
    competencies: shopCompetencies.join(', ')
  };

  // Projets documentés sur le même modèle (héros, présentation, étapes, compétences).
  const documentedProject = (doc, source) => {
    const statusLines = required(doc, '.hero-panel .panel-foot', source)
      .innerHTML.split(/<br\s*\/?>/i)
      .map((line) => normalize(line.replace(/<[^>]*>/g, '')));
    const objective = plainText(required(doc, '#etape-1 .project-objective .objective-main', source));
    // Compétences des trois étapes, sans doublon.
    const competencies = [...new Set([...doc.querySelectorAll('.project-overview')]
      .filter((card) => fold(plainText(card.querySelector('h3'))).startsWith('competences mises en'))
      .flatMap((card) => splitCommaList(plainText(card.querySelector('p'))))
      .map((item, index, items) => (index && /^\p{Lu}\p{Ll}/u.test(item) ? item[0].toLowerCase() + item.slice(1) : item)))];
    return {
      title: plainText(required(doc, 'title', source)).split('—')[0].trim(),
      href: `../${source}`,
      descriptions: [plainText(required(doc, '#presentation .section-note', source)), objective],
      status: statusLines[1] || statusLines[0],
      technologies: plainText(required(doc, '#presentation .project-overview p', source))
        .replace(/^Technologies\s*:\s*/i, '').replace(/\.$/, ''),
      competencies: competencies.join(', ')
    };
  };
  const botProject = documentedProject(botDocument, 'projets/bot-discord-claude.html');
  const homelabProject = documentedProject(homelabDocument, 'projets/homelab.html');
  return { vmProjects, personalProjects: [homelabProject, botProject, shopProject] };
};

const renderAbout = (data, homeDocument) => {
  const name = textWithSpaces(required(homeDocument, '#hero-title', 'index.html'));
  const role = textWithSpaces(required(homeDocument, '.hero-role', 'index.html'));
  const availability = plainText(required(homeDocument, '.availability', 'index.html'));
  const establishment = data.education[0].detail;
  const location = data.education[0].location;
  const localLocation = data.about.facts.find((fact) => fact.label === 'Localisation')?.value || location;
  const monthAndYear = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(new Date());
  const contactLinks = [
    makeExternalAnchor(data.contact.github, 'GitHub'),
    makeExternalAnchor(data.contact.linkedin, 'LinkedIn'),
    `<a href="../${escapeHTML(data.about.cv)}" target="_blank" rel="noopener noreferrer">CV PDF</a>`
  ];

  document.querySelector('#page-name').textContent = name;
  document.querySelector('#page-subtitle').textContent = `${role} · ${establishment}, ${location} · ${availability}`;
  document.querySelector('#jury-location').textContent = `${localLocation}, ${monthAndYear}`;
  document.querySelector('#jury-name').textContent = name;
  document.querySelector('#jury-formation').textContent = `${role} · ${establishment}`;
  document.querySelector('#jury-links').innerHTML = contactLinks.join('');
  document.querySelector('#about-copy').innerHTML = [
    `<p>${escapeHTML(data.about.lede)}</p>`,
    ...data.about.paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`)
  ].join('');
  document.querySelector('#availability').textContent = availability;
};

const getExperiences = () => {
  const stack = required(document, '#experience-stack', 'parcours-professionnel.js');
  const experiences = [...stack.querySelectorAll('.experience-slide')];
  if (!experiences.length) throw new Error('Aucune expérience n’a été générée depuis parcours-professionnel.js.');
  return experiences.map((slide) => {
    const periods = [...slide.querySelectorAll('.period-row')].map((row) => {
      const dates = [...row.querySelectorAll('time')];
      return {
        start: plainText(dates[0]),
        end: plainText(dates[1]),
        endISO: dates[1]?.dateTime || ''
      };
    });
    const latestDate = periods.reduce((latest, period) => period.endISO > latest ? period.endISO : latest, '');
    return {
      title: plainText(required(slide, '.experience-identity h2', 'parcours-professionnel.js')),
      location: plainText(required(slide, '.company-location', 'parcours-professionnel.js')),
      periods,
      description: plainText(required(slide, '.experience-summary', 'parcours-professionnel.js')),
      sortDate: latestDate
    };
  });
};

const renderJourney = (education, experiences) => {
  const educationItems = education.map((item, index) => {
    const years = item.date.match(/\d{4}/g) || ['0'];
    const sortYear = years[years.length - 1];
    return {
      kind: 'education',
      title: item.title,
      date: item.date,
      detail: [item.detail, item.location, item.result].filter(Boolean).join(' · '),
      sortDate: `${sortYear}-12-31`,
      order: index
    };
  });
  const experienceItems = experiences.map((item, index) => ({
    kind: 'experience',
    title: item.title,
    date: item.periods.map((period) => `${period.start} – ${period.end}`).join(' · '),
    detail: [item.location, item.description].filter(Boolean).join(' · '),
    sortDate: item.sortDate,
    order: educationItems.length + index
  }));
  const items = [...educationItems, ...experienceItems]
    .sort((left, right) => right.sortDate.localeCompare(left.sortDate) || left.order - right.order);

  document.querySelector('#journey-list').innerHTML = items.map((item) => `
    <article class="timeline-item">
      <time class="timeline-date">${escapeHTML(item.date)}</time>
      <div><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.detail)}</p></div>
    </article>
  `).join('');
};

const applicationLinks = {
  'Création de sites': [['../projets/keywoz-shop.html', 'Keywoz Shop']],
  'Projets personnels': [['../projets/homelab.html', 'Homelab'], ['../projets/bot-discord-claude.html', 'Bot Discord'], ['../projets/keywoz-shop.html', 'Keywoz Shop']],
  'TCP/IP': [['../projets/vm-infra.html#etape-1', 'Étape 1']],
  'DNS · DHCP': [['../projets/vm-infra.html#etape-1', 'Étape 1'], ['../projets/vm-infra.html#etape-2', 'Étape 2']],
  'Windows Server': [['../projets/vm-infra.html#etape-2', 'Étape 2']],
  'Linux': [['../projets/vm-infra.html#etape-3', 'Étape 3'], ['../projets/bot-discord-claude.html#etape-1', 'Bot Discord'], ['../projets/homelab.html#etape-1', 'Homelab']],
  'Virtualisation': [['../projets/vm-infra.html#etape-1', 'Étape 1']],
  'Active Directory': [['../projets/vm-infra.html#etape-2', 'Étape 2']],
  'GPO': [['../projets/vm-infra.html#etape-2', 'Étape 2']],
  'VirtualBox': [['../projets/vm-infra.html#etape-1', 'Étape 1']],
  'Support': [['../projets/vm-infra.html#etape-3', 'Étape 3']],
  'Sauvegarde': [['../projets/vm-infra.html#etape-1', 'Étape 1']],
  'Veille personnelle': [['../veille/veillePQC.html', 'Veille PQC']]
};

const renderSkills = (skills) => {
  document.querySelector('#skill-tables').innerHTML = skills.map((skill) => `
    <div class="skill-table-wrap">
      <h3>${escapeHTML(skill.title)}</h3>
      <table>
        <thead><tr><th scope="col">Compétence</th><th scope="col">Niveau</th><th scope="col">Mise en pratique</th></tr></thead>
        <tbody>${skill.tags.map((tag) => {
          const label = typeof tag === 'string' ? tag : tag.label;
          const level = typeof tag === 'string' ? '—' : (tag.niveauLabel || '—');
          const links = applicationLinks[label] || [];
          const practice = links.length
            ? links.map(([href, linkLabel]) => `<a href="${escapeHTML(href)}">${escapeHTML(linkLabel)}</a>`).join(' · ')
            : '—';
          return `<tr><td>${escapeHTML(label)}</td><td class="skill-level">${escapeHTML(level)}</td><td>${practice}</td></tr>`;
        }).join('')}</tbody>
      </table>
    </div>
  `).join('');
};

const renderWatch = (watchDocument) => {
  const title = textWithSpaces(required(watchDocument, '.page-hero h1', 'veille/veillePQC.html'));
  const description = plainText(required(watchDocument, '.page-hero .hero-lede', 'veille/veillePQC.html'));
  document.querySelector('#watch-topic').innerHTML = `<strong>${escapeHTML(title)}</strong> — ${escapeHTML(description)}`;

  const entries = [...watchDocument.querySelectorAll('.journal-card')];
  if (!entries.length) throw new Error('Aucune entrée de journal trouvée dans veille/veillePQC.html.');
  document.querySelector('#journal-list').innerHTML = entries.map((entry) => {
    const analysis = [...entry.querySelectorAll('.journal-grid > div')]
      .find((item) => fold(plainText(item.querySelector('span'))).startsWith('mon analyse'));
    const originalLink = required(entry, 'a.text-link', 'veille/veillePQC.html');
    const summary = [...entry.querySelectorAll(':scope > p')]
      .find((paragraph) => !paragraph.classList.contains('journal-source'));
    if (!analysis) throw new Error('Champ « Mon analyse » manquant dans une entrée de veille.');
    if (!summary) throw new Error('Résumé manquant dans une entrée de veille.');
    return `
      <article class="journal-card">
        <p class="journal-meta">${escapeHTML(plainText(required(entry, '.journal-meta time', 'veille/veillePQC.html')))}</p>
        <h3>${escapeHTML(plainText(required(entry, 'h3', 'veille/veillePQC.html')))}</h3>
        <p>${escapeHTML(plainText(summary))}</p>
        <p class="journal-analysis"><strong>Mon analyse :</strong> ${escapeHTML(plainText(required(analysis, 'p', 'veille/veillePQC.html')))}</p>
        <p>${makeExternalAnchor(originalLink.href, plainText(originalLink))}</p>
      </article>
    `;
  }).join('');

  document.querySelector('#watch-sources').innerHTML = [...watchDocument.querySelectorAll('.source-group')].map((group) => `
    <section class="source-group">
      <h3>${escapeHTML(plainText(required(group, 'h3', 'veille/veillePQC.html')))}</h3>
      <div class="source-list">${[...group.querySelectorAll('.source-item')].map((item) => `
        <p>${makeExternalAnchor(item.href, plainText(required(item, 'strong', 'veille/veillePQC.html')))} — ${escapeHTML(plainText(required(item, 'span', 'veille/veillePQC.html')))}</p>
      `).join('')}</div>
    </section>
  `).join('');
};

const renderCertifications = (certificationDocument) => {
  const status = plainText(required(certificationDocument, '.certification-card .section-number', 'certifications/certifications.html'));
  const title = plainText(required(certificationDocument, '.certification-card h2', 'certifications/certifications.html'));
  const description = plainText(required(certificationDocument, '.certification-card > p', 'certifications/certifications.html'));
  document.querySelector('#certification-content').innerHTML = `
    <article class="certification-card"><p class="journal-meta">${escapeHTML(status)}</p><h3>${escapeHTML(title)}</h3><p>${escapeHTML(description)}</p></article>
  `;
};

const renderContact = (data) => {
  const links = [
    `<a href="mailto:${escapeHTML(data.contact.email)}">${escapeHTML(data.contact.email)}</a>`,
    makeExternalAnchor(data.contact.github, 'GitHub'),
    makeExternalAnchor(data.contact.linkedin, 'LinkedIn'),
    `<a href="../${escapeHTML(data.about.cv)}" target="_blank" rel="noopener noreferrer">CV PDF</a>`
  ];
  document.querySelector('#contact-links').innerHTML = `<div class="inline-links">${links.join('')}</div>`;
};

// « En bref » : les repères clés en cases, puis le portfolio en chiffres
const renderFacts = (data, homeDocument, counts) => {
  const availability = plainText(required(homeDocument, '.availability', 'index.html'));
  const facts = [...data.about.facts, { label: 'Recherche', value: availability }];
  document.querySelector('#facts').innerHTML = facts.map((fact) => `
    <div><p class="fact-label">${escapeHTML(fact.label)}</p><p class="fact-value">${escapeHTML(fact.value)}</p></div>
  `).join('');
  document.querySelector('#facts-count').textContent =
    `${counts.internships} stages · ${counts.projects} réalisations documentées · ${counts.watch} sujet de veille · ${counts.skills} domaines de compétences`;
};

// Stages : tout le contenu de la page Parcours (missions, acquis, lecture technique)
const renderInternships = () => {
  const slides = [...required(document, '#experience-stack', 'parcours-professionnel.js').querySelectorAll('.experience-slide')];
  document.querySelector('#internship-list').innerHTML = slides.map((slide) => {
    const periods = [...slide.querySelectorAll('.period-row')].map((row) => {
      const [start, end] = [...row.querySelectorAll('time')].map(plainText);
      return `${start} – ${end}`;
    }).join(' · ');
    const missions = [...slide.querySelectorAll('.mission-list li')].map((item) => `<li>${escapeHTML(plainText(item))}</li>`).join('');
    const knowledge = [...slide.querySelectorAll('.knowledge-tag')].map(plainText).join(' · ');
    return `
      <article class="internship-card">
        <header>
          <h3>${escapeHTML(plainText(required(slide, '.experience-identity h2', 'parcours-professionnel.js')))}</h3>
          <p class="journal-meta">${escapeHTML(plainText(required(slide, '.company-location', 'parcours-professionnel.js')))} · ${escapeHTML(periods)}</p>
        </header>
        <p>${escapeHTML(plainText(required(slide, '.experience-summary', 'parcours-professionnel.js')))}</p>
        <div class="internship-columns">
          <div><p class="fact-label">Missions</p><ul>${missions}</ul></div>
          <div><p class="fact-label">Connaissances développées</p><p>${escapeHTML(knowledge)}</p>
            <p class="fact-label">Ce que j'en retiens</p><p>${escapeHTML(plainText(slide.querySelector('.technical-note p')))}</p></div>
        </div>
      </article>`;
  }).join('');
  return slides.length;
};

// Tableau E5 : copie du tableau de la page E5 (cases vides affichées « — »)
const renderE5 = (e5Document) => {
  const table = required(e5Document, 'table', 'e5/e5.html');
  document.querySelector('#e5-status').textContent = `Statut : ${plainText(required(table, 'caption', 'e5/e5.html'))}`;
  const head = [...table.querySelectorAll('thead th')].map((cell) => `<th scope="col">${escapeHTML(plainText(cell))}</th>`).join('');
  const rows = [...table.querySelectorAll('tbody tr')].map((row) =>
    `<tr>${[...row.cells].map((cell) => `<td>${escapeHTML(plainText(cell)) || '—'}</td>`).join('')}</tr>`).join('');
  document.querySelector('#e5-table').innerHTML = `<table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
};

// Veille : standards NIST et bilan personnel
const renderWatchDetails = (watchDocument) => {
  const standards = [...watchDocument.querySelectorAll('.standard-card')].map((card) => {
    const detail = (label) => plainText([...card.querySelectorAll('.standard-detail')]
      .find((item) => fold(plainText(item.querySelector('span'))) === fold(label))?.querySelector('strong'));
    return `<tr><td><strong>${escapeHTML(plainText(card.querySelector('.standard-id')))}</strong></td><td>${escapeHTML(plainText(card.querySelector('h3')))}</td><td>${escapeHTML(plainText(card.querySelector('.status')))}</td><td>${escapeHTML(detail('Rôle'))}</td><td>${escapeHTML(detail('Transition'))}</td></tr>`;
  }).join('');
  document.querySelector('#watch-standards').innerHTML = `<table><thead><tr><th scope="col">Norme</th><th scope="col">Algorithme</th><th scope="col">Type</th><th scope="col">Rôle</th><th scope="col">Transition</th></tr></thead><tbody>${standards}</tbody></table>`;
  document.querySelector('#watch-summary').innerHTML = [...watchDocument.querySelectorAll('#bilan .summary-copy p')]
    .map((paragraph) => `<p>${escapeHTML(plainText(paragraph))}</p>`).join('');
};

const showLoadError = (error) => {
  const message = document.querySelector('#load-error');
  message.hidden = false;
  message.textContent = `Certaines informations de la Vue Jury n’ont pas pu être chargées : ${error.message}`;
  console.error('Erreur de chargement de la Vue Jury.', error);
};

document.querySelector('#print-page').addEventListener('click', () => window.print());

Promise.all([
  fetchText('../data/index.json', 'data/index.json').then((text) => JSON.parse(text)),
  fetchDocument('../index.html', 'index.html'),
  fetchDocument('../projets/vm-infra.html', 'projets/vm-infra.html'),
  fetchDocument('../projets/keywoz-shop.html', 'projets/keywoz-shop.html'),
  fetchDocument('../projets/bot-discord-claude.html', 'projets/bot-discord-claude.html'),
  fetchDocument('../projets/homelab.html', 'projets/homelab.html'),
  fetchDocument('../veille/veillePQC.html', 'veille/veillePQC.html'),
  fetchDocument('../e5/e5.html', 'e5/e5.html'),
  fetchDocument('../certifications/certifications.html', 'certifications/certifications.html')
]).then(([data, homeDocument, vmDocument, shopDocument, botDocument, homelabDocument, watchDocument, e5Document, certificationDocument]) => {
  renderAbout(data, homeDocument);
  renderJourney(data.education, getExperiences());
  const internships = renderInternships();
  const projects = getProjectSources(vmDocument, shopDocument, botDocument, homelabDocument);
  document.querySelector('#training-projects').innerHTML = projects.vmProjects.map(renderProjectCard).join('');
  document.querySelector('#personal-projects').innerHTML = projects.personalProjects.map(renderProjectCard).join('');
  renderSkills(data.skills);
  renderE5(e5Document);
  renderWatch(watchDocument);
  renderWatchDetails(watchDocument);
  renderFacts(data, homeDocument, { internships, projects: projects.vmProjects.length + 1, watch: 1, skills: data.skills.length });
  renderCertifications(certificationDocument);
  renderContact(data);
}).catch(showLoadError);
})();
