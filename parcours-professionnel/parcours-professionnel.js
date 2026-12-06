      const experiences = [
        {
          slug: 'ihemi',
          company: 'Institut des Hautes Études du Ministère de l’Intérieur',
          location: 'Paris',
          logo: '../assets/companies/Capture d\'écran 2026-10-07 110959.png',
          periods: [
            { start: '10/03/2025', startISO: '2025-03-10', end: '05/04/2025', endISO: '2025-04-05' },
            { start: '29/09/2025', startISO: '2025-09-29', end: '18/10/2025', endISO: '2025-10-18' }
          ],
          description: 'Une immersion dans des exercices de crise liés à des situations d’attaque cyber, complétée par une participation au support et à la gestion de systèmes informatiques, notamment autour de baies de brassage.',
          missions: [
            'Découvrir les environnements informatiques d’une organisation professionnelle.',
            'Prendre part au support et à la gestion de systèmes informatiques.',
            'Observer l’organisation d’exercices de crise autour de situations d’attaque cyber.',
            'Découvrir des éléments d’infrastructure, dont des baies de brassage.'
          ],
          knowledge: [
            'Gestion d’un SI en contexte de crise',
            'Support informatique',
            'Rôle des baies de brassage',
            'Organisation en environnement sensible'
          ],
          technicalNote: 'Ces exercices m’ont aidé à comprendre les enjeux de continuité et de coordination autour d’un système d’information en situation de crise. Le travail autour des baies de brassage m’a permis de mieux situer leur rôle dans l’infrastructure réseau, sans présumer de l’administration d’outils ou de matériels non précisés.'
        },
        {
          slug: 'tibco',
          company: 'TIBCO',
          location: 'Le Mans',
          logo: '../assets/companies/tibco.png',
          periods: [
            { start: '25/11/2024', startISO: '2024-11-25', end: '20/12/2024', endISO: '2024-12-20' }
          ],
          description: 'Une expérience autour du support technique de postes informatiques et d’imprimantes, avec des opérations de mise à jour, de paramétrage et d’assistance aux utilisateurs.',
          missions: [
            'Intervenir sur du matériel informatique.',
            'Mettre à jour et paramétrer des PC.',
            'Mettre à jour et paramétrer des imprimantes.',
            'Participer au support technique et à l’assistance des utilisateurs.'
          ],
          knowledge: [
            'Préparation et configuration de postes',
            'Maintenance informatique',
            'Assistance utilisateur',
            'Lien entre matériel, réglages et usages'
          ],
          technicalNote: 'Ces missions m’ont permis de mieux comprendre le cycle de maintenance d’un poste : préparer sa configuration, appliquer des mises à jour et tenir compte des périphériques comme des besoins de la personne qui l’utilise. J’ai aussi découvert les étapes de diagnostic et d’assistance dans un contexte de support.'
        },
        {
          slug: 'mantes',
          company: 'Mairie de Mantes-la-Jolie',
          location: 'Mantes-la-Jolie',
          logo: '../assets/companies/Capture d\'écran 2026-10-07 111341.png',
          periods: [
            { start: '11/03/2024', startISO: '2024-03-11', end: '22/03/2024', endISO: '2024-03-22' }
          ],
          description: 'Une première immersion dans le suivi d’une infrastructure informatique : gestion de tickets utilisateurs, participation à la maintenance et découverte de problématiques réseau concrètes.',
          missions: [
            'Gérer des tickets et contribuer au support des utilisateurs.',
            'Participer à la maintenance et au suivi de l’infrastructure informatique.',
            'Découvrir des sujets de VLAN, de routage et de boucles réseau en couche 2 avec STP.'
          ],
          knowledge: [
            'Gestion de tickets utilisateurs',
            'Segmentation réseau avec VLAN',
            'Routage entre réseaux',
            'STP et prévention des boucles en couche 2'
          ],
          technicalNote: 'Cette expérience m’a permis de relier plusieurs notions de réseau à un environnement professionnel réel : les VLAN segmentent les réseaux, le routage permet les échanges entre réseaux, et STP contribue à prévenir les boucles de couche 2. Elle m’a aussi fait découvrir le lien entre le support utilisateur et le suivi de l’infrastructure.'
        }
      ];

