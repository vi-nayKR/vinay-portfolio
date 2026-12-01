import { portfolioData } from './data/portfolio.js';

const THEMES = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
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

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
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

function applyTheme(themeId) {
  const resolved = resolveTheme(themeId);
  const root = document.documentElement;
  root.classList.remove('theme-light', 'theme-dark');
  root.classList.add(`theme-${resolved}`);
  root.dataset.theme = themeId;

  try {
    localStorage.setItem('theme', themeId);
  } catch {
    // Storage unavailable
  }

  document.querySelectorAll('[data-theme-id]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.themeId === themeId));
  });

  const avatarImg = document.getElementById('hero-avatar');
  if (avatarImg) {
    avatarImg.src = resolved === 'light'
      ? portfolioData.profile.avatarLight
      : portfolioData.profile.avatarDark;
  }
}

function renderProjectsGrid(filterId) {
  const container = document.getElementById('projects-grid');
  if (!container) return;

  const filtered = filterId === 'all'
    ? portfolioData.projects
    : portfolioData.projects.filter((p) => p.category === filterId);

  container.innerHTML = filtered
    .map(
      (project) => `
      <article class="card project-card" data-project-card>
        <div>
          <div class="project-head">
            <h3 class="project-title">${escapeHtml(project.title)}</h3>
            <span class="chip chip-accent">${escapeHtml(project.badge)}</span>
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
                  ${escapeHtml(link.label)} ↗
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
  const { profile, metrics, skills, experience, education, publication, leetcode, contact } = portfolioData;
  const currentTheme = getPreferredTheme();
  const resolved = resolveTheme(currentTheme);
  const initialAvatar = resolved === 'light' ? profile.avatarLight : profile.avatarDark;

  const app = document.getElementById('app');
  app.innerHTML = `
    <header class="site-header">
      <div class="container nav-inner">
        <a href="#about" class="brand" aria-label="Vinay K R — Home">
          <span class="brand-script">Vinay</span>
        </a>

        <nav class="nav-links" aria-label="Primary navigation">
          ${NAV_ITEMS.map(
            (item, idx) =>
              `<a class="nav-link" href="#${item.id}" data-nav-link="${item.id}" ${idx === 0 ? 'aria-current="true"' : ''}>${escapeHtml(item.label)}</a>`
          ).join('')}
        </nav>

        <div class="nav-actions">
          <div class="theme-switcher" role="group" aria-label="Theme switcher">
            ${THEMES.map(
              (t) => `
              <button
                type="button"
                class="theme-btn"
                data-theme-id="${t.id}"
                aria-pressed="${String(t.id === currentTheme)}"
              >
                <span>${escapeHtml(t.label)}</span>
                ${t.id === 'light' ? '☼' : t.id === 'dark' ? '☾' : '◐'}
              </button>`
            ).join('')}
          </div>

          <button
            type="button"
            class="menu-toggle"
            id="menu-toggle"
            aria-expanded="false"
            aria-controls="mobile-nav"
            aria-label="Toggle navigation menu"
          >
            ☰
          </button>
        </div>
      </div>

      <nav id="mobile-nav" class="mobile-nav" aria-label="Mobile navigation">
        ${NAV_ITEMS.map(
          (item) => `<a class="nav-link" href="#${item.id}" data-mobile-link>${escapeHtml(item.label)}</a>`
        ).join('')}
      </nav>
    </header>

    <main>
      <!-- Hero / About -->
      <section id="about" class="hero">
        <div class="hero-glow" aria-hidden="true"></div>
        <div class="container">
          <div class="hero-grid">
            <div>
              <div class="eyebrow">${escapeHtml(profile.location)}</div>
              <h1 class="hero-title">
                Hi, I'm <span class="gradient-text">${escapeHtml(profile.name)}</span>
              </h1>
              <p class="hero-role">${escapeHtml(profile.role)} · ${escapeHtml(profile.subtitle || 'Go, Node.js, C# / .NET, React & Angular')}</p>
              <p class="hero-summary">${escapeHtml(profile.summary)}</p>

              <div class="hero-actions">
                <a class="btn btn-primary" href="#projects">View Projects</a>
                <button type="button" class="btn" id="open-resume-btn">Preview Resume</button>
                <a class="btn" href="${escapeHtml(profile.resumeUrl)}" target="_blank" rel="noopener noreferrer">Download PDF</a>
                <a class="btn" href="${escapeHtml(contact.links[1].href)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              </div>

              <div class="chips" aria-label="Core stack">
                ${profile.stackHighlight.map((item) => `<span class="chip chip-accent">${escapeHtml(item)}</span>`).join('')}
              </div>
            </div>

            <div class="hud-avatar-wrap">
              <div class="hud-frame">
                <span class="hud-corner hud-tl" aria-hidden="true"></span>
                <span class="hud-corner hud-tr" aria-hidden="true"></span>
                <span class="hud-corner hud-bl" aria-hidden="true"></span>
                <span class="hud-corner hud-br" aria-hidden="true"></span>
                <div class="hud-photo">
                  <img
                    id="hero-avatar"
                    src="${escapeHtml(initialAvatar)}"
                    onerror="this.onerror=null;this.src='${escapeHtml(profile.avatarFallback)}'"
                    alt="${escapeHtml(profile.name)}"
                    width="210"
                    height="210"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="hero-metrics">
            ${metrics
              .map(
                (m) => `
                <div class="metric-card">
                  <div class="metric-value">${escapeHtml(m.value)}</div>
                  <div class="metric-label">${escapeHtml(m.label)}</div>
                </div>`
              )
              .join('')}
          </div>

          <div class="leetcode-strip" aria-label="Problem solving summary">
            <div class="leetcode-stats" id="leetcode-stats">
              <span><strong>LeetCode:</strong> ${leetcode.snapshot.solved.All} solved (${leetcode.snapshot.solved.Easy}E / ${leetcode.snapshot.solved.Medium}M / ${leetcode.snapshot.solved.Hard}H)</span>
              <span><strong>NeetCode 250:</strong> ${leetcode.snapshot.neetcode['NEETCODE 250'].solved}/${leetcode.snapshot.neetcode['NEETCODE 250'].total}</span>
            </div>
            <a href="${escapeHtml(leetcode.profileUrl)}" target="_blank" rel="noopener noreferrer">leetcode.com/u/vi-nayKR ↗</a>
          </div>
        </div>
      </section>

      <!-- Skills -->
      <section id="skills" class="section reveal">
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
                  <h3 class="project-title" style="margin-bottom: 0.85rem;">${escapeHtml(group.title)}</h3>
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
                <article class="card" data-experience-card>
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
      <section id="projects" class="section reveal">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">03 · Engineering Work</div>
            <h2 class="section-title">Featured Projects</h2>
            <p class="section-subtitle">Public repositories aligned with my resume and GitHub profile.</p>
          </div>

          <div class="filter-bar" role="group" aria-label="Filter projects by category">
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

          <div id="projects-grid" class="grid-2"></div>
        </div>
      </section>

      <!-- Education & Publication -->
      <section id="education" class="section reveal">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">04 · Academic & Research</div>
            <h2 class="section-title">Education & Publication</h2>
          </div>

          <div class="research-grid">
            <article class="card">
              <div class="exp-top">
                <h3 class="project-title">${escapeHtml(publication.title)}</h3>
                <span class="chip chip-accent">${escapeHtml(publication.venue)}</span>
              </div>
              <p class="project-summary">${escapeHtml(publication.summary)}</p>
              <p style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-subtle); margin: 0.75rem 0 0;">
                DOI: ${escapeHtml(publication.doi)}
              </p>
              <div class="project-links">
                ${publication.links
                  .map(
                    (link) => `
                    <a class="btn btn-sm" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">
                      ${escapeHtml(link.label)} ↗
                    </a>`
                  )
                  .join('')}
              </div>
              <div class="research-thumb">
                <img src="${escapeHtml(publication.thumbnail)}" alt="Market-data terminal and ML forecast visualization" />
              </div>
            </article>

            <article class="card" style="display: flex; flex-direction: column; justify-content: space-between; gap: 1rem;">
              <div>
                <div class="eyebrow" style="margin-bottom: 0.35rem;">Undergraduate Degree</div>
                <h3 class="project-title">${escapeHtml(education.degree)}</h3>
                <p class="project-summary">${escapeHtml(education.school)}</p>
                <div class="chips" style="margin-top: 1rem;">
                  <span class="chip chip-accent">${escapeHtml(education.period)}</span>
                  <span class="chip">CGPA: ${escapeHtml(education.cgpa)}</span>
                </div>
              </div>
              <div>
                <p class="project-summary" style="font-size: 0.88rem;">
                  Want the full 1-page printable overview? View or download the latest PDF resume directly.
                </p>
                <div class="project-links">
                  <button type="button" class="btn btn-sm btn-primary" id="open-resume-btn-2">Preview Resume</button>
                  <a class="btn btn-sm" href="${escapeHtml(profile.resumeUrl)}" download>Download PDF</a>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- Contact -->
      <section id="contact" class="section reveal">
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
                      <div>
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
                          : `<a class="btn btn-sm" href="${escapeHtml(item.href)}" target="_blank" rel="noopener noreferrer">Open ↗</a>`
                      }
                    </div>`
                  )
                  .join('')}
              </div>
            </article>

            <article class="card">
              <h3 class="project-title" style="margin-bottom: 0.75rem;">Send a Message</h3>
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
                <button type="submit" class="btn btn-primary">Prepare Email Draft</button>
                <div id="form-status" class="form-status" role="status" aria-live="polite"></div>
              </form>
            </article>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <span>© ${new Date().getFullYear()} ${escapeHtml(profile.name)} · Built with Vanilla HTML, CSS &amp; JavaScript</span>
        <span>${escapeHtml(profile.location)} · <a href="${escapeHtml(profile.resumeUrl)}" target="_blank" rel="noopener noreferrer">Resume PDF</a></span>
      </div>
    </footer>

    <dialog id="resume-dialog" class="resume-dialog" aria-labelledby="resume-dialog-title">
      <div class="dialog-head">
        <strong id="resume-dialog-title">Resume Preview — ${escapeHtml(profile.name)}</strong>
        <div style="display: flex; gap: 0.5rem;">
          <a class="btn btn-sm btn-primary" href="${escapeHtml(profile.resumeUrl)}" download>Download PDF</a>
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

  // Mobile nav toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    mobileNav.querySelectorAll('[data-mobile-link]').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Project filter buttons
  document.querySelectorAll('[data-project-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.projectFilter;
      document.querySelectorAll('[data-project-filter]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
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
        copyBtn.textContent = 'Copied';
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

  // Scroll-spy + section reveal via IntersectionObserver
  const navLinks = document.querySelectorAll('[data-nav-link]');
  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.setAttribute('aria-current', String(link.dataset.navLink === id));
            });
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px' }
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
