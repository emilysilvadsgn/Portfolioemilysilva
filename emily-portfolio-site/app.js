(() => {
  const profile = window.EMILY_PROFILE || {};
  let projects = Array.isArray(window.EMILY_PROJECTS) ? window.EMILY_PROJECTS : [];
  let activeFilter = 'todos';

  const CATEGORIES = [
    { id: 'todos', label: 'Todos' },
    { id: 'infoprodutos', label: 'Infoprodutos & Lançamentos' },
    { id: 'social-media', label: 'Social Media & Carrosséis' },
    { id: 'criativos', label: 'Criativos Ads' },
    { id: 'identidade-visual', label: 'Identidade Visual' },
    { id: 'web', label: 'Web & Sites' },
  ];

  const esc = (str = '') =>
    String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');

  function renderSoftwareGlyph(sw) {
    if (sw.id === 'figma') {
      return `
        <svg viewBox="0 0 38 57" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M19 28.5C19 23.2533 23.2533 19 28.5 19C33.7467 19 38 23.2533 38 28.5C38 33.7467 33.7467 38 28.5 38C23.2533 38 19 33.7467 19 28.5Z" fill="#FFFFFF"/>
          <path d="M0 47.5C0 42.2533 4.25329 38 9.5 38H19V47.5C19 52.7467 14.7467 57 9.5 57C4.25329 57 0 52.7467 0 47.5Z" fill="#FFFFFF" fill-opacity="0.88"/>
          <path d="M19 0V19H28.5C33.7467 19 38 14.7467 38 9.5C38 4.25329 33.7467 0 28.5 0H19Z" fill="#FFFFFF" fill-opacity="0.92"/>
          <path d="M0 9.5C0 14.7467 4.25329 19 9.5 19H19V0H9.5C4.25329 0 0 4.25329 0 9.5Z" fill="#FFFFFF"/>
          <path d="M0 28.5C0 33.7467 4.25329 38 9.5 38H19V19H9.5C4.25329 19 0 23.2533 0 28.5Z" fill="#FFFFFF" fill-opacity="0.95"/>
        </svg>
      `;
    }
    if (sw.id === 'canva') {
      return `<span class="red-sw-canva">Canva</span>`;
    }
    if (sw.id === 'blender') {
      return `
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M23 11L32 18H13C11.3 18 10 19.3 10 21C10 22.7 11.3 24 13 24H19L11 31C9.8 32.1 9.8 34 11 35.1C12.1 36.2 14 36.2 15.1 35.1L21 29.6C22.2 33.9 26.2 37 31 37C36.8 37 41.5 32.3 41.5 26.5C41.5 22.6 39.4 19.2 36.2 17.4L26.8 10.2C25.5 9.2 23.7 9.4 22.7 10.7C22.8 10.8 22.9 10.9 23 11Z" fill="#FFFFFF"/>
          <circle cx="31" cy="26.5" r="5.5" fill="#E60000"/>
          <circle cx="31" cy="26.5" r="2.7" fill="#FFFFFF"/>
        </svg>
      `;
    }
    return `<span class="red-sw-text">${esc(sw.code)}</span>`;
  }

  function renderArtCover(project) {
    const c1 = project.accent || '#F50000';
    const c2 = project.accentSecondary || '#222436';
    const swatches = (project.palette || [c1, c2]).slice(0, 4);
    return `
      <div class="art-cover" style="background: radial-gradient(circle at 82% 22%, ${esc(c1)}66 0%, transparent 54%), radial-gradient(circle at 12% 88%, ${esc(c2)}50 0%, transparent 56%), #0D0E14;">
        <div class="art-cover-top">
          <span>${esc(project.client)}</span>
          <span>${esc(project.year)}</span>
        </div>
        <div class="art-cover-title">${esc(project.title.split('—')[0].trim())}</div>
        <div class="art-cover-swatches">
          ${swatches.map((hex) => `<i style="background:${esc(hex)}"></i>`).join('')}
        </div>
      </div>
    `;
  }

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val) el.textContent = val;
  };
  const setHref = (id, val) => {
    const el = document.getElementById(id);
    if (el && val) el.href = val;
  };

  function applyProfile() {

    setText('brand-name', profile.brandMark);
    setText('hero-availability', profile.availability);
    setText('hero-subtitle', profile.heroSubtitle);
    setText('softwares-headline', profile.softwaresHeadline);
    setText('about-cta-line', profile.aboutCtaLine);
    setText('footer-name', profile.fullName);
    setText('footer-year', String(new Date().getFullYear()));

    const links = profile.links || {};
    setHref('header-wa-btn', links.whatsapp);
    setHref('mobile-wa-btn', links.whatsapp);
    setHref('about-wa-btn', links.whatsapp);
    setHref('hero-behance-btn', links.behance);
    setHref('personal-wa-btn', links.whatsapp);
    setHref('personal-be-btn', links.behance);

    renderPersonalBrandSection();

    // Hero social chips
    const socialBar = document.getElementById('hero-socials');
    if (socialBar) {
      const items = [
        { label: 'Behance ↗', href: links.behance },
        { label: 'LinkedIn ↗', href: links.linkedin },
        { label: 'Instagram ↗', href: links.instagram },
        { label: `WhatsApp · ${links.whatsappLabel || ''}`, href: links.whatsapp },
        links.email ? { label: links.email, href: `mailto:${links.email}` } : null,
      ].filter((x) => x && x.href);

      socialBar.innerHTML = items
        .map(
          (it) =>
            `<a class="social-chip" href="${esc(it.href)}" target="_blank" rel="noopener">${esc(it.label)}</a>`
        )
        .join('');
    }

    // Faixa horizontal única com Logotipos Reais dos Clientes (branco monocromático sobre preto)
    const marksStrip = document.getElementById('client-marks-strip');
    if (marksStrip && Array.isArray(profile.clientLogos) && profile.clientLogos.length) {
      const renderLogo = (item) => `
        <div class="client-logo-item" title="${esc(item.name)}">
          <img
            src="${esc(item.src)}"
            alt="${esc(item.name)}"
            class="client-logo-img"
            style="--logo-scale: ${Number(item.scale || 1)}"
            loading="lazy"
            decoding="async"
          />
        </div>
      `;

      // Duplica para rolagem contínua perfeita sem corte
      const html = profile.clientLogos.map(renderLogo).join('');
      marksStrip.innerHTML = html + html;
    }

    // Manifesto SOBRE MIM em palavras ilumináveis no scroll
    const manifestoEl = document.getElementById('about-manifesto');
    if (manifestoEl && profile.aboutManifesto) {
      manifestoEl.innerHTML = profile.aboutManifesto
        .split(' ')
        .map((w) => `<span class="word">${esc(w)} </span>`)
        .join('');
    }

    // Lista numerada 01-05 na Folha Branca de Serviços
    const servicesList = document.getElementById('services-numbered-list');
    if (servicesList && Array.isArray(profile.services)) {
      servicesList.innerHTML = profile.services
        .map(
          (srv) => `
          <article class="service-row">
            <div class="service-num">${esc(srv.index)}</div>
            <div class="service-content">
              <h3>${esc(srv.title)}</h3>
              <p>${esc(srv.description)}</p>
            </div>
          </article>
        `
        )
        .join('');
    }

    // Faixa Branca Icônica: 6 Ícones Vermelhos de Softwares
    const iconsRow = document.getElementById('red-icons-row');
    const tipEl = document.getElementById('software-active-tip');
    if (iconsRow && Array.isArray(profile.softwares)) {
      iconsRow.innerHTML = profile.softwares
        .map(
          (sw, i) => `
          <button
            type="button"
            class="red-sw-btn ${i === 1 ? 'is-active' : ''}"
            data-sw-index="${i}"
            aria-label="${esc(sw.name)} — ${esc(sw.level)}"
            title="${esc(sw.name)} — ${esc(sw.level)}"
          >
            ${renderSoftwareGlyph(sw)}
          </button>
        `
        )
        .join('');

      const showTip = (idx) => {
        const sw = profile.softwares[idx];
        if (!sw || !tipEl) return;
        iconsRow.querySelectorAll('.red-sw-btn').forEach((b, j) => {
          b.classList.toggle('is-active', j === idx);
        });
        tipEl.innerHTML = `<strong>${esc(sw.name)}</strong> — ${esc(sw.level)}`;
      };

      showTip(1);
      iconsRow.querySelectorAll('.red-sw-btn').forEach((btn) => {
        const idx = Number(btn.dataset.swIndex);
        btn.addEventListener('mouseenter', () => showTip(idx));
        btn.addEventListener('focus', () => showTip(idx));
        btn.addEventListener('click', () => showTip(idx));
      });
    }

    // FAQ Acordeão Interativo
    const faqList = document.getElementById('faq-list');
    if (faqList && Array.isArray(profile.faq)) {
      faqList.innerHTML = profile.faq
        .map((item, i) => {
          const num = String(i + 1).padStart(2, '0');
          const open = i === 0;
          return `
            <article class="faq-item ${open ? 'is-open' : ''}">
              <button
                type="button"
                class="faq-trigger"
                aria-expanded="${open ? 'true' : 'false'}"
              >
                <span class="faq-q-left">
                  <span class="faq-num">${num}</span>
                  <span>${esc(item.question)}</span>
                </span>
                <span class="faq-icon" aria-hidden="true">+</span>
              </button>
              <div class="faq-panel">
                <div class="faq-panel-inner">
                  <p>${esc(item.answer)}</p>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      faqList.querySelectorAll('.faq-trigger').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = btn.closest('.faq-item');
          const wasOpen = item.classList.contains('is-open');
          faqList.querySelectorAll('.faq-item').forEach((other) => {
            other.classList.remove('is-open');
            other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
          });
          if (!wasOpen) {
            item.classList.add('is-open');
            btn.setAttribute('aria-expanded', 'true');
          }
        });
      });
    }

    // Botões de Contato (sem botão de currículo)
    const contactActions = document.getElementById('contact-actions');
    if (contactActions) {
      contactActions.innerHTML = `
        <a href="${esc(links.whatsapp || '#')}" class="btn btn-primary" target="_blank" rel="noopener">Chamar no WhatsApp</a>
        <a href="${esc(links.behance || '#')}" class="btn btn-secondary" target="_blank" rel="noopener">Ver Behance ↗</a>
        <a href="${esc(links.linkedin || '#')}" class="btn btn-secondary" target="_blank" rel="noopener">LinkedIn ↗</a>
        ${links.email ? `<a href="mailto:${esc(links.email)}" class="btn btn-ghost">${esc(links.email)}</a>` : ''}
      `;
    }
  }

  /* Artes visuais full-bleed de alto impacto para o Reel (estilo vitrine Pinterest 00:00-00:01) */
  function renderReelVisualArt(p, idx) {
    if (p.coverImage) {
      return `<img src="${esc(p.coverImage)}" alt="${esc(p.title)}" class="reel-cover-img" loading="lazy" />`;
    }

    const c1 = p.accent || '#F50000';
    const c2 = p.accentSecondary || '#1C1D28';
    const variant = idx % 8;

    // 8 composições visuais distintas, luminosas e escultóricas (mockups + formas 3D + estética editorial!)
    const compositions = [
      // 0: Infoproduto / E-book Botânico & Dourado (mockup livro 3D + esferas orgânicas luminosas)
      `<svg class="reel-art-svg" viewBox="0 0 460 290" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="rb0bg${idx}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1d3a2f"/><stop offset="55%" stop-color="#0e201a"/><stop offset="100%" stop-color="#3a2810"/></linearGradient>
          <radialGradient id="rb0orb${idx}" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#fff4c4"/><stop offset="45%" stop-color="#f5b841"/><stop offset="100%" stop-color="#8a4d08"/></radialGradient>
          <radialGradient id="rb0leaf${idx}" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#6ef2b0"/><stop offset="55%" stop-color="#19965f"/><stop offset="100%" stop-color="#073d26"/></radialGradient>
        </defs>
        <rect width="460" height="290" fill="url(#rb0bg${idx})"/>
        <circle cx="380" cy="65" r="118" fill="url(#rb0orb${idx})" opacity="0.92"/>
        <circle cx="90" cy="245" r="105" fill="url(#rb0leaf${idx})" opacity="0.88"/>
        <circle cx="290" cy="240" r="64" fill="#d9a043" opacity="0.55"/>
        <g transform="translate(132,34) rotate(-6)">
          <rect x="0" y="0" width="174" height="222" rx="18" fill="#10251e" stroke="#f7cf73" stroke-width="2.5"/>
          <rect x="14" y="16" width="146" height="104" rx="12" fill="url(#rb0leaf${idx})"/>
          <circle cx="87" cy="68" r="34" fill="url(#rb0orb${idx})"/>
          <rect x="18" y="138" width="110" height="12" rx="6" fill="#fff4d2"/>
          <rect x="18" y="158" width="136" height="8" rx="4" fill="#a7dec3" opacity="0.75"/>
          <rect x="18" y="176" width="76" height="26" rx="13" fill="#f5b841"/>
        </g>
        <circle cx="348" cy="196" r="24" fill="#fff8e0" opacity="0.82"/>
      </svg>`,

      // 1: Área de Membros Streaming / Hotmart (telas flutuantes 3D + brilho neon esmeralda/magenta)
      `<svg class="reel-art-svg" viewBox="0 0 460 290" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="rb1bg${idx}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff1a4b"/><stop offset="48%" stop-color="#6b0f3a"/><stop offset="100%" stop-color="#0b1824"/></linearGradient>
          <radialGradient id="rb1g${idx}" cx="30%" cy="30%" r="65%"><stop offset="0%" stop-color="#ffe0ea"/><stop offset="40%" stop-color="#ff3366"/><stop offset="100%" stop-color="#750022"/></radialGradient>
        </defs>
        <rect width="460" height="290" fill="url(#rb1bg${idx})"/>
        <circle cx="85" cy="68" r="95" fill="url(#rb1g${idx})" opacity="0.88"/>
        <circle cx="408" cy="238" r="110" fill="#00e5a0" opacity="0.72"/>
        <g transform="translate(52,44)">
          <rect x="0" y="0" width="356" height="202" rx="20" fill="#0d0f17" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
          <rect x="18" y="20" width="98" height="162" rx="12" fill="url(#rb1g${idx})"/>
          <rect x="128" y="20" width="98" height="162" rx="12" fill="#172436" stroke="#00e5a0" stroke-width="1.5"/>
          <rect x="238" y="20" width="100" height="162" rx="12" fill="#23122a" stroke="#ff5588" stroke-width="1.5"/>
          <circle cx="67" cy="86" r="22" fill="rgba(255,255,255,0.92)"/>
          <polygon points="62,77 77,86 62,95" fill="#d9003a"/>
          <circle cx="177" cy="86" r="28" fill="#00e5a0" opacity="0.85"/>
          <circle cx="288" cy="86" r="26" fill="#ff3366" opacity="0.9"/>
        </g>
      </svg>`,

      // 2: Social Media & Carrosséis (3 cards Instagram em perspectiva + cores vibrantes)
      `<svg class="reel-art-svg" viewBox="0 0 460 290" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="rb2bg${idx}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f7f5f0"/><stop offset="55%" stop-color="#ffdede"/><stop offset="100%" stop-color="#ff2e3d"/></linearGradient>
          <radialGradient id="rb2s${idx}" cx="35%" cy="30%" r="68%"><stop offset="0%" stop-color="#ffffff"/><stop offset="40%" stop-color="#ff2b3a"/><stop offset="100%" stop-color="#800010"/></radialGradient>
        </defs>
        <rect width="460" height="290" fill="url(#rb2bg${idx})"/>
        <circle cx="395" cy="54" r="88" fill="url(#rb2s${idx})"/>
        <circle cx="56" cy="242" r="78" fill="#12141c" opacity="0.85"/>
        <g transform="translate(56,42) rotate(-7)"><rect width="128" height="180" rx="16" fill="#12131b"/><circle cx="64" cy="72" r="36" fill="url(#rb2s${idx})"/><rect x="18" y="128" width="92" height="12" rx="6" fill="#fff"/><rect x="18" y="148" width="64" height="8" rx="4" fill="#ff4d5a"/></g>
        <g transform="translate(174,28) rotate(2)"><rect width="136" height="196" rx="18" fill="#ffffff" stroke="#111" stroke-width="2"/><rect x="14" y="14" width="108" height="98" rx="12" fill="#ff1a2b"/><circle cx="68" cy="63" r="28" fill="#fff" opacity="0.92"/><rect x="18" y="130" width="96" height="12" rx="6" fill="#111"/><rect x="18" y="150" width="76" height="9" rx="4" fill="#777"/></g>
        <g transform="translate(302,64) rotate(8)"><rect width="122" height="172" rx="16" fill="#1a060b"/><circle cx="61" cy="74" r="34" fill="#ff6b78"/><rect x="18" y="128" width="84" height="10" rx="5" fill="#fff"/></g>
      </svg>`,

      // 3: Criativos Tráfego Pago / Meta Ads (escultura vermelha/cromo + impacto de conversão)
      `<svg class="reel-art-svg" viewBox="0 0 460 290" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="rb3bg${idx}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff0808"/><stop offset="52%" stop-color="#9e0014"/><stop offset="100%" stop-color="#0b0b12"/></linearGradient>
          <radialGradient id="rb3chrome${idx}" cx="32%" cy="28%" r="70%"><stop offset="0%" stop-color="#ffffff"/><stop offset="35%" stop-color="#e3e8f4"/><stop offset="72%" stop-color="#60697d"/><stop offset="100%" stop-color="#151822"/></radialGradient>
          <radialGradient id="rb3red${idx}" cx="35%" cy="28%" r="65%"><stop offset="0%" stop-color="#ff99a2"/><stop offset="40%" stop-color="#ff0d1f"/><stop offset="100%" stop-color="#6b0008"/></radialGradient>
        </defs>
        <rect width="460" height="290" fill="url(#rb3bg${idx})"/>
        <circle cx="112" cy="146" r="106" fill="url(#rb3red${idx})"/>
        <circle cx="332" cy="96" r="82" fill="url(#rb3chrome${idx})"/>
        <circle cx="240" cy="224" r="56" fill="url(#rb3chrome${idx})"/>
        <circle cx="386" cy="228" r="44" fill="#ff3b48"/>
        <rect x="86" y="76" width="288" height="138" rx="24" fill="rgba(12,13,20,0.44)" stroke="rgba(255,255,255,0.34)" stroke-width="1.8"/>
        <text x="230" y="152" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="44" letter-spacing="4">ADS 3X</text>
        <rect x="166" y="168" width="128" height="10" rx="5" fill="#ff2a38"/>
      </svg>`,

      // 4: Identidade Visual de Luxo / Clínica & Estética (champanhe + mármore escuro + monograma)
      `<svg class="reel-art-svg" viewBox="0 0 460 290" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="rb4bg${idx}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5e6d3"/><stop offset="50%" stop-color="#d4af87"/><stop offset="100%" stop-color="#2c1e16"/></linearGradient>
          <radialGradient id="rb4gold${idx}" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#fff8eb"/><stop offset="48%" stop-color="#e2ba86"/><stop offset="100%" stop-color="#7c542b"/></radialGradient>
        </defs>
        <rect width="460" height="290" fill="url(#rb4bg${idx})"/>
        <circle cx="92" cy="84" r="92" fill="url(#rb4gold${idx})"/>
        <circle cx="388" cy="228" r="104" fill="#1e1512" opacity="0.88"/>
        <g transform="translate(88,48) rotate(-5)">
          <rect width="266" height="168" rx="18" fill="#181312" stroke="#e9c89b" stroke-width="2"/>
          <circle cx="133" cy="84" r="46" stroke="#e9c89b" stroke-width="2.2" fill="none"/>
          <text x="133" y="96" text-anchor="middle" fill="#f8e3c5" font-family="Georgia,serif" font-size="38" font-style="italic">CA</text>
        </g>
        <circle cx="364" cy="86" r="34" fill="#fff3e0" opacity="0.85"/>
      </svg>`,

      // 5: Embalagem / Produto Melatol Night (azul índigo noturno + violeta luminoso + frasco 3D)
      `<svg class="reel-art-svg" viewBox="0 0 460 290" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="rb5bg${idx}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#191645"/><stop offset="55%" stop-color="#4e30a8"/><stop offset="100%" stop-color="#090c1c"/></linearGradient>
          <radialGradient id="rb5orb${idx}" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#eef0ff"/><stop offset="45%" stop-color="#8b7dff"/><stop offset="100%" stop-color="#281b78"/></radialGradient>
        </defs>
        <rect width="460" height="290" fill="url(#rb5bg${idx})"/>
        <circle cx="366" cy="78" r="112" fill="url(#rb5orb${idx})" opacity="0.9"/>
        <circle cx="88" cy="226" r="88" fill="#5ce1e6" opacity="0.55"/>
        <g transform="translate(174,36)">
          <rect x="26" y="0" width="60" height="28" rx="8" fill="#e5e8ff"/>
          <rect x="8" y="24" width="96" height="186" rx="28" fill="#121536" stroke="#9f96ff" stroke-width="2.5"/>
          <rect x="18" y="68" width="76" height="106" rx="14" fill="url(#rb5orb${idx})"/>
          <path d="M62 92 A22 22 0 1 0 74 128 A18 18 0 1 1 62 92 Z" fill="#ffffff"/>
        </g>
        <circle cx="114" cy="72" r="22" fill="#fff" opacity="0.8"/>
      </svg>`,

      // 6: Websites & Landing Pages (Gastronomia / Pizzaria / Hamburgueria — laranja quente + mockup desktop & mobile)
      `<svg class="reel-art-svg" viewBox="0 0 460 290" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="rb6bg${idx}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff4d1a"/><stop offset="50%" stop-color="#e01222"/><stop offset="100%" stop-color="#14090c"/></linearGradient>
          <radialGradient id="rb6sun${idx}" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#fff0c2"/><stop offset="48%" stop-color="#ff9924"/><stop offset="100%" stop-color="#a82000"/></radialGradient>
        </defs>
        <rect width="460" height="290" fill="url(#rb6bg${idx})"/>
        <circle cx="72" cy="74" r="96" fill="url(#rb6sun${idx})"/>
        <circle cx="402" cy="236" r="92" fill="#ffcc4d" opacity="0.72"/>
        <rect x="52" y="42" width="290" height="196" rx="18" fill="#101118" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
        <circle cx="74" cy="60" r="5" fill="#ff3b30"/><circle cx="90" cy="60" r="5" fill="#ffcc00"/><circle cx="106" cy="60" r="5" fill="#34c759"/>
        <rect x="72" y="82" width="132" height="18" rx="9" fill="#ffffff"/>
        <rect x="72" y="108" width="102" height="10" rx="5" fill="#ff9966"/>
        <rect x="72" y="132" width="84" height="30" rx="15" fill="#ff2424"/>
        <circle cx="272" cy="144" r="46" fill="url(#rb6sun${idx})"/>
        <rect x="314" y="88" width="104" height="168" rx="22" fill="#191a24" stroke="#ffffff" stroke-width="2"/>
        <circle cx="366" cy="146" r="28" fill="#ff3824"/>
        <rect x="334" y="190" width="64" height="12" rx="6" fill="#fff"/>
      </svg>`,

      // 7: Blender 3D & Motion Editorial (esferas metálicas vermelhas + vidro translúcido super vibrante)
      `<svg class="reel-art-svg" viewBox="0 0 460 290" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="rb7bg${idx}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#121420"/><stop offset="45%" stop-color="${esc(c1)}"/><stop offset="100%" stop-color="${esc(c2)}"/></linearGradient>
          <radialGradient id="rb7a${idx}" cx="32%" cy="28%" r="68%"><stop offset="0%" stop-color="#ffffff"/><stop offset="35%" stop-color="#ff3b4a"/><stop offset="100%" stop-color="#52000c"/></radialGradient>
          <radialGradient id="rb7b${idx}" cx="30%" cy="25%" r="68%"><stop offset="0%" stop-color="#ffffff"/><stop offset="38%" stop-color="#c4d1f2"/><stop offset="100%" stop-color="#283044"/></radialGradient>
        </defs>
        <rect width="460" height="290" fill="url(#rb7bg${idx})"/>
        <circle cx="136" cy="134" r="96" fill="url(#rb7a${idx})"/>
        <circle cx="294" cy="112" r="78" fill="url(#rb7b${idx})"/>
        <circle cx="238" cy="214" r="64" fill="url(#rb7a${idx})"/>
        <circle cx="386" cy="206" r="54" fill="url(#rb7b${idx})"/>
        <circle cx="72" cy="228" r="46" fill="#ff7080" opacity="0.85"/>
        <circle cx="204" cy="64" r="32" fill="#ffffff" opacity="0.82"/>
      </svg>`,
    ];

    return compositions[variant];
  }

  /* Galeria visual em 2 fileiras opostas com cards grandes full-bleed (100% fiel à referência Pinterest!) */
  function renderMarqueeReel() {
    const row1 = document.getElementById('marquee-row-1');
    const row2 = document.getElementById('marquee-row-2');
    if (!row1 || !row2 || !projects.length) return;

    const buildTile = (p, idx) => `
      <button
        type="button"
        class="reel-tile"
        data-project-id="${esc(p.id)}"
        aria-label="Ver projeto ${esc(p.title)}"
      >
        ${renderReelVisualArt(p, idx)}
        <span class="reel-tile-hover">
          <span class="reel-tile-hover-cat">${esc(p.categoryLabel)}</span>
          <span class="reel-tile-hover-title">${esc(p.title.split('—')[0].trim())} ↗</span>
        </span>
      </button>
    `;

    const half = Math.ceil(projects.length / 2);
    const firstHalf = projects.slice(0, half);
    const secondHalf = projects.slice(half).length ? projects.slice(half) : projects;

    const row1Items = firstHalf.map((p, i) => buildTile(p, i)).join('');
    const row2Items = secondHalf.map((p, i) => buildTile(p, i + half)).join('');

    row1.innerHTML = row1Items + row1Items;
    row2.innerHTML = row2Items + row2Items;

    // Torna os cards da galeria clicáveis para abrir o case completo
    document.querySelectorAll('.reel-tile[data-project-id]').forEach((tile) => {
      tile.addEventListener('click', () => {
        const found = projects.find((pr) => pr.id === tile.dataset.projectId);
        if (found) openModal(found);
      });
    });
  }

  function renderFilters() {
    const bar = document.getElementById('filter-bar');
    if (!bar) return;

    bar.innerHTML = CATEGORIES.map((cat) => {
      const count =
        cat.id === 'todos'
          ? projects.length
          : projects.filter((p) => p.category === cat.id).length;
      if (cat.id !== 'todos' && count === 0) return '';
      return `
        <button
          class="filter-btn ${activeFilter === cat.id ? 'active' : ''}"
          data-filter="${esc(cat.id)}"
          role="tab"
          aria-selected="${activeFilter === cat.id ? 'true' : 'false'}"
        >
          ${esc(cat.label)} <span>${count}</span>
        </button>
      `;
    }).join('');

    bar.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        renderFilters();
        renderProjects();
      });
    });
  }

  /* Renderiza a penúltima seção pessoal EmilySilvaDSGN (história + galeria de fotos reais) */
  function renderPersonalBrandSection() {
    const data = profile.personalSection;
    if (!data) return;

    setText('personal-eyebrow', data.eyebrow);
    setText('personal-lead', data.lead);
    setText('personal-badge-text', data.badgeText);

    const paraEl = document.getElementById('personal-paragraphs');
    if (paraEl && Array.isArray(data.paragraphs)) {
      paraEl.innerHTML = data.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('');
    }

    const pillarsEl = document.getElementById('personal-pillars');
    if (pillarsEl && Array.isArray(data.pillars)) {
      pillarsEl.innerHTML = data.pillars
        .map(
          (item) => `
          <article class="personal-pillar-card">
            <span class="personal-pillar-num">${esc(item.num)}</span>
            <div>
              <h3>${esc(item.title)}</h3>
              <p>${esc(item.desc)}</p>
            </div>
          </article>
        `
        )
        .join('');
    }

    const tagsEl = document.getElementById('personal-tags');
    if (tagsEl && Array.isArray(data.tags)) {
      tagsEl.innerHTML = data.tags
        .map((t) => `<span class="personal-tag-chip">${esc(t)}</span>`)
        .join('');
    }

    const mosaic = document.getElementById('personal-photo-mosaic');
    if (mosaic) {
      const mp = data.mainPhoto;
      const ig = data.instagram;
      const feed = Array.isArray(data.feed) ? data.feed : [];

      mosaic.innerHTML = `
        ${
          mp
            ? `
          <figure class="personal-main-photo" data-lightbox-src="${esc(mp.src)}" data-lightbox-alt="${esc(mp.alt)}" tabindex="0" role="button" aria-label="Ampliar foto principal de Emily Silva">
            <img src="${esc(mp.src)}" alt="${esc(mp.alt)}" style="object-position:${esc(mp.pos || 'center 22%')}" loading="lazy" />
            <figcaption class="personal-photo-caption">${esc(mp.caption)}</figcaption>
          </figure>
        `
            : ''
        }

        ${
          ig
            ? `
          <div class="insta-feed-card">
            <div class="insta-profile-head">
              <a href="${esc(ig.url)}" class="insta-avatar-link" target="_blank" rel="noopener" aria-label="Abrir Instagram @${esc(ig.username)}">
                <span class="insta-avatar-ring">
                  <img src="${esc(ig.avatar)}" alt="${esc(ig.displayName)}" loading="lazy" />
                </span>
              </a>

              <div class="insta-profile-info">
                <div class="insta-user-row">
                  <a href="${esc(ig.url)}" class="insta-username" target="_blank" rel="noopener">${esc(ig.username)}</a>
                  <a href="${esc(ig.url)}" class="insta-follow-btn" target="_blank" rel="noopener">Ver perfil ↗</a>
                </div>
                <strong class="insta-display-name">${esc(ig.displayName)}</strong>
                <span class="insta-category">${esc(ig.category)}</span>
                <div class="insta-bio">
                  ${(ig.bioLines || []).map((line) => `<p>${esc(line)}</p>`).join('')}
                </div>
              </div>
            </div>

            <div class="insta-feed-divider" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
              </svg>
              <span>VIDA REAL &amp; BASTIDORES</span>
            </div>

            <div class="insta-feed-grid">
              ${feed
                .map(
                  (item) => `
                  <button
                    type="button"
                    class="insta-tile"
                    data-lightbox-src="${esc(item.src)}"
                    data-lightbox-alt="${esc(item.alt)}"
                    aria-label="Ampliar foto: ${esc(item.alt)}"
                  >
                    <img src="${esc(item.src)}" alt="${esc(item.alt)}" style="object-position:${esc(item.pos || 'center center')}" loading="lazy" />
                  </button>
                `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }
      `;

      mosaic.querySelectorAll('[data-lightbox-src]').forEach((el) => {
        const trigger = () => openPhotoLightbox(el.dataset.lightboxSrc, el.dataset.lightboxAlt);
        el.addEventListener('click', trigger);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            trigger();
          }
        });
      });
    }
  }

  function openPhotoLightbox(src, alt) {
    const lb = document.getElementById('photo-lightbox');
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    if (!lb || !img) return;
    img.src = src;
    img.alt = alt || '';
    if (cap) cap.textContent = alt || '';
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closePhotoLightbox() {
    const lb = document.getElementById('photo-lightbox');
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    const modal = document.getElementById('case-modal');
    if (!modal || modal.hidden) {
      document.body.style.overflow = '';
    }
  }

  /* Baralho de Cards Empilháveis Sticky (igual Pinterest 00:08-00:10) */
  function renderProjects() {
    const deck = document.getElementById('projects-grid');
    if (!deck) return;

    const list =
      activeFilter === 'todos'
        ? projects
        : projects.filter((p) => p.category === activeFilter);

    deck.innerHTML = list
      .map((p, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        return `
          <article
            class="stack-card project-card"
            data-id="${esc(p.id)}"
            style="--stack-i: ${idx};"
            tabindex="0"
            role="button"
            aria-label="Abrir projeto ${num}: ${esc(p.title)}"
          >
            <div class="stack-card-head">
              <div class="stack-card-id">
                <span class="stack-num">${num}</span>
                <div class="stack-meta-title">
                  <span class="stack-client-label">${esc(p.title)}</span>
                  <span class="stack-sub-label">${esc(p.client)} · ${esc(p.categoryLabel)}</span>
                </div>
              </div>
              <span class="stack-live-pill">Ver Projeto ↗</span>
            </div>

            <div class="stack-card-visuals">
              <div class="stack-visual-main">
                ${
                  p.coverImage
                    ? `<img src="${esc(p.coverImage)}" alt="${esc(p.title)}" loading="lazy" />`
                    : renderArtCover(p)
                }
              </div>

              <div class="stack-visual-side">
                <div>
                  <div class="project-meta" style="margin-bottom:12px;">
                    <span class="project-cat-tag">${esc(p.categoryLabel)}</span>
                    <span>${esc(p.year)}</span>
                  </div>
                  <p class="side-summary">${esc(p.summary)}</p>
                </div>

                <div>
                  <div class="tag-row" style="margin-bottom:14px;">
                    ${(p.deliverables || []).slice(0, 4).map((d) => `<span class="tag-chip">${esc(d)}</span>`).join('')}
                  </div>
                  <div class="side-tools-bar">${esc((p.tools || []).join(' · '))}</div>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    deck.querySelectorAll('.project-card').forEach((card) => {
      const open = () => {
        const found = projects.find((p) => p.id === card.dataset.id);
        if (found) openModal(found);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  /* Animações sutis de scroll estilo Pinterest (títulos vazado->sólido + palavras + paralaxe 3D) */
  function initScrollChoreography() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const reveals = [...document.querySelectorAll('[data-outline-reveal]')];
    const words = [...document.querySelectorAll('#about-manifesto .word')];
    const ornaments = [...document.querySelectorAll('.ornament-3d')];
    const aboutSec = document.getElementById('sobre');

    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight || 900;

      // 1. Títulos gigantes SOBRE MIM & PROJETOS preenchendo de vazado -> branco sólido
      for (const el of reveals) {
        const rect = el.getBoundingClientRect();
        const prog = Math.max(0.08, Math.min(1, (vh * 0.92 - rect.top) / (vh * 0.44)));
        el.style.setProperty('--reveal', prog.toFixed(3));
      }

      // 2. Palavras do manifesto SOBRE MIM acendendo conforme o scroll
      if (aboutSec && words.length) {
        const rect = aboutSec.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1.15, (vh * 0.85 - rect.top) / (vh * 0.65)));
        words.forEach((w, i) => {
          const threshold = (i / words.length) * 0.95;
          const lit = progress >= threshold;
          w.style.opacity = lit ? '1' : '0.26';
        });
      }

      // 3. Paralaxe suave nos 4 ornamentos 3D dos cantos
      if (aboutSec && ornaments.length) {
        const rect = aboutSec.getBoundingClientRect();
        const centerDelta = rect.top + rect.height * 0.5 - vh * 0.5;
        ornaments.forEach((orn) => {
          const factor = Number(orn.dataset.parallax || 0.12);
          orn.style.transform = `translate3d(0, ${(centerDelta * factor).toFixed(1)}px, 0)`;
        });
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  function openModal(project) {
    const modal = document.getElementById('case-modal');
    const body = document.getElementById('modal-body');
    if (!modal || !body) return;

    const waBase = (profile.links?.whatsapp || 'https://wa.me/5581989300174').split('?')[0];
    const waText = encodeURIComponent(
      `Olá Emily! Vi o projeto "${project.title}" no seu portfólio e gostaria de conversar.`
    );

    const hasHeroVideo = Boolean(project.video?.youtubeId && project.video?.replaceHero);
    const renderInlineVideo = (vid) => `
      <div class="modal-video-frame">
        <iframe
          src="https://www.youtube.com/embed/${esc(vid.youtubeId)}?rel=0&modestbranding=1&playsinline=1"
          title="${esc(vid.title || project.title)}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        ></iframe>
      </div>
    `;

    body.innerHTML = `
      ${
        hasHeroVideo
          ? `<div class="modal-hero-video">${renderInlineVideo(project.video)}</div>`
          : `
        <div class="modal-hero">
          ${
            project.coverImage
              ? `<img src="${esc(project.coverImage)}" alt="${esc(project.title)}" />`
              : renderArtCover(project)
          }
        </div>
      `
      }

      <div class="project-meta" style="margin-bottom:10px;">
        <span class="project-cat-tag">${esc(project.categoryLabel)}</span>
        <span>${esc(project.client)} · ${esc(project.year)}</span>
      </div>

      <h2 id="modal-title" style="font-family:var(--font-display); font-size:clamp(24px,3vw,32px); line-height:1.15; margin:0 0 12px;">
        ${esc(project.title)}
      </h2>
      <p style="margin:0; color:var(--muted); font-size:15px;">${esc(project.summary)}</p>

      <div class="modal-grid">
        <div class="modal-box">
          <h4>O Desafio</h4>
          <p>${esc(project.challenge)}</p>
        </div>
        <div class="modal-box">
          <h4>A Solução Visual</h4>
          <p>${esc(project.solution)}</p>
        </div>
      </div>

      <div style="margin-bottom:18px;">
        <div style="font-family:var(--font-mono); font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:var(--muted); margin-bottom:10px;">Entregáveis</div>
        <div class="tag-row">
          ${(project.deliverables || []).map((d) => `<span class="tag-chip">${esc(d)}</span>`).join('')}
        </div>
      </div>

      ${
        project.palette?.length
          ? `
        <div style="font-family:var(--font-mono); font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:var(--muted); margin-bottom:6px;">Paleta do Projeto</div>
        <div class="modal-palette">
          ${project.palette
            .map((hex) => `<span class="modal-swatch"><i style="background:${esc(hex)}"></i>${esc(hex)}</span>`)
            .join('')}
        </div>
      `
          : ''
      }

      ${
        project.video?.youtubeId && !hasHeroVideo
          ? `
        <div class="modal-video-section">
          <div class="modal-video-head">
            <span>Vídeo de Apresentação</span>
          </div>
          ${renderInlineVideo(project.video)}
        </div>
      `
          : ''
      }

      ${
        Array.isArray(project.gallery) && project.gallery.length
          ? `
        <div class="modal-gallery">
          <div class="modal-gallery-head">
            <span>Apresentação do Projeto</span>
            <small>${project.gallery.length} ${project.gallery.length === 1 ? 'prancha' : 'pranchas'} · clique para ampliar</small>
          </div>
          <div class="modal-gallery-grid ${project.gallery.length === 1 ? 'is-single' : ''}">
            ${project.gallery
              .map(
                (item) => `
              <figure
                class="modal-gallery-card"
                data-zoom-src="${esc(item.src)}"
                data-zoom-alt="${esc(item.label || project.title)}"
                tabindex="0"
                role="button"
                aria-label="Ampliar: ${esc(item.label || project.title)}"
              >
                <div class="modal-gallery-img-wrap">
                  <img src="${esc(item.src)}" alt="${esc(item.label || project.title)}" loading="lazy" />
                </div>
                ${item.label ? `<figcaption>${esc(item.label)}</figcaption>` : ''}
              </figure>
            `
              )
              .join('')}
          </div>
        </div>
      `
          : ''
      }

      <div class="modal-actions">
        ${
          project.behanceUrl
            ? `<a href="${esc(project.behanceUrl)}" class="btn btn-primary" target="_blank" rel="noopener">Ver Apresentação no Behance ↗</a>`
            : `<a href="${esc(profile.links?.behance || 'https://www.behance.net/emilysilvadesigner')}" class="btn btn-secondary" target="_blank" rel="noopener">Ver Perfil no Behance ↗</a>`
        }
        <a href="${waBase}?text=${waText}" class="btn btn-ghost" target="_blank" rel="noopener">
          Solicitar projeto parecido
        </a>
      </div>
    `;

    body.querySelectorAll('[data-zoom-src]').forEach((el) => {
      const trigger = () => openPhotoLightbox(el.dataset.zoomSrc, el.dataset.zoomAlt);
      el.addEventListener('click', trigger);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trigger();
        }
      });
    });

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const modal = document.getElementById('case-modal');
    const body = document.getElementById('modal-body');
    if (!modal) return;
    modal.hidden = true;
    if (body) body.innerHTML = '';
    document.body.style.overflow = '';
  }

  function initEvents() {
    const closeBtn = document.getElementById('modal-close');
    const modal = document.getElementById('case-modal');
    const lbClose = document.getElementById('lightbox-close');
    const lightbox = document.getElementById('photo-lightbox');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }
    if (lbClose) lbClose.addEventListener('click', closePhotoLightbox);
    if (lightbox) {
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closePhotoLightbox();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const lb = document.getElementById('photo-lightbox');
        if (lb && !lb.hidden) {
          closePhotoLightbox();
        } else {
          closeModal();
        }
      }
    });

    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (toggle && drawer) {
      toggle.addEventListener('click', () => {
        const expanded = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!expanded));
        drawer.hidden = expanded;
      });
      drawer.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          toggle.setAttribute('aria-expanded', 'false');
          drawer.hidden = true;
        });
      });
    }
  }

  async function boot() {
    applyProfile();
    if (typeof window.initRealHero3D === 'function') {
      window.initRealHero3D();
    }
    initEvents();

    if (location.protocol.startsWith('http')) {
      try {
        const res = await fetch('data/projects.json', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json) && json.length) projects = json;
        }
      } catch {
        // fallback silencioso para window.EMILY_PROJECTS
      }
    }

    renderMarqueeReel();
    renderFilters();
    renderProjects();
    initScrollChoreography();
  }

  boot();
})();
