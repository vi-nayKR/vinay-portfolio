import { portfolioData } from './data/portfolio.js';

const THEMES = [
  { id: 'light', label: 'Light', icon: 'sun' },
  { id: 'dark', label: 'Dark', icon: 'moon' },
  { id: 'system', label: 'System', icon: 'monitor' },
];

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

const PROJECT_FILTERS = [
  { id: 'all', label: 'All Projects' },
  { id: 'fullstack', label: 'Full-Stack & SaaS' },
  { id: 'backend', label: 'Backend & Distributed' },
  { id: 'cloud', label: 'Cloud & K8s' },
];

const ICONS = {
  sun: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  monitor: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8m-4-4v4"/></svg>`,
  menu: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  close: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  arrowUpRight: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>`,
  fileText: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  download: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  send: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>`,
  phone: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  mail: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  globe: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
};

let activeSectionId = 'about';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function getPreferredTheme() {
  try {
    const saved = localStorage.getItem('theme');
    if (saved && THEMES.some((t) => t.id === saved)) return saved;
  } catch {
    // Storage unavailable
  }
  return 'system';
}

function resolveTheme(themeId) {
  if (themeId === 'system') {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return themeId;
}

function moveSlidingIndicator(containerSelector, activeSelector, indicatorSelector) {
  const container = document.querySelector(containerSelector);
  const indicator = document.querySelector(indicatorSelector);
  const activeEl = container?.querySelector(activeSelector);
  if (!container || !indicator || !activeEl) return;

  const containerRect = container.getBoundingClientRect();
  const activeRect = activeEl.getBoundingClientRect();
  if (containerRect.width === 0 || activeRect.width === 0) return;

  const offsetLeft = activeRect.left - containerRect.left;
  indicator.style.width = `${activeRect.width}px`;
  indicator.style.transform = `translateX(${offsetLeft}px)`;
  indicator.classList.add('is-ready');
}

function syncAllIndicators() {
  moveSlidingIndicator('.nav-links', '[aria-current="true"]', '.nav-indicator');
  moveSlidingIndicator('.theme-switcher', '[aria-pressed="true"]', '.theme-indicator');
  moveSlidingIndicator('.filter-bar', '[aria-pressed="true"]', '.filter-indicator');
}

function applyTheme(themeId) {
  const resolved = resolveTheme(themeId);
  const root = document.documentElement;
  root.classList.remove('theme-light', 'theme-dark');
  root.classList.add(`theme-${resolved}`);
  root.dataset.theme = themeId;

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', resolved === 'dark' ? '#070b14' : '#f8fafc');
  }

  try {
    localStorage.setItem('theme', themeId);
  } catch {
    // Storage unavailable
  }

  document.querySelectorAll('[data-theme-id]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.themeId === themeId));
  });

  requestAnimationFrame(() => {
    moveSlidingIndicator('.theme-switcher', '[aria-pressed="true"]', '.theme-indicator');
  });
}

function setActiveNav(sectionId) {
  if (!sectionId) return;
  activeSectionId = sectionId;
  document.querySelectorAll('[data-nav-link]').forEach((link) => {
    link.setAttribute('aria-current', String(link.dataset.navLink === sectionId));
  });
  document.querySelectorAll('[data-mobile-link]').forEach((link) => {
    link.setAttribute('aria-current', String(link.dataset.mobileLink === sectionId));
  });
  moveSlidingIndicator('.nav-links', '[aria-current="true"]', '.nav-indicator');
}

