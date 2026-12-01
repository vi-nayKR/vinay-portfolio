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
  { id: 'education', label: 'Research' },
  { id: 'contact', label: 'Contact' },
];

const PROJECT_FILTERS = [
  { id: 'all', label: 'All Projects' },
  { id: 'backend', label: 'Backend & Ledger' },
  { id: 'cloud', label: 'Cloud & K8s' },
  { id: 'fullstack', label: 'Full-Stack & ML' },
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
};

let activeSectionId = 'about';
let isProgrammaticScroll = false;
let scrollAnimationFrame = 0;

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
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
    themeMeta.setAttribute('content', resolved === 'dark' ? '#000000' : '#ffffff');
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
  activeSectionId = sectionId;
  document.querySelectorAll('[data-nav-link]').forEach((link) => {
    link.setAttribute('aria-current', String(link.dataset.navLink === sectionId));
  });
  document.querySelectorAll('[data-mobile-link]').forEach((link) => {
    link.setAttribute('aria-current', String(link.dataset.mobileLink === sectionId));
  });
  moveSlidingIndicator('.nav-links', '[aria-current="true"]', '.nav-indicator');
}

let wheelTargetY = 0;
let wheelCurrentY = 0;
let wheelRaf = 0;

function cancelWheelInertia() {
  if (wheelRaf) {
    cancelAnimationFrame(wheelRaf);
    wheelRaf = 0;
  }
  wheelTargetY = window.scrollY;
  wheelCurrentY = window.scrollY;
}

function setupFluidWheelScroll() {
  if (prefersReducedMotion()) return;
  if ('ontouchstart' in window && navigator.maxTouchPoints > 0 && window.innerWidth < 1024) return;

  wheelCurrentY = window.scrollY;
  wheelTargetY = window.scrollY;

  const tick = () => {
    const diff = wheelTargetY - wheelCurrentY;
    if (Math.abs(diff) < 0.45) {
      window.scrollTo(0, Math.round(wheelTargetY));
      wheelCurrentY = wheelTargetY;
      wheelRaf = 0;
      return;
    }
    wheelCurrentY += diff * 0.13;
    window.scrollTo(0, wheelCurrentY);
    wheelRaf = requestAnimationFrame(tick);
  };

  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) return;
      const openDialog = document.querySelector('dialog[open]');
      if (openDialog) return;
      if (e.target.closest('.filter-bar-wrap') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      e.preventDefault();
      if (scrollAnimationFrame) {
        cancelAnimationFrame(scrollAnimationFrame);
        scrollAnimationFrame = 0;
        isProgrammaticScroll = false;
      }

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (!wheelRaf) {
        wheelCurrentY = window.scrollY;
        wheelTargetY = window.scrollY;
      }
      const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      wheelTargetY = Math.min(maxScroll, Math.max(0, wheelTargetY + delta));

      if (!wheelRaf) {
        wheelRaf = requestAnimationFrame(tick);
      }
    },
    { passive: false }
  );

  window.addEventListener('pointerdown', cancelWheelInertia, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
      cancelWheelInertia();
    }
  });
}

function smoothScrollToSection(sectionId) {
  const target = document.getElementById(sectionId);
  if (!target) return;

  setActiveNav(sectionId);
  cancelWheelInertia();

  const header = document.querySelector('.site-header');
  const headerOffset = (header ? header.offsetHeight : 64) + 16;
  const targetTop = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset);

  if (prefersReducedMotion()) {
    window.scrollTo(0, targetTop);
    return;
  }

  if (scrollAnimationFrame) {
    cancelAnimationFrame(scrollAnimationFrame);
  }

  const startY = window.scrollY;
  const distance = targetTop - startY;
  if (Math.abs(distance) < 4) return;

  const duration = Math.min(820, Math.max(440, Math.abs(distance) * 0.46));
  const startTime = performance.now();
  isProgrammaticScroll = true;

  const easeInOutQuart = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeInOutQuart(progress);
    const nextY = startY + distance * eased;
    window.scrollTo(0, nextY);
    wheelCurrentY = nextY;
    wheelTargetY = nextY;

    if (progress < 1) {
      scrollAnimationFrame = requestAnimationFrame(step);
    } else {
      scrollAnimationFrame = 0;
      setTimeout(() => {
        isProgrammaticScroll = false;
      }, 80);
    }
  }

  scrollAnimationFrame = requestAnimationFrame(step);
}

