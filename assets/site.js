/* Killian Hoyez — script commun : thème, langue, ASCII, copie, formulaire */
(() => {
  const root = document.documentElement;
  const store = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Thème ---------- */
  const sun = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const moon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>';
  const themeButtons = document.querySelectorAll('[data-theme-toggle]');
  const paintThemeButtons = () => themeButtons.forEach((button) => {
    const dark = root.dataset.theme !== 'light';
    button.innerHTML = dark ? sun : moon;
    button.setAttribute('aria-label', dark ? 'Thème clair / light theme' : 'Thème sombre / dark theme');
  });
  themeButtons.forEach((button) => button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    store('theme', root.dataset.theme);
    paintThemeButtons();
    document.dispatchEvent(new Event('themechange'));
  }));
  paintThemeButtons();

  /* ---------- Langue : chaque élément traduisible porte data-en ---------- */
  const messages = {
    fr: { sending: 'Envoi en cours…', sent: 'Message envoyé, merci !', failed: 'Échec de l’envoi. Écrivez-moi directement par e-mail.', copied: 'copié', copy: 'copier' },
    en: { sending: 'Sending…', sent: 'Message sent, thank you!', failed: 'Sending failed. Please email me directly.', copied: 'copied', copy: 'copy' }
  };
  const t = (key) => messages[root.lang === 'en' ? 'en' : 'fr'][key];
  const applyLang = (lang) => {
    root.lang = lang;
    document.querySelectorAll('[data-en]').forEach((element) => {
      if (element.dataset.fr === undefined) element.dataset.fr = element.innerHTML;
      element.innerHTML = lang === 'en' ? element.dataset.en : element.dataset.fr;
    });
    document.querySelectorAll('[data-en-placeholder]').forEach((element) => {
      if (element.dataset.frPlaceholder === undefined) element.dataset.frPlaceholder = element.placeholder;
      element.placeholder = lang === 'en' ? element.dataset.enPlaceholder : element.dataset.frPlaceholder;
    });
    document.querySelectorAll('[data-lang-toggle]').forEach((button) => {
      button.textContent = lang === 'en' ? 'FR' : 'EN';
      button.setAttribute('aria-label', lang === 'en' ? 'Passer en français' : 'Switch to English');
    });
    document.querySelectorAll('[data-copy]').forEach((button) => { button.textContent = t('copy'); });
  };
  document.querySelectorAll('[data-lang-toggle]').forEach((button) => button.addEventListener('click', () => {
    const next = root.lang === 'en' ? 'fr' : 'en';
    store('lang', next);
    applyLang(next);
  }));
  applyLang(read('lang') === 'en' ? 'en' : 'fr');

  /* ---------- Copier dans le presse-papiers ---------- */
  document.querySelectorAll('[data-copy]').forEach((button) => button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = t('copied');
      setTimeout(() => { button.textContent = t('copy'); }, 1600);
    } catch { /* presse-papiers refusé : le lien mailto reste disponible */ }
  }));

  /* ---------- Formulaire FormSpree ---------- */
  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');
  if (form && status) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      status.dataset.state = 'loading';
      status.textContent = t('sending');
      try {
        const response = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
        if (!response.ok) throw new Error(String(response.status));
        form.reset();
        status.dataset.state = 'success';
        status.textContent = t('sent');
      } catch {
        status.dataset.state = 'error';
        status.textContent = t('failed');
      } finally {
        submit.disabled = false;
      }
    });
  }

  /* ---------- ASCII : la photo de l'ISS convertie en caractères colorés ---------- */
  // Accueil : grand bandeau. Autres pages : fine bande (l'horizon de la même photo) sous l'en-tête.
  // La photo est chargée en data: URL (assets/ACSII/iss.js) : une image locale en file:// rendrait le canvas illisible
  const photoScript = new URL('ACSII/iss.js', document.currentScript.src).href;
  if (!document.querySelector('canvas[data-ascii]') && document.querySelector('.page-hero')) {
    const strip = document.createElement('div');
    strip.className = 'ascii-strip';
    strip.setAttribute('aria-hidden', 'true');
    strip.innerHTML = `<canvas data-ascii data-cell="5" data-y="0.2"></canvas>`;
    document.querySelector('.site-header')?.after(strip);
  }

  const ramp = ' .,:;-=+*#%@';

  const render = (canvas, source, animate) => {
    const cell = Number(canvas.dataset.cell || 8); // taille d'une case en px : plus petit = plus de détail
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const context = canvas.getContext('2d');
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    const sample = document.createElement('canvas');
    sample.width = cols; sample.height = rows;
    const sampleContext = sample.getContext('2d', { willReadFrequently: true });
    const sw = source.naturalWidth;
    const sh = source.naturalHeight * 0.96; // retire le bandeau blanc « S130E006575 » en bas de la photo NASA
    const contain = canvas.dataset.fit === 'contain';
    const scale = (contain ? Math.min : Math.max)(cols / sw, rows / sh);
    const focusY = Number(canvas.dataset.y ?? 0.5); // point de la photo à garder au centre en recadrage
    const dy = contain ? (rows - sh * scale) / 2 : Math.min(0, Math.max(rows - sh * scale, rows / 2 - sh * scale * focusY));
    sampleContext.drawImage(source, 0, 0, sw, sh, (cols - sw * scale) / 2, dy, sw * scale, sh * scale);
    const pixels = sampleContext.getImageData(0, 0, cols, rows).data;

    const light = root.dataset.theme === 'light';
    const k = 1;
    // thème clair : sur fond clair, un gris pâle serré fait « boue ». On dessine à l'encre : teinte saturée et foncée,
    // transparence suivant la luminosité, pour que les zones claires de la photo restent légères
    const ink = (r, g, b, lum) => {
      const avg = (r + g + b) / 3;
      const c = (v) => Math.max(0, Math.min(255, (avg + (v - avg) * 1.8) * 0.42)) | 0;
      const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255; // le gris/blanc (Terre, reflets) reste discret, la couleur ressort
      return `rgba(${c(r)},${c(g)},${c(b)},${Math.min(0.9, 0.08 + 0.3 * lum + 1.2 * sat).toFixed(2)})`;
    };
    const floor = light ? 0.2 : 0.07; // en clair, le « noir » bruité de l'espace deviendrait visible : on l'ignore
    const cells = [];
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const i = (y * cols + x) * 4;
        const lum = (0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2]) / 255;
        if (lum < floor) continue;
        cells.push({
          x: x * cell,
          y: y * cell,
          char: ramp[Math.min(ramp.length - (light ? 4 : 1), Math.round(lum * (ramp.length - 1)))], // en clair, pas de « #%@ » : trop massifs
          color: light ? ink(pixels[i], pixels[i + 1], pixels[i + 2], lum) : `rgb(${pixels[i] * k | 0},${pixels[i + 1] * k | 0},${pixels[i + 2] * k | 0})`,
          delay: Math.random()
        });
      }
    }

    const paint = (progress) => {
      context.clearRect(0, 0, width, height);
      context.font = `${cell + 2}px ui-monospace, Consolas, monospace`;
      context.textBaseline = 'top';
      for (const c of cells) {
        if (progress < c.delay) continue;
        context.fillStyle = c.color;
        // à l'apparition, chaque case « cherche » son caractère avant de se fixer
        context.fillText(progress < c.delay + 0.25 ? ramp[(Math.random() * ramp.length) | 0] : c.char, c.x, c.y);
      }
    };
    if (!animate || reduceMotion) { paint(2); return; }
    const start = performance.now();
    const step = (now) => {
      const progress = (now - start) / 900;
      paint(progress);
      if (progress < 1.25) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const canvases = document.querySelectorAll('canvas[data-ascii]');
  if (!canvases.length) return;
  const loader = document.createElement('script');
  loader.src = photoScript;
  loader.onload = () => canvases.forEach((canvas) => {
    const image = new Image();
    const redraw = () => render(canvas, image, false);
    image.onload = () => {
      render(canvas, image, true);
      let frame = 0;
      addEventListener('resize', () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(redraw); }, { passive: true });
      document.addEventListener('themechange', redraw);
    };
    image.src = window.ISS_PHOTO;
  });
  document.head.append(loader);
})();