function renderProjectsGrid(filterId) {
  const container = document.getElementById('projects-grid');
  if (!container) return;

  const filtered =
    filterId === 'all'
      ? portfolioData.projects
      : portfolioData.projects.filter((p) => p.category === filterId);

  container.innerHTML = filtered
    .map((project) => {
      const isFeatured = filterId === 'all' && project.id === 'medha';
      const bullets = Array.isArray(project.bullets) ? project.bullets : [];
      const hasRepo = Boolean(project.repoUrl);

      return `
      <article class="card project-card${isFeatured ? ' project-card--featured' : ''}" data-project-card data-project-id="${escapeHtml(project.id)}">
        <div class="project-card-main">
          <div class="project-head">
            <div class="project-meta-row">
              <span class="chip chip-accent">${escapeHtml(project.badge)}</span>
              ${project.period ? `<span class="project-period">${escapeHtml(project.period)}</span>` : ''}
            </div>
            <h3 class="project-title">${escapeHtml(project.title)}</h3>
            ${project.subtitle ? `<p class="project-subtitle">${escapeHtml(project.subtitle)}</p>` : ''}
          </div>
          ${
            bullets.length > 0
              ? `<ul class="project-bullets${isFeatured ? ' project-bullets--grid' : ''}">
                  ${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
                </ul>`
              : ''
          }
        </div>
        <div class="project-card-foot">
          <div class="chips" aria-label="${escapeHtml(project.title)} tech stack">
            ${project.stack.map((tech) => `<span class="chip">${escapeHtml(tech)}</span>`).join('')}
          </div>
          ${
            hasRepo
              ? `<div class="project-links">
                  <a class="btn btn-sm" href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer">
                    ${escapeHtml(project.repoLabel || 'GitHub')} ${ICONS.arrowUpRight}
                  </a>
                </div>`
              : ''
          }
        </div>
      </article>`;
    })
    .join('');
}

function renderApp() {
  const { profile, skills, experience, education, publication, contact } = portfolioData;
  const currentTheme = getPreferredTheme();

  const identityLinks = [
    { label: profile.phone, href: profile.phoneHref, icon: ICONS.phone, external: false },
    { label: profile.email, href: profile.emailHref, icon: ICONS.mail, external: false },
    { label: profile.linkedinLabel, href: profile.linkedinUrl, icon: ICONS.arrowUpRight, external: true },
    { label: profile.githubLabel, href: profile.githubUrl, icon: ICONS.arrowUpRight, external: true },
    { label: profile.portfolioLabel, href: profile.portfolioUrl, icon: ICONS.globe, external: true },
  ];

  const app = document.getElementById('app');
  app.innerHTML = `
    <header class="site-header" id="site-header">
      <div class="container nav-inner">
        <a href="#about" class="brand" data-smooth-target="about" aria-label="${escapeHtml(profile.name)} — Home">
          <span class="brand-monogram" aria-hidden="true">VKR</span>
          <span class="brand-name">${escapeHtml(profile.name)}</span>
        </a>

        <nav class="nav-links" aria-label="Primary navigation">
          <span class="nav-indicator" aria-hidden="true"></span>
          ${NAV_ITEMS.map(
            (item, idx) =>
              `<a class="nav-link" href="#${item.id}" data-nav-link="${item.id}" data-smooth-target="${item.id}" ${idx === 0 ? 'aria-current="true"' : ''}>${escapeHtml(item.label)}</a>`
          ).join('')}
        </nav>

        <div class="nav-actions">
          <div class="theme-switcher" role="group" aria-label="Theme switcher">
            <span class="theme-indicator" aria-hidden="true"></span>
            ${THEMES.map(
              (t) => `
              <button
                type="button"
                class="theme-btn"
                data-theme-id="${t.id}"
                data-theme-choice="${t.id}"
                aria-pressed="${String(t.id === currentTheme)}"
                aria-label="${escapeHtml(t.label)} theme"
                title="${escapeHtml(t.label)} theme"
              >
                ${ICONS[t.icon]}
                <span class="theme-label">${escapeHtml(t.label)}</span>
              </button>`
            ).join('')}
          </div>

          <button
            type="button"
            class="menu-toggle"
            id="menu-toggle"
            aria-expanded="false"
            aria-controls="mobile-nav-wrap"
            aria-label="Toggle navigation menu"
          >
            ${ICONS.menu}
          </button>
        </div>
      </div>

      <div id="mobile-nav-wrap" class="mobile-nav-wrap" aria-hidden="true">
        <nav id="mobile-nav" class="mobile-nav container" aria-label="Mobile navigation">
          ${NAV_ITEMS.map(
            (item, idx) =>
              `<a class="nav-link" href="#${item.id}" data-mobile-link="${item.id}" data-smooth-target="${item.id}" ${idx === 0 ? 'aria-current="true"' : ''}>${escapeHtml(item.label)}</a>`
          ).join('')}
        </nav>
      </div>

      <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>
    </header>

    <main>
      <!-- Hero / Identity -->
      <section id="about" class="hero">
        <div class="hero-backdrop" aria-hidden="true"></div>
        <div class="container">
          <div class="hero-grid">
            <div class="hero-copy">
              <div class="status-pill">
                <span class="status-dot" aria-hidden="true"></span>
                <span>${escapeHtml(profile.availability)} · ${escapeHtml(profile.location)}</span>
              </div>

              <h1 class="hero-title">${escapeHtml(profile.name)}</h1>
              <p class="hero-role">${escapeHtml(profile.role)}</p>
              <p class="hero-summary">${escapeHtml(profile.summary)}</p>

              <div class="hero-actions">
                <a class="btn btn-primary" href="#projects" data-smooth-target="projects">View Projects</a>
                <button type="button" class="btn" id="open-resume-btn">${ICONS.fileText} Preview Resume</button>
                <a class="btn" href="${escapeHtml(profile.resumeUrl)}" download>${ICONS.download} Download PDF</a>
                <a class="btn" href="${escapeHtml(profile.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub ${ICONS.arrowUpRight}</a>
              </div>

              <div class="identity-strip" aria-label="Direct identity and profile links">
                ${identityLinks
                  .map(
                    (item) => `
                    <a
                      class="identity-link"
                      href="${escapeHtml(item.href)}"
                      ${item.external ? 'target="_blank" rel="noopener noreferrer"' : ''}
                    >
                      ${item.icon}
                      <span>${escapeHtml(item.label)}</span>
                    </a>`
                  )
                  .join('')}
              </div>

              <div class="hero-stack" aria-label="Core stack">
                ${profile.stackHighlight.map((item) => `<span class="chip chip-accent">${escapeHtml(item)}</span>`).join('')}
              </div>
            </div>

            <div class="hero-portrait-col">
              <div class="portrait-card">
                <div class="hud-avatar-wrap">
                  <div class="hud-avatar-glow" aria-hidden="true"></div>
                  <div class="hud-frame">
                    <span class="hud-corner hud-tl" aria-hidden="true"></span>
                    <span class="hud-corner hud-tr" aria-hidden="true"></span>
                    <span class="hud-corner hud-bl" aria-hidden="true"></span>
                    <span class="hud-corner hud-br" aria-hidden="true"></span>
                    <div class="hud-photo">
                      <img
                        id="hero-avatar-dark"
                        class="hud-photo-img hud-photo-dark"
                        src="${escapeHtml(profile.avatarDark)}"
                        onerror="this.onerror=null;this.src='${escapeHtml(profile.avatarFallback)}'"
                        alt="${escapeHtml(profile.name)} portrait"
                        width="240"
                        height="240"
                      />
                      <img
                        id="hero-avatar-light"
                        class="hud-photo-img hud-photo-light"
                        src="${escapeHtml(profile.avatarLight)}"
                        onerror="this.onerror=null;this.src='${escapeHtml(profile.avatarFallback)}'"
                        alt="${escapeHtml(profile.name)} portrait"
                        width="240"
                        height="240"
                      />
                    </div>
                  </div>
                </div>
                <div class="portrait-meta">
                  <div class="portrait-meta-row">
                    <span class="portrait-meta-label">Experience</span>
                    <span class="portrait-meta-value">3+ Years</span>
                  </div>
                  <div class="portrait-meta-row">
                    <span class="portrait-meta-label">Primary Stack</span>
                    <span class="portrait-meta-value">Go · Node.js · .NET · React · Angular</span>
                  </div>
                  <div class="portrait-meta-row">
                    <span class="portrait-meta-label">Availability</span>
                    <span class="portrait-meta-value portrait-meta-status">${escapeHtml(profile.availability)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Technical Skills -->
      <section id="skills" class="section section-alt">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">01 · Technical Skills</div>
            <h2 class="section-title">Technical Skills</h2>
            <p class="section-subtitle">Production technologies across backend concurrency, enterprise frontends, relational &amp; cache engines, and cloud-native observability.</p>
          </div>
          <div class="grid-2 skills-grid">
            ${skills
              .map(
                (group) => `
                <article class="card skill-card" data-skill-group="${escapeHtml(group.id)}">
                  <div class="skill-card-head">
                    <h3 class="card-title">${escapeHtml(group.title)}</h3>
                    <span class="skill-index">${escapeHtml(group.index)}</span>
                  </div>
                  <div class="chips">
                    ${group.items.map((skill) => `<span class="chip">${escapeHtml(skill)}</span>`).join('')}
                  </div>
                </article>`
              )
              .join('')}
          </div>
        </div>
      </section>

      <!-- Professional Experience -->
      <section id="experience" class="section">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">02 · Experience</div>
            <h2 class="section-title">Professional Experience</h2>
            <p class="section-subtitle">3+ years delivering distributed MPC custody pipelines, real-time casino telemetry platforms, and modern React &amp; Angular frontends.</p>
          </div>
          <div class="timeline">
            ${experience
              .map((exp) => {
                const promotionNote = exp.promotionNote ? String(exp.promotionNote).trim() : '';
                return `
                <article class="card timeline-item" data-experience-card>
                  <div class="exp-header">
                    <div class="exp-heading">
                      <h3 class="exp-role-title">${escapeHtml(exp.role)}</h3>
                      <div class="exp-org-line">
                        <span class="exp-company">${escapeHtml(exp.company)}</span>
                        ${exp.legalEntity ? `<span class="exp-legal">(${escapeHtml(exp.legalEntity)})</span>` : ''}
                      </div>
                      ${promotionNote ? `<p class="exp-promotion">${escapeHtml(promotionNote)}</p>` : ''}
                    </div>
                    <div class="exp-meta-right">
                      <span class="exp-period">${escapeHtml(exp.period)}</span>
                      <span class="exp-location">${escapeHtml(exp.location)}</span>
                    </div>
                  </div>
                  <ul class="exp-bullets">
                    ${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
                  </ul>
                  <div class="chips" aria-label="${escapeHtml(exp.company)} technologies">
                    ${exp.tags.map((t) => `<span class="chip chip-accent">${escapeHtml(t)}</span>`).join('')}
                  </div>
                </article>`;
              })
              .join('')}
          </div>
        </div>
      </section>

      <!-- Projects -->
      <section id="projects" class="section section-alt">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">03 · Projects</div>
            <h2 class="section-title">Featured Projects</h2>
            <p class="section-subtitle">Independent multi-domain SaaS architecture, distributed Go financial microservices, and automated Kubernetes resilience tooling.</p>
          </div>

          <div class="filter-bar-wrap">
            <div class="filter-bar" role="group" aria-label="Filter projects by category">
              <span class="filter-indicator" aria-hidden="true"></span>
              ${PROJECT_FILTERS.map(
                (f, idx) => `
                <button
                  type="button"
                  class="filter-btn"
                  data-project-filter="${f.id}"
                  data-filter="${f.id}"
                  aria-pressed="${String(idx === 0)}"
                >
                  ${escapeHtml(f.label)}
                </button>`
              ).join('')}
            </div>
          </div>

          <div id="projects-grid" class="grid-2 projects-grid"></div>
        </div>
      </section>

      <!-- Education & Publication -->
      <section id="education" class="section">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">04 · Academic &amp; Research</div>
            <h2 class="section-title">Education &amp; Publication</h2>
          </div>

          <div class="research-grid">
            <article class="card education-card">
              <div class="education-main">
                <div class="card-meta-row">
                  <span class="chip chip-accent">${escapeHtml(education.period)}</span>
                  <span class="chip">CGPA: ${escapeHtml(education.cgpa)}</span>
                </div>
                <h3 class="card-title">${escapeHtml(education.degree)}</h3>
                <p class="card-subtitle">${escapeHtml(education.school)}</p>
              </div>
              <div class="education-resume-box">
                <p class="education-resume-copy">
                  Need the 1-page printable overview? Preview or download the ATS-friendly PDF resume directly.
                </p>
                <div class="project-links">
                  <button type="button" class="btn btn-sm btn-primary" id="open-resume-btn-2">${ICONS.fileText} Preview Resume</button>
                  <a class="btn btn-sm" href="${escapeHtml(profile.resumeUrl)}" download>${ICONS.download} Download PDF</a>
                </div>
              </div>
            </article>

            <article class="card publication-card">
              <div class="publication-main">
                <div class="card-meta-row">
                  <span class="chip chip-accent">${escapeHtml(publication.venue)}</span>
                  <span class="chip">${escapeHtml(publication.role)}</span>
                </div>
                <h3 class="card-title">${escapeHtml(publication.title)}</h3>
                <p class="doi-line">
                  DOI:
                  <a class="doi-link" href="${escapeHtml(publication.doiUrl)}" target="_blank" rel="noopener noreferrer">
                    ${escapeHtml(publication.doi)}
                  </a>
                </p>
              </div>
              <div class="project-links">
                <a class="btn btn-sm" href="${escapeHtml(publication.doiUrl)}" target="_blank" rel="noopener noreferrer">
                  View IEEE DOI ${ICONS.arrowUpRight}
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- Contact -->
      <section id="contact" class="section section-alt">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">05 · Contact</div>
            <h2 class="section-title">Get in Touch</h2>
            <p class="section-subtitle">${escapeHtml(contact.note)}</p>
          </div>

          <div class="contact-grid">
            <article class="card contact-channels-card">
              <h3 class="card-title">Direct Channels</h3>
              <div class="contact-list">
                ${contact.links
                  .map((item) => {
                    const isEmail = item.id === 'email' || item.label === 'Email';
                    const isExternal = Boolean(item.external);
                    const actionHtml = isEmail
                      ? `<button type="button" class="btn btn-sm" id="copy-email-btn">Copy</button>`
                      : `<a class="btn btn-sm" href="${escapeHtml(item.href)}" ${
                          isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''
                        }>${item.id === 'phone' ? 'Call' : 'Open'} ${ICONS.arrowUpRight}</a>`;

                    return `
                    <div class="contact-item">
                      <div class="contact-item-meta">
                        <div class="contact-item-label">${escapeHtml(item.label)}</div>
                        <a
                          class="contact-item-value"
                          href="${escapeHtml(item.href)}"
                          ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''}
                        >
                          ${escapeHtml(item.value)}
                        </a>
                      </div>
                      ${actionHtml}
                    </div>`;
                  })
                  .join('')}
              </div>
            </article>

            <article class="card contact-form-card">
              <h3 class="card-title contact-form-heading">Send a Message</h3>
              <form id="contact-form">
                <div class="form-field">
                  <label for="contact-name">Your Name</label>
                  <input id="contact-name" name="name" type="text" required placeholder="Jane Doe" autocomplete="name" />
                </div>
                <div class="form-field">
                  <label for="contact-email">Your Email</label>
                  <input id="contact-email" name="email" type="email" required placeholder="jane@company.com" autocomplete="email" />
                </div>
                <div class="form-field">
                  <label for="contact-message">Message</label>
                  <textarea id="contact-message" name="message" rows="4" required placeholder="Role, project details, or technical question..."></textarea>
                </div>
                <button type="submit" class="btn btn-primary">${ICONS.send} Prepare Email Draft</button>
                <div id="form-status" class="form-status" role="status" aria-live="polite"></div>
              </form>
            </article>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <span>© ${new Date().getFullYear()} ${escapeHtml(profile.name)} · ${escapeHtml(profile.role)}</span>
        <span class="footer-meta">
          <span>${escapeHtml(profile.location)} · ${escapeHtml(profile.availability)}</span>
          <span aria-hidden="true">·</span>
          <a href="${escapeHtml(profile.resumeUrl)}" target="_blank" rel="noopener noreferrer">Resume PDF</a>
        </span>
      </div>
    </footer>

    <dialog id="resume-dialog" class="resume-dialog" aria-labelledby="resume-dialog-title">
      <div class="dialog-head">
        <strong id="resume-dialog-title">Resume Preview — ${escapeHtml(profile.name)}</strong>
        <div class="dialog-actions">
          <a class="btn btn-sm btn-primary" href="${escapeHtml(profile.resumeUrl)}" download>${ICONS.download} Download PDF</a>
          <button type="button" class="btn btn-sm" id="close-resume-btn">Close</button>
        </div>
      </div>
      <div class="dialog-body">
        <img src="${escapeHtml(profile.resumePreview)}" alt="${escapeHtml(profile.name)} Resume Page 1" />
      </div>
    </dialog>
  `;

  renderProjectsGrid('all');
}

function bindEvents() {
  // Theme switching
  document.querySelectorAll('[data-theme-id]').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeId));
  });

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (getPreferredTheme() === 'system') applyTheme('system');
    });
  }

  // Mobile nav toggle with out-of-flow drawer
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNavWrap = document.getElementById('mobile-nav-wrap');
  const closeMobileNav = () => {
    if (!mobileNavWrap || !menuToggle) return;
    mobileNavWrap.classList.remove('is-open');
    mobileNavWrap.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.innerHTML = ICONS.menu;
  };

  if (menuToggle && mobileNavWrap) {
    menuToggle.addEventListener('click', () => {
      const open = mobileNavWrap.classList.toggle('is-open');
      mobileNavWrap.setAttribute('aria-hidden', String(!open));
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.innerHTML = open ? ICONS.close : ICONS.menu;
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNavWrap.classList.contains('is-open')) {
        closeMobileNav();
        menuToggle.focus({ preventScroll: true });
      }
    });

    document.addEventListener('click', (e) => {
      if (
        mobileNavWrap.classList.contains('is-open') &&
        !e.target.closest('#site-header')
      ) {
        closeMobileNav();
      }
    });
  }

  // Pure native anchor scrolling (no wheel/touch interception or custom rAF loops)
  document.querySelectorAll('[data-smooth-target]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.dataset.smoothTarget;
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;
      e.preventDefault();
      closeMobileNav();
      setActiveNav(targetId);
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
      if (history.replaceState) {
        history.replaceState(null, '', `#${targetId}`);
      }
    });
  });

  // Project filter buttons with sliding indicator
  document.querySelectorAll('[data-project-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.projectFilter;
      document.querySelectorAll('[data-project-filter]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      moveSlidingIndicator('.filter-bar', '[aria-pressed="true"]', '.filter-indicator');
      renderProjectsGrid(selected);
    });
  });

  // Resume preview dialog
  const dialog = document.getElementById('resume-dialog');
  const openButtons = [document.getElementById('open-resume-btn'), document.getElementById('open-resume-btn-2')];
  openButtons.forEach((btn) => {
    if (btn && dialog) {
      btn.addEventListener('click', () => dialog.showModal());
    }
  });
  const closeBtn = document.getElementById('close-resume-btn');
  if (closeBtn && dialog) {
    closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // Copy email
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(portfolioData.contact.email);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.textContent = 'Copy';
        }, 1800);
      } catch {
        copyBtn.textContent = portfolioData.contact.email;
      }
    });
  }

  // Mailto draft composer
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (form && status) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const message = String(data.get('message') || '').trim();

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
      const mailto = `mailto:${portfolioData.contact.email}?subject=${subject}&body=${body}`;

      window.open(mailto, '_blank', 'noopener,noreferrer');
      status.textContent = 'Draft prepared — send from your email app.';
    });
  }

  // Lightweight passive scroll UI + deterministic scroll-spy
  const headerEl = document.getElementById('site-header');
  const progressEl = document.getElementById('scroll-progress');
  const sectionEls = Array.from(document.querySelectorAll('main section[id]'));
  let scrollTicking = false;

  const updateScrollUI = () => {
    scrollTicking = false;
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (headerEl) {
      headerEl.classList.toggle('is-scrolled', scrollY > 12);
    }

    if (progressEl) {
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progressEl.style.transform = `scaleX(${ratio})`;
    }

    if (sectionEls.length > 0) {
      const headerHeight = headerEl ? headerEl.offsetHeight : 64;
      let nextSectionId = sectionEls[0].id;

      if (scrollY <= 24) {
        nextSectionId = sectionEls[0].id;
      } else if (docHeight > 0 && scrollY >= docHeight - 24) {
        nextSectionId = sectionEls[sectionEls.length - 1].id;
      } else {
        const triggerLine = headerHeight + 96;
        for (const sec of sectionEls) {
          if (sec.getBoundingClientRect().top <= triggerLine) {
            nextSectionId = sec.id;
          }
        }
      }

      if (nextSectionId !== activeSectionId) {
        setActiveNav(nextSectionId);
      }
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  // Keep sliding tab indicators aligned on resize & font load
  window.addEventListener('resize', () => {
    requestAnimationFrame(syncAllIndicators);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(syncAllIndicators));
  }
  requestAnimationFrame(syncAllIndicators);
}

renderApp();
bindEvents();