function renderProjectsGrid(filterId) {
  const container = document.getElementById('projects-grid');
  if (!container) return;

  const filtered =
    filterId === 'all'
      ? portfolioData.projects
      : portfolioData.projects.filter((p) => p.category === filterId);

  container.innerHTML = filtered
    .map(
      (project, idx) => `
      <article class="card project-card" data-project-card style="animation-delay: ${idx * 55}ms">
        <div>
          <div class="project-head">
            <span class="chip chip-accent">${escapeHtml(project.badge)}</span>
            <h3 class="project-title">${escapeHtml(project.title)}</h3>
          </div>
          <p class="project-summary">${escapeHtml(project.summary)}</p>
        </div>
        <div>
          <div class="chips">
            ${project.stack.map((tech) => `<span class="chip">${escapeHtml(tech)}</span>`).join('')}
          </div>
          <div class="project-links">
            ${project.links
              .map(
                (link) => `
                <a class="btn btn-sm" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">
                  ${escapeHtml(link.label)} ${ICONS.arrowUpRight}
                </a>`
              )
              .join('')}
          </div>
        </div>
      </article>`
    )
    .join('');
}

function renderApp() {
  const { profile, skills, experience, education, publication, leetcode, contact } = portfolioData;
  const currentTheme = getPreferredTheme();

  const app = document.getElementById('app');
  app.innerHTML = `
    <header class="site-header" id="site-header">
      <div class="container nav-inner">
        <a href="#about" class="brand" data-smooth-target="about" aria-label="Vinay K R — Home">
          <span class="brand-script">Vinay</span>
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
                aria-pressed="${String(t.id === currentTheme)}"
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

      <div id="mobile-nav-wrap" class="mobile-nav-wrap">
        <nav id="mobile-nav" class="mobile-nav" aria-label="Mobile navigation">
          ${NAV_ITEMS.map(
            (item, idx) =>
              `<a class="nav-link" href="#${item.id}" data-mobile-link="${item.id}" data-smooth-target="${item.id}" ${idx === 0 ? 'aria-current="true"' : ''}>${escapeHtml(item.label)}</a>`
          ).join('')}
        </nav>
      </div>

      <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>
    </header>

    <main>
      <!-- Hero / About -->
      <section id="about" class="hero">
        <div class="hero-backdrop" aria-hidden="true"></div>
        <div class="container">
          <div class="hero-grid">
            <div>
              <h1 class="hero-title">
                Hi, I'm <span class="gradient-text">${escapeHtml(profile.name)}</span>
              </h1>
              <p class="hero-role">${escapeHtml(profile.role)} · ${escapeHtml(profile.subtitle)}</p>
              <p class="hero-summary">${escapeHtml(profile.summary)}</p>

              <div class="hero-actions">
                <a class="btn btn-primary" href="#projects" data-smooth-target="projects">View Projects</a>
                <button type="button" class="btn" id="open-resume-btn">${ICONS.fileText} Preview Resume</button>
                <a class="btn" href="${escapeHtml(profile.resumeUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.download} PDF</a>
                <a class="btn" href="${escapeHtml(contact.links[1].href)}" target="_blank" rel="noopener noreferrer">GitHub ${ICONS.arrowUpRight}</a>
              </div>

              <div class="chips" aria-label="Core stack">
                ${profile.stackHighlight.map((item) => `<span class="chip chip-accent">${escapeHtml(item)}</span>`).join('')}
              </div>
            </div>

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
                    alt="${escapeHtml(profile.name)}"
                    width="212"
                    height="212"
                  />
                  <img
                    id="hero-avatar-light"
                    class="hud-photo-img hud-photo-light"
                    src="${escapeHtml(profile.avatarLight)}"
                    onerror="this.onerror=null;this.src='${escapeHtml(profile.avatarFallback)}'"
                    alt="${escapeHtml(profile.name)}"
                    width="212"
                    height="212"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="leetcode-strip" aria-label="Problem solving summary">
            <div class="leetcode-stats" id="leetcode-stats">
              <span><strong>LeetCode:</strong> ${leetcode.snapshot.solved.All} solved (${leetcode.snapshot.solved.Easy}E / ${leetcode.snapshot.solved.Medium}M / ${leetcode.snapshot.solved.Hard}H)</span>
              <span><strong>NeetCode 250:</strong> ${leetcode.snapshot.neetcode['NEETCODE 250'].solved}/${leetcode.snapshot.neetcode['NEETCODE 250'].total}</span>
            </div>
            <a class="leetcode-link" href="${escapeHtml(leetcode.profileUrl)}" target="_blank" rel="noopener noreferrer">
              leetcode.com/u/vi-nayKR ${ICONS.arrowUpRight}
            </a>
          </div>
        </div>
      </section>

      <!-- Skills -->
      <section id="skills" class="section section-alt reveal">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">01 · Tech Stack</div>
            <h2 class="section-title">Technical Skills</h2>
            <p class="section-subtitle">Production technologies used across fintech, regulated gaming, and SaaS platforms.</p>
          </div>
          <div class="grid-2">
            ${skills
              .map(
                (group) => `
                <article class="card">
                  <div class="skill-card-head">
                    <h3 class="project-title">${escapeHtml(group.title)}</h3>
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

      <!-- Experience -->
      <section id="experience" class="section reveal">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">02 · Career</div>
            <h2 class="section-title">Professional Experience</h2>
            <p class="section-subtitle">3.5+ years shipping reliable backend systems, custody policy engines, and enterprise web frontends.</p>
          </div>
          <div class="timeline">
            ${experience
              .map(
                (exp) => `
                <article class="card timeline-item" data-experience-card>
                  <div class="exp-top">
                    <h3 class="exp-company">${escapeHtml(exp.company)}</h3>
                    <span class="exp-period">${escapeHtml(exp.period)}</span>
                  </div>
                  <p class="exp-role">${escapeHtml(exp.role)} · ${escapeHtml(exp.meta)} · ${escapeHtml(exp.location)}</p>
                  <ul class="exp-bullets">
                    ${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
                  </ul>
                  <div class="chips">
                    ${exp.tags.map((t) => `<span class="chip chip-accent">${escapeHtml(t)}</span>`).join('')}
                  </div>
                </article>`
              )
              .join('')}
          </div>
        </div>
      </section>

      <!-- Projects -->
      <section id="projects" class="section section-alt reveal">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">03 · Engineering Work</div>
            <h2 class="section-title">Featured Projects</h2>
            <p class="section-subtitle">Public repositories aligned with my resume and GitHub profile.</p>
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
                  aria-pressed="${String(idx === 0)}"
                >
                  ${escapeHtml(f.label)}
                </button>`
              ).join('')}
            </div>
          </div>

          <div id="projects-grid" class="grid-2"></div>
        </div>
      </section>

      <!-- Education & Publication -->
      <section id="education" class="section reveal">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">04 · Academic &amp; Research</div>
            <h2 class="section-title">Education &amp; Publication</h2>
          </div>

          <div class="research-grid">
            <article class="card">
              <div class="project-head">
                <span class="chip chip-accent">${escapeHtml(publication.venue)}</span>
                <h3 class="project-title">${escapeHtml(publication.title)}</h3>
              </div>
              <p class="project-summary">${escapeHtml(publication.summary)}</p>
              <p class="doi-line">DOI: ${escapeHtml(publication.doi)}</p>
              <div class="project-links">
                ${publication.links
                  .map(
                    (link) => `
                    <a class="btn btn-sm" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">
                      ${escapeHtml(link.label)} ${ICONS.arrowUpRight}
                    </a>`
                  )
                  .join('')}
              </div>
              <div class="research-thumb">
                <img src="${escapeHtml(publication.thumbnail)}" alt="Market-data terminal and ML forecast visualization" />
              </div>
            </article>

            <article class="card education-card">
              <div>
                <div class="eyebrow" style="margin-bottom: 0.4rem;">Undergraduate Degree</div>
                <h3 class="project-title">${escapeHtml(education.degree)}</h3>
                <p class="project-summary">${escapeHtml(education.school)}</p>
                <div class="chips" style="margin-top: 1rem;">
                  <span class="chip chip-accent">${escapeHtml(education.period)}</span>
                  <span class="chip">CGPA: ${escapeHtml(education.cgpa)}</span>
                </div>
              </div>
              <div class="education-resume-box">
                <p class="project-summary" style="margin-top: 0; font-size: 0.86rem;">
                  Want the full 1-page printable overview? View or download the latest PDF resume directly.
                </p>
                <div class="project-links">
                  <button type="button" class="btn btn-sm btn-primary" id="open-resume-btn-2">${ICONS.fileText} Preview Resume</button>
                  <a class="btn btn-sm" href="${escapeHtml(profile.resumeUrl)}" download>${ICONS.download} PDF</a>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- Contact -->
      <section id="contact" class="section section-alt reveal">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">05 · Connect</div>
            <h2 class="section-title">Get in Touch</h2>
            <p class="section-subtitle">${escapeHtml(contact.note)}</p>
          </div>

          <div class="contact-grid">
            <article class="card">
              <h3 class="project-title">Direct Channels</h3>
              <div class="contact-list">
                ${contact.links
                  .map(
                    (item) => `
                    <div class="contact-item">
                      <div class="contact-item-meta">
                        <div class="contact-item-label">${escapeHtml(item.label)}</div>
                        <a
                          class="contact-item-value"
                          href="${escapeHtml(item.href)}"
                          ${item.external ? 'target="_blank" rel="noopener noreferrer"' : ''}
                        >
                          ${escapeHtml(item.value)}
                        </a>
                      </div>
                      ${
                        item.label === 'Email'
                          ? `<button type="button" class="btn btn-sm" id="copy-email-btn">Copy</button>`
                          : `<a class="btn btn-sm" href="${escapeHtml(item.href)}" target="_blank" rel="noopener noreferrer">Open ${ICONS.arrowUpRight}</a>`
                      }
                    </div>`
                  )
                  .join('')}
              </div>
            </article>

            <article class="card">
              <h3 class="project-title" style="margin-bottom: 0.85rem;">Send a Message</h3>
              <form id="contact-form">
                <div class="form-field">
                  <label for="contact-name">Your Name</label>
                  <input id="contact-name" name="name" type="text" required placeholder="Jane Doe" />
                </div>
                <div class="form-field">
                  <label for="contact-email">Your Email</label>
                  <input id="contact-email" name="email" type="email" required placeholder="jane@company.com" />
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
        <span>© ${new Date().getFullYear()} ${escapeHtml(profile.name)} · Full Stack Engineer</span>
        <span>${escapeHtml(profile.location)} · <a href="${escapeHtml(profile.resumeUrl)}" target="_blank" rel="noopener noreferrer">Resume PDF</a></span>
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
        <img src="${escapeHtml(profile.resumePreview)}" alt="Vinay K R Resume Page 1" />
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

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (getPreferredTheme() === 'system') applyTheme('system');
  });

  // Mobile nav toggle with smooth drawer
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNavWrap = document.getElementById('mobile-nav-wrap');
  const closeMobileNav = () => {
    if (!mobileNavWrap || !menuToggle) return;
    mobileNavWrap.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.innerHTML = ICONS.menu;
  };

  if (menuToggle && mobileNavWrap) {
    menuToggle.addEventListener('click', () => {
      const open = mobileNavWrap.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.innerHTML = open ? ICONS.close : ICONS.menu;
    });
  }

  // Smooth scrolling & animated tab movement on all section links
  document.querySelectorAll('[data-smooth-target]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.dataset.smoothTarget;
      if (!targetId) return;
      e.preventDefault();
      closeMobileNav();
      smoothScrollToSection(targetId);
      if (history.replaceState) {
        history.replaceState(null, '', `#${targetId}`);
      }
    });
  });

  // Project filter buttons with sliding indicator & card animation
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

  // Honest mailto draft form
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

  // Fluid wheel inertia scroll + scroll progress bar + subtle hero glow parallax
  setupFluidWheelScroll();
  const headerEl = document.getElementById('site-header');
  const progressEl = document.getElementById('scroll-progress');
  const heroBackdrop = document.querySelector('.hero-backdrop');
  let scrollTicking = false;

  const updateScrollUI = () => {
    scrollTicking = false;
    const scrollY = window.scrollY;
    if (headerEl) {
      headerEl.classList.toggle('is-scrolled', scrollY > 12);
    }
    if (progressEl) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progressEl.style.transform = `scaleX(${ratio})`;
    }
    if (heroBackdrop && scrollY < 700 && !prefersReducedMotion()) {
      heroBackdrop.style.transform = `translate3d(0, ${scrollY * 0.16}px, 0)`;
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

  // Scroll-spy + section reveal via IntersectionObserver
  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScroll) return;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id !== activeSectionId) {
            setActiveNav(entry.target.id);
          }
        }
      },
      { rootMargin: '-32% 0px -56% 0px' }
    );
    sections.forEach((sec) => spy.observe(sec));

    const revealer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll('.reveal').forEach((el) => revealer.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  }

  // Keep sliding tab indicators aligned on resize & font load
  window.addEventListener('resize', () => {
    requestAnimationFrame(syncAllIndicators);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(syncAllIndicators));
  }
  requestAnimationFrame(syncAllIndicators);
}

async function hydrateLeetCodeStats() {
  const container = document.getElementById('leetcode-stats');
  if (!container) return;

  try {
    const res = await fetch(portfolioData.leetcode.liveUrl, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    const solved = data?.solved;
    const nc250 = data?.neetcode?.['NEETCODE 250'];
    if (!solved || typeof solved.All !== 'number') return;

    const parts = [
      `<span><strong>LeetCode:</strong> ${escapeHtml(solved.All)} solved (${escapeHtml(solved.Easy)}E / ${escapeHtml(solved.Medium)}M / ${escapeHtml(solved.Hard)}H)</span>`,
    ];
    if (nc250 && typeof nc250.solved === 'number') {
      parts.push(`<span><strong>NeetCode 250:</strong> ${escapeHtml(nc250.solved)}/${escapeHtml(nc250.total)}</span>`);
    }
    container.innerHTML = parts.join('');
  } catch {
    // Keep snapshot fallback quietly
  }
}

renderApp();
bindEvents();
hydrateLeetCodeStats();