// Version anglaise, dans le même ordre que experiences (le français reste la source lue par la Vue Jury)
const experiencesEn = [
  {
    "description": "An immersion in crisis exercises based on cyber-attack scenarios, plus hands-on IT support and system management, notably around patch panels.",
    "missions": [
      "Discover the IT environments of a professional organisation.",
      "Take part in IT support and system management.",
      "Observe how crisis exercises around cyber-attack scenarios are organised.",
      "Discover infrastructure components, including patch panels."
    ],
    "knowledge": [
      "Managing an IS during a crisis",
      "IT support",
      "Role of patch panels",
      "Working in a sensitive environment"
    ],
    "technicalNote": "These exercises helped me understand continuity and coordination around an information system in a crisis. Working around patch panels helped me place their role in the network infrastructure, without assuming administration of tools or equipment that was not specified."
  },
  {
    "description": "Hands-on technical support for computers and printers: updates, configuration and user assistance.",
    "missions": [
      "Work on IT hardware.",
      "Update and configure PCs.",
      "Update and configure printers.",
      "Take part in technical support and user assistance."
    ],
    "knowledge": [
      "Workstation preparation and setup",
      "IT maintenance",
      "User assistance",
      "Link between hardware, settings and usage"
    ],
    "technicalNote": "These tasks helped me understand a workstation’s maintenance cycle: preparing its configuration, applying updates and taking into account peripherals and the needs of the person using it. I also discovered the diagnosis and assistance steps of a support team."
  },
  {
    "description": "A first immersion in running an IT infrastructure: handling user tickets, taking part in maintenance and discovering real network issues.",
    "missions": [
      "Handle tickets and help support users.",
      "Take part in maintenance and monitoring of the IT infrastructure.",
      "Discover VLANs, routing and layer-2 loops with STP."
    ],
    "knowledge": [
      "User ticket management",
      "Network segmentation with VLANs",
      "Routing between networks",
      "STP and layer-2 loop prevention"
    ],
    "technicalNote": "This experience linked several networking notions to a real professional environment: VLANs segment networks, routing lets them talk to each other, and STP helps prevent layer-2 loops. It also showed me the link between user support and infrastructure monitoring."
  }
];
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
// Texte français affiché + anglais dans data-en (échappé deux fois : HTML puis attribut)
const both = (fr, en) => `data-en="${escapeHTML(escapeHTML(en))}">${escapeHTML(fr)}`;
const stack = document.querySelector('#experience-stack');
const count = document.querySelector('#experience-count');
const total = String(experiences.length).padStart(2, '0');
if (count) count.textContent = total;
// Sommaire en haut de page : un lien direct vers chaque stage
const index = document.querySelector('#experience-index');
if (index) {
  index.innerHTML = experiences.map((experience, i) => `
    <li><a class="row-title" href="#stage-${escapeHTML(experience.slug)}">${escapeHTML(experience.company)}</a>
      <span class="row-meta">${escapeHTML(experience.periods[0].startISO.slice(0, 4))}</span>
      <p class="row-desc">${escapeHTML(experience.location)}</p></li>`).join('');
}
if (stack) {
  stack.innerHTML = experiences.map((experience, index) => {
    const en = experiencesEn[index];
    const number = String(index + 1).padStart(2, '0');
    const periods = experience.periods.map((period) => `<div class="period-row"><time datetime="${escapeHTML(period.startISO)}">${escapeHTML(period.start)}</time><span aria-hidden="true">→</span><time datetime="${escapeHTML(period.endISO)}">${escapeHTML(period.end)}</time></div>`).join('');
    return `
      <article class="experience-slide" id="stage-${escapeHTML(experience.slug)}" aria-labelledby="experience-title-${number}">
        <p class="label" data-en="Internship ${number} / ${total}">Stage ${number} / ${total}</p>
        <div class="experience-card">
          <div class="experience-identity">
            <div class="company-logo"><img src="${escapeHTML(experience.logo)}" alt="Logo ${escapeHTML(experience.company)}" loading="lazy" decoding="async"></div>
            <h2 id="experience-title-${number}">${escapeHTML(experience.company)}</h2>
            <p class="company-location">${escapeHTML(experience.location)}</p>
            <div class="period-list">${periods}</div>
          </div>
          <div class="experience-details">
            <p class="experience-summary" ${both(experience.description, en.description)}</p>
            <section class="detail-group"><h3 data-en="Tasks">Missions</h3>
              <ul class="mission-list">${experience.missions.map((mission, i) => `<li ${both(mission, en.missions[i])}</li>`).join('')}</ul>
            </section>
            <section class="detail-group"><h3 data-en="Skills developed">Connaissances développées</h3>
              <p class="knowledge-list">${experience.knowledge.map((item, i) => `<span class="knowledge-tag" ${both(item, en.knowledge[i])}</span>`).join('')}</p>
            </section>
            <aside class="technical-note"><h3 data-en="Technical takeaway">Lecture technique</h3><p ${both(experience.technicalNote, en.technicalNote)}</p></aside>
          </div>
        </div>
      </article>`;
  }).join('');
}
