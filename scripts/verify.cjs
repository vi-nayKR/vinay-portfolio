const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const distDir = path.resolve(__dirname, '..', 'dist');
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
};

const STALE_TEXT = [
  'Medha Innovations',
  '3.5+ years',
  '~49.5K LOC',
  'LeetCode',
  'NeetCode',
  'x.com/vnay_kr',
  'medha-platform-api',
  'medha-platform-infra',
  'medhainnovation2026.workers.dev',
  'Market-Data Terminal',
  'Founding Full-Stack Engineer',
  'Open to Opportunities',
  'ECS, ALB',
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let reqPath = (req.url || '/').split('?')[0].split('#')[0];
      if (reqPath === '/') reqPath = '/index.html';
      const safeRel = path.normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, '');
      const filePath = path.join(distDir, safeRel);
      if (filePath.startsWith(distDir) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
    this.openPromise = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (msg) => {
      const data = JSON.parse(msg.data);
      if (data.id && this.pending.has(data.id)) {
        const { resolve, reject } = this.pending.get(data.id);
        this.pending.delete(data.id);
        if (data.error) reject(new Error(data.error.message));
        else resolve(data.result);
      } else if (data.method) {
        this.events.push(data);
      }
    });
  }

  async connect() {
    await this.openPromise;
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalJs(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`JS error: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }

  close() {
    this.ws.close();
  }
}

async function waitForDevToolsUrl(proc) {
  return new Promise((resolve, reject) => {
    let buffer = '';
    const timeout = setTimeout(() => reject(new Error('Timed out waiting for Chrome DevTools')), 15000);
    proc.stderr.on('data', (chunk) => {
      buffer += chunk.toString();
      const match = buffer.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(timeout);
        resolve(match[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timeout);
      reject(new Error(`Chrome exited early with code ${code}: ${buffer}`));
    });
  });
}

async function waitForScrollSettle(cdp, minWaitMs = 180, maxWaitMs = 2400) {
  const start = Date.now();
  await sleep(minWaitMs);
  let lastY = await cdp.evalJs('window.scrollY');
  let stableCount = 0;
  while (Date.now() - start < maxWaitMs) {
    await sleep(80);
    const currentY = await cdp.evalJs('window.scrollY');
    if (Math.abs(currentY - lastY) <= 1) {
      stableCount++;
      if (stableCount >= 2) return currentY;
    } else {
      stableCount = 0;
    }
    lastY = currentY;
  }
  return lastY;
}

async function assertNoErrorsOrLocal404s(cdp, baseUrl, label) {
  const exceptions = cdp.events
    .filter((e) => e.method === 'Runtime.exceptionThrown')
    .map((e) => e.params?.exceptionDetails?.text || 'Runtime exception');
  assert.equal(exceptions.length, 0, `${label}: uncaught exceptions: ${exceptions.join('; ')}`);

  const consoleErrors = cdp.events
    .filter((e) => e.method === 'Runtime.consoleAPICalled' && e.params?.type === 'error')
    .map((e) =>
      (e.params?.args || [])
        .map((a) => a.value || a.description || '')
        .join(' ')
        .trim() || 'Console error'
    );
  assert.equal(consoleErrors.length, 0, `${label}: console errors: ${consoleErrors.join('; ')}`);

  const local404s = cdp.events
    .filter((e) => e.method === 'Network.responseReceived')
    .map((e) => e.params.response)
    .filter((r) => r.url.startsWith(baseUrl) && r.status >= 400);
  assert.equal(
    local404s.length,
    0,
    `${label}: local HTTP >=400 responses: ${local404s.map((r) => `${r.status} ${r.url}`).join(', ')}`
  );
}

async function verifyNativeScrollAndEvents(cdp, vp) {
  await cdp.evalJs('window.scrollTo({ top: 0, behavior: "instant" })');
  await sleep(120);

  const dims = await cdp.evalJs(`({
    scrollY: window.scrollY,
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight
  })`);
  assert(dims.scrollY <= 1, `${vp.name}: failed to reset scrollY to 0 before wheel test`);
  const maxScroll = Math.max(0, dims.scrollHeight - dims.innerHeight);
  assert(maxScroll > 200, `${vp.name}: expected page to be vertically scrollable (maxScroll=${maxScroll})`);

  const midX = Math.floor(vp.width / 2);
  const midY = Math.floor(vp.height / 2);

  // Wheel down monotonically to near-bottom
  let prevY = 0;
  let stalledSteps = 0;
  for (let i = 0; i < 40; i++) {
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseWheel',
      x: midX,
      y: midY,
      deltaX: 0,
      deltaY: 600,
    });
    await sleep(140);
    const curY = await cdp.evalJs('window.scrollY');
    assert(curY >= prevY - 1, `${vp.name}: scrollY moved backwards during wheel down (${prevY} -> ${curY})`);
    if (curY >= maxScroll - 25) {
      prevY = curY;
      break;
    }
    if (Math.abs(curY - prevY) < 1) {
      stalledSteps++;
      assert(stalledSteps < 4, `${vp.name}: wheel down stalled at scrollY=${curY} (maxScroll=${maxScroll})`);
    } else {
      stalledSteps = 0;
    }
    prevY = curY;
  }
  assert(prevY >= maxScroll - 25, `${vp.name}: wheel down did not reach near-bottom (${prevY} < ${maxScroll - 25})`);

  // Wheel up monotonically back to 0
  stalledSteps = 0;
  for (let i = 0; i < 40; i++) {
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseWheel',
      x: midX,
      y: midY,
      deltaX: 0,
      deltaY: -600,
    });
    await sleep(140);
    const curY = await cdp.evalJs('window.scrollY');
    assert(curY <= prevY + 1, `${vp.name}: scrollY moved forward during wheel up (${prevY} -> ${curY})`);
    if (curY <= 2) {
      prevY = curY;
      break;
    }
    if (Math.abs(curY - prevY) < 1) {
      stalledSteps++;
      assert(stalledSteps < 4, `${vp.name}: wheel up stalled at scrollY=${curY}`);
    } else {
      stalledSteps = 0;
    }
    prevY = curY;
  }
  assert(prevY <= 2, `${vp.name}: wheel up did not return to top (scrollY=${prevY})`);

  // Dispatch cancelable WheelEvent ('wheel', 'mousewheel') and TouchEvent ('touchmove' on mobile)
  // at top, mid-page, and bottom scroll positions
  const testPositions = [
    { name: 'top', y: 0 },
    { name: 'mid', y: Math.floor(maxScroll / 2) },
    { name: 'bottom', y: maxScroll },
  ];

  for (const pos of testPositions) {
    const evReport = await cdp.evalJs(`(() => {
      window.scrollTo({ top: ${pos.y}, behavior: 'instant' });
      const target = document.querySelector('main section');
      if (!target) return { missingTarget: true };

      const wheelEv = new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: 120 });
      const wheelAllowed = target.dispatchEvent(wheelEv);

      const mouseWheelEv = new WheelEvent('mousewheel', { bubbles: true, cancelable: true, deltaY: 120 });
      const mouseWheelAllowed = target.dispatchEvent(mouseWheelEv);

      let touchDefaultPrevented = false;
      let touchAllowed = true;
      if (${vp.mobile ? 'true' : 'false'}) {
        let touchEv;
        if (typeof TouchEvent === 'function' && typeof Touch === 'function') {
          const touch = new Touch({ identifier: 1, target, clientX: 150, clientY: 300 });
          touchEv = new TouchEvent('touchmove', {
            bubbles: true,
            cancelable: true,
            touches: [touch],
            targetTouches: [touch],
            changedTouches: [touch],
          });
        } else {
          touchEv = new Event('touchmove', { bubbles: true, cancelable: true });
        }
        touchAllowed = target.dispatchEvent(touchEv);
        touchDefaultPrevented = touchEv.defaultPrevented;
      }

      return {
        missingTarget: false,
        wheelDefaultPrevented: wheelEv.defaultPrevented,
        wheelAllowed,
        mouseWheelDefaultPrevented: mouseWheelEv.defaultPrevented,
        mouseWheelAllowed,
        touchDefaultPrevented,
        touchAllowed,
      };
    })()`);

    assert(!evReport.missingTarget, `${vp.name} (${pos.name}): missing main section target`);
    assert(
      !evReport.wheelDefaultPrevented && evReport.wheelAllowed,
      `${vp.name} (${pos.name}): wheel event was preventDefault()ed`
    );
    assert(
      !evReport.mouseWheelDefaultPrevented && evReport.mouseWheelAllowed,
      `${vp.name} (${pos.name}): mousewheel event was preventDefault()ed`
    );
    if (vp.mobile) {
      assert(
        !evReport.touchDefaultPrevented && evReport.touchAllowed,
        `${vp.name} (${pos.name}): touchmove event was preventDefault()ed`
      );
    }
  }

  await cdp.evalJs('window.scrollTo({ top: 0, behavior: "instant" })');
  await sleep(100);
}

async function verifyAnchorNavigation(cdp, vp) {
  await cdp.evalJs('window.scrollTo({ top: 0, behavior: "instant" })');
  await sleep(100);

  const sectionIds = ['skills', 'experience', 'projects', 'education', 'contact'];
  const isMobileNav = vp.width < 768;

  for (const sectionId of sectionIds) {
    if (isMobileNav) {
      const opened = await cdp.evalJs(`(() => {
        const toggle = document.getElementById('menu-toggle');
        if (!toggle) return false;
        if (toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
        return toggle.getAttribute('aria-expanded') === 'true';
      })()`);
      assert(opened, `${vp.name}: failed to open mobile menu before clicking #${sectionId}`);
      await sleep(80);
    }

    const clicked = await cdp.evalJs(`(() => {
      const sel = ${isMobileNav ? `'[data-mobile-link="${sectionId}"]'` : `'[data-nav-link="${sectionId}"]'`};
      const link = document.querySelector(sel) || document.querySelector('header a[href="#${sectionId}"]');
      if (!link) return false;
      link.click();
      return true;
    })()`);
    assert(clicked, `${vp.name}: nav link for #${sectionId} not found`);

    const settledY = await waitForScrollSettle(cdp);
    const check = await cdp.evalJs(`(() => {
      const el = document.getElementById('${sectionId}');
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const toggle = document.getElementById('menu-toggle');
      return {
        top: rect.top,
        scrollY: window.scrollY,
        maxScroll,
        innerHeight: window.innerHeight,
        menuExpanded: toggle ? toggle.getAttribute('aria-expanded') : null,
      };
    })()`);

    assert(check, `${vp.name}: section #${sectionId} missing`);
    const landedNearSection = Math.abs(check.top) <= 180 || check.scrollY >= check.maxScroll - 30;
    assert(
      landedNearSection && check.top < check.innerHeight,
      `${vp.name}: anchor #${sectionId} did not land near viewport top (top=${check.top}, scrollY=${settledY}, maxScroll=${check.maxScroll})`
    );
    if (isMobileNav) {
      assert.equal(check.menuExpanded, 'false', `${vp.name}: mobile nav drawer stayed open after #${sectionId} click`);
    }
  }

  await cdp.evalJs('window.scrollTo({ top: 0, behavior: "instant" })');
  await sleep(120);
}

async function verifyGeometryAndContainers(cdp, vp) {
  await cdp.evalJs('window.scrollTo({ top: 0, behavior: "instant" })');
  await sleep(100);

  const report = await cdp.evalJs(`(() => {
    const excludedClasses = ['mobile-nav-wrap'];
    const hasExcludedClass = (el) => excludedClasses.some((cls) => el.classList && el.classList.contains(cls));
    const isVisible = (el) => {
      if (!el || hasExcludedClass(el)) return false;
      if (el.closest('[hidden], dialog:not([open]), .mobile-nav-wrap:not(.is-open)')) return false;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0.5 && rect.height > 0.5;
    };

    // 1. Scroll container invariants on html, body, main, sections
    const containerViolations = [];
    const scrollTargets = [
      { name: 'html', el: document.documentElement },
      { name: 'body', el: document.body },
      { name: 'main', el: document.querySelector('main') },
      ...Array.from(document.querySelectorAll('main section')).map((s, idx) => ({
        name: s.id ? 'section#' + s.id : 'section[' + idx + ']',
        el: s,
      })),
    ];

    for (const item of scrollTargets) {
      if (!item.el) continue;
      const cs = getComputedStyle(item.el);
      if (['hidden', 'auto', 'scroll'].includes(cs.overflowY)) {
        containerViolations.push(item.name + ' has overflow-y: ' + cs.overflowY);
      }
      if (cs.scrollSnapType && cs.scrollSnapType !== 'none') {
        containerViolations.push(item.name + ' has scroll-snap-type: ' + cs.scrollSnapType);
      }
      if (item.name !== 'html' && item.name !== 'body' && cs.maxHeight && cs.maxHeight !== 'none') {
        containerViolations.push(item.name + ' has max-height: ' + cs.maxHeight);
      }
      if (
        item.name !== 'html' &&
        item.el.scrollHeight > item.el.clientHeight + 2 &&
        ['auto', 'scroll', 'hidden'].includes(cs.overflowY)
      ) {
        containerViolations.push(
          item.name + ' traps scroll (scrollHeight=' + item.el.scrollHeight + ' > clientHeight=' + item.el.clientHeight + ')'
        );
      }
    }

    // 2. Clip check (el.scrollWidth <= el.clientWidth) on text/interactive/cards
    const clipViolations = [];
    const clipCandidates = document.querySelectorAll(
      'header a, header button, main a, main button, main h1, main h2, main h3, main .skill-list li, main .tag-item, main .badge-pill, main article, footer a, footer span, .contact-item-value'
    );
    for (const el of clipCandidates) {
      if (!isVisible(el)) continue;
      if (el.scrollWidth > el.clientWidth + 1) {
        clipViolations.push({
          tag: el.tagName.toLowerCase(),
          cls: el.className,
          text: (el.textContent || '').trim().slice(0, 40),
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
        });
      }
      const rect = el.getBoundingClientRect();
      if (rect.right > window.innerWidth + 1 || rect.left < -1) {
        clipViolations.push({
          tag: el.tagName.toLowerCase(),
          cls: el.className,
          text: (el.textContent || '').trim().slice(0, 40),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          winWidth: window.innerWidth,
        });
      }
    }

    // 3. Sibling bounding-box overlap check within layout containers
    const overlapViolations = [];
    const containerSelectors = [
      '.nav-inner',
      '.nav-links',
      '.theme-switcher',
      '.nav-actions',
      '.hero-grid',
      '.hero-actions',
      '.identity-strip',
      '.portrait-stat-row',
      '.skills-grid',
      '.skill-card-head',
      '.skill-list',
      '.experience-list',
      '.exp-card',
      '.tag-row',
      '.section-head-row',
      '.filter-bar',
      '.projects-grid',
      '.spotlight-grid',
      '.project-foot',
      '.research-grid',
      '.panel-actions',
      '.contact-grid',
      '.contact-list',
      '.footer-inner',
    ];

    const containers = new Set();
    for (const sel of containerSelectors) {
      document.querySelectorAll(sel).forEach((c) => containers.add(c));
    }

    for (const container of containers) {
      if (!isVisible(container)) continue;
      const children = Array.from(container.children).filter((child) => {
        if (!isVisible(child)) return false;
        const cs = getComputedStyle(child);
        if (cs.position === 'absolute' || cs.position === 'fixed') return false;
        return true;
      });

      for (let i = 0; i < children.length; i++) {
        const a = children[i].getBoundingClientRect();
        for (let j = i + 1; j < children.length; j++) {
          const b = children[j].getBoundingClientRect();
          const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (overlapX > 2 && overlapY > 2) {
            overlapViolations.push({
              container: container.className || container.tagName,
              a: (children[i].textContent || children[i].className).trim().slice(0, 30),
              b: (children[j].textContent || children[j].className).trim().slice(0, 30),
              overlapX: Math.round(overlapX),
              overlapY: Math.round(overlapY),
            });
          }
        }
      }
    }

    return { containerViolations, clipViolations, overlapViolations };
  })()`);

  assert.deepEqual(
    report.containerViolations,
    [],
    `${vp.name}: scroll container violations: ${JSON.stringify(report.containerViolations)}`
  );
  assert.deepEqual(
    report.clipViolations,
    [],
    `${vp.name}: text/element clip violations: ${JSON.stringify(report.clipViolations)}`
  );
  assert.deepEqual(
    report.overlapViolations,
    [],
    `${vp.name}: sibling overlap violations: ${JSON.stringify(report.overlapViolations)}`
  );
}

async function verifyResponsiveLayoutAndFullWidth(cdp, vp) {
  await cdp.evalJs('window.scrollTo({ top: 0, behavior: "instant" })');
  await sleep(80);

  const layout = await cdp.evalJs(`(() => {
    const isVisible = (el) => {
      if (!el) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
      const r = el.getBoundingClientRect();
      return r.width > 0.5 && r.height > 0.5;
    };

    const measureColumns = (container) => {
      if (!container) return null;
      const children = Array.from(container.children).filter((child) => {
        const cs = getComputedStyle(child);
        if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        if (cs.position === 'absolute' || cs.position === 'fixed') return false;
        const r = child.getBoundingClientRect();
        return r.width > 0.5 && r.height > 0.5;
      });
      const leftBuckets = [];
      for (const child of children) {
        const left = Math.round(child.getBoundingClientRect().left);
        if (!leftBuckets.some((b) => Math.abs(b - left) <= 2)) {
          leftBuckets.push(left);
        }
      }
      const cs = getComputedStyle(container);
      const isGrid = cs.display === 'grid' || cs.display === 'inline-grid';
      const rawGtc = (cs.gridTemplateColumns || '').trim();
      const gridCols = !isGrid
        ? null
        : rawGtc === '' || rawGtc === 'none'
          ? 1
          : rawGtc.split(/\\s+/).length;
      return {
        visualCols: leftBuckets.length,
        gridCols,
        rawGridTemplateColumns: rawGtc,
        display: cs.display,
      };
    };

    const brand = document.querySelector('header .brand');
    const navLinks = document.querySelector('header .nav-links');
    const menuToggle = document.getElementById('menu-toggle');
    const brandRect = brand ? brand.getBoundingClientRect() : null;
    const navLinksRect = navLinks ? navLinks.getBoundingClientRect() : null;

    const containers = Array.from(document.querySelectorAll('header > .container, main section .container')).map((el) => {
      const rect = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const padLeft = parseFloat(cs.paddingLeft || '0') || 0;
      const padRight = parseFloat(cs.paddingRight || '0') || 0;
      const section = el.closest('section');
      const label = el.closest('header')
        ? 'header > .container'
        : section && section.id
          ? 'section#' + section.id + ' .container'
          : 'section .container';
      return {
        label,
        left: rect.left,
        right: rect.right,
        width: rect.width,
        contentWidth: rect.width - padLeft - padRight,
        maxWidth: cs.maxWidth,
      };
    });

    const contactChannels = document.querySelector('.contact-channels');
    const contactFormPanel = document.querySelector('.contact-form-panel');
    return {
      winWidth: window.innerWidth,
      clientWidth: document.documentElement.clientWidth,
      contactHeightDiff:
        contactChannels && contactFormPanel
          ? Math.abs(contactChannels.getBoundingClientRect().height - contactFormPanel.getBoundingClientRect().height)
          : null,
      nav: {
        menuToggleVisible: isVisible(menuToggle),
        navLinksVisible: isVisible(navLinks),
        brandRect: brandRect
          ? { top: brandRect.top, bottom: brandRect.bottom, left: brandRect.left, right: brandRect.right }
          : null,
        navLinksRect: navLinksRect
          ? { top: navLinksRect.top, bottom: navLinksRect.bottom, left: navLinksRect.left, right: navLinksRect.right }
          : null,
      },
      containers,
      columns: {
        skills: measureColumns(document.querySelector('.skills-grid')),
        expList: measureColumns(document.querySelector('.experience-list')),
        expCards: Array.from(document.querySelectorAll('.exp-card')).map((card) => measureColumns(card)),
        spotlight: measureColumns(document.querySelector('.spotlight-grid')),
        contactGrid: measureColumns(document.querySelector('.contact-grid')),
        contactList: measureColumns(document.querySelector('.contact-list')),
      },
    };
  })()`);

  // R2: Full-width laptop layout assertions
  if (vp.tier === 'laptop') {
    assert.equal(
      layout.containers.length,
      7,
      `${vp.name}: expected header + 6 main section containers, got ${layout.containers.length}`
    );
    const minContentWidth = layout.winWidth * 0.88;
    for (const c of layout.containers) {
      assert(c.left <= 1, `${vp.name}: ${c.label} not flush left (left=${c.left})`);
      assert(
        c.right >= layout.clientWidth - 1,
        `${vp.name}: ${c.label} not flush right (right=${c.right}, clientWidth=${layout.clientWidth})`
      );
      assert.equal(c.maxWidth, 'none', `${vp.name}: ${c.label} expected max-width: none, got ${c.maxWidth}`);
      assert(
        c.contentWidth >= minContentWidth,
        `${vp.name}: ${c.label} contentWidth ${Math.round(c.contentWidth)} < 88% of viewport (${Math.round(minContentWidth)})`
      );
    }
    assert(
      layout.contactHeightDiff !== null && layout.contactHeightDiff <= 2,
      `${vp.name}: Contact left and right card heights must match (diff=${layout.contactHeightDiff}px)`
    );
  }

  // R1: Navigation mode assertions
  let navMode;
  if (vp.tier === 'mobile') {
    assert(layout.nav.menuToggleVisible, `${vp.name}: #menu-toggle must be visible on mobile`);
    assert(!layout.nav.navLinksVisible, `${vp.name}: .nav-links must be hidden on mobile`);
    navMode = 'mobile-drawer';
  } else if (vp.tier === 'tablet') {
    assert(layout.nav.navLinksVisible, `${vp.name}: .nav-links must be visible on tablet`);
    assert(!layout.nav.menuToggleVisible, `${vp.name}: #menu-toggle must be hidden on tablet`);
    assert(layout.nav.brandRect && layout.nav.navLinksRect, `${vp.name}: missing .brand or .nav-links rect`);
    assert(
      layout.nav.navLinksRect.top > layout.nav.brandRect.bottom - 2,
      `${vp.name}: expected 2-tier tablet header (.nav-links top=${layout.nav.navLinksRect.top} > .brand bottom=${layout.nav.brandRect.bottom} - 2)`
    );
    navMode = 'tablet-two-tier';
  } else if (vp.tier === 'laptop') {
    assert(layout.nav.navLinksVisible, `${vp.name}: .nav-links must be visible on laptop`);
    assert(!layout.nav.menuToggleVisible, `${vp.name}: #menu-toggle must be hidden on laptop`);
    assert(layout.nav.brandRect && layout.nav.navLinksRect, `${vp.name}: missing .brand or .nav-links rect`);
    assert(
      layout.nav.navLinksRect.top < layout.nav.brandRect.bottom - 2 &&
        layout.nav.brandRect.top < layout.nav.navLinksRect.bottom - 2 &&
        layout.nav.navLinksRect.left >= layout.nav.brandRect.right - 2,
      `${vp.name}: expected inline laptop header (.nav-links on same row as .brand, navRect=${JSON.stringify(layout.nav.navLinksRect)}, brandRect=${JSON.stringify(layout.nav.brandRect)})`
    );
    navMode = 'laptop-inline';
  } else {
    throw new Error(`Unknown viewport tier: ${vp.tier}`);
  }

  // R1: Rendered column count assertions across tiers
  const expectedByTier = {
    mobile: { skills: 1, expList: 1, expCard: 1, spotlight: 1, contactGrid: 1, contactList: 1 },
    tablet: { skills: 2, expList: 1, expCard: 2, spotlight: 2, contactGrid: 1, contactList: 2 },
    laptop: { skills: 4, expList: 2, expCard: 1, spotlight: 4, contactGrid: 2, contactList: 1 },
  };
  const expected = expectedByTier[vp.tier];

  const assertColumns = (measured, expectedCols, label) => {
    assert(measured, `${vp.name}: missing ${label}`);
    assert.equal(
      measured.visualCols,
      expectedCols,
      `${vp.name}: ${label} expected ${expectedCols} rendered column(s), got ${measured.visualCols}`
    );
    if (measured.gridCols !== null) {
      assert.equal(
        measured.gridCols,
        expectedCols,
        `${vp.name}: ${label} expected ${expectedCols} gridTemplateColumns track(s), got ${measured.gridCols} ("${measured.rawGridTemplateColumns}")`
      );
    }
  };

  assertColumns(layout.columns.skills, expected.skills, '.skills-grid');
  assertColumns(layout.columns.expList, expected.expList, '.experience-list');
  assert.equal(layout.columns.expCards.length, 2, `${vp.name}: expected 2 .exp-card elements`);
  layout.columns.expCards.forEach((cardCols, idx) => {
    assertColumns(cardCols, expected.expCard, `.exp-card[${idx}]`);
  });
  assertColumns(layout.columns.spotlight, expected.spotlight, '.spotlight-grid');
  assertColumns(layout.columns.contactGrid, expected.contactGrid, '.contact-grid');
  assertColumns(layout.columns.contactList, expected.contactList, '.contact-list');

  return JSON.stringify({
    navMode,
    skillsCols: layout.columns.skills.visualCols,
    expListCols: layout.columns.expList.visualCols,
    expCardCols: layout.columns.expCards.map((c) => c.visualCols),
    spotlightCols: layout.columns.spotlight.visualCols,
    contactGridCols: layout.columns.contactGrid.visualCols,
    contactListCols: layout.columns.contactList.visualCols,
  });
}

async function captureScreenshots(cdp, vp, screenshotDir) {
  if (!screenshotDir) return;
  fs.mkdirSync(screenshotDir, { recursive: true });

  for (const theme of ['light', 'dark']) {
    await cdp.evalJs(`(() => {
      const btn = document.querySelector('[data-theme-id="${theme}"]');
      if (btn) btn.click();
      window.scrollTo({ top: 0, behavior: 'instant' });
    })()`);
    await sleep(350);

    const viewportShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(
      path.join(screenshotDir, `${vp.name}-${theme}.png`),
      Buffer.from(viewportShot.data, 'base64')
    );

    const scrollHeight = await cdp.evalJs('document.documentElement.scrollHeight');
    const fullShot = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: vp.width, height: scrollHeight, scale: 1 },
    });
    fs.writeFileSync(
      path.join(screenshotDir, `${vp.name}-${theme}-full.png`),
      Buffer.from(fullShot.data, 'base64')
    );
  }
}

async function run() {
  assert(fs.existsSync(path.join(distDir, 'index.html')), 'dist/index.html missing (run scripts/build.mjs first)');
  assert(
    !fs.existsSync(path.join(distDir, 'images/research-terminal.png')),
    'Orphaned dist/images/research-terminal.png must not exist'
  );

  const screenshotDir = process.env.SCREENSHOT_DIR ? path.resolve(process.env.SCREENSHOT_DIR) : '';
  const { server, baseUrl } = await startStaticServer();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vinay-portfolio-chrome-'));

  let chrome;
  let cdp;
  try {
    assert(fs.existsSync(chromePath), `Google Chrome binary not found at ${chromePath}`);

    chrome = spawn(
      chromePath,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--remote-debugging-port=0',
        `--user-data-dir=${userDataDir}`,
        'about:blank',
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] }
    );

    const browserWsUrl = await waitForDevToolsUrl(chrome);
    const portMatch = browserWsUrl.match(/:(\d+)\//);
    const targetsRes = await fetch(`http://127.0.0.1:${portMatch[1]}/json/list`);
    const targets = await targetsRes.json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    assert(pageTarget && pageTarget.webSocketDebuggerUrl, 'No page target found');

    cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    const viewports = [
      { name: 'laptop-1440x900', tier: 'laptop', width: 1440, height: 900, mobile: false, scrollAndCapture: true },
      { name: 'laptop-1280x800', tier: 'laptop', width: 1280, height: 800, mobile: false, scrollAndCapture: true },
      { name: 'tablet-768x1024', tier: 'tablet', width: 768, height: 1024, mobile: false, scrollAndCapture: true },
      { name: 'mobile-390x844', tier: 'mobile', width: 390, height: 844, mobile: true, scrollAndCapture: true },
    ];

    const tierSignatures = new Map();

    for (const vp of viewports) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.mobile,
      });
      await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: vp.mobile });

      cdp.events.length = 0;
      await cdp.send('Page.navigate', { url: baseUrl });
      await sleep(700);
      await cdp.evalJs('document.fonts ? document.fonts.ready : Promise.resolve()');
      await sleep(250);

      const domReport = await cdp.evalJs(`(() => {
        const imgs = Array.from(document.querySelectorAll('main img, header img')).map((img) => ({
          src: img.getAttribute('src'),
          complete: img.complete,
          naturalWidth: img.naturalWidth,
        }));
        const bodyText = ['header', 'main', 'footer']
          .map((sel) => document.querySelector(sel)?.textContent || '')
          .join(' ');
        const skillGroups = document.querySelectorAll('#skills article').length;
        const contactItems = document.querySelectorAll('#contact .contact-item, #contact [data-contact-item]').length;
        const links = {
          doi: Boolean(document.querySelector('a[href="https://doi.org/10.1109/NMITCON58196.2023.10275962"]')),
          tel: Boolean(document.querySelector('a[href="tel:+917975893210"]')),
          mailto: Boolean(document.querySelector('a[href="mailto:vinayravindranatha@gmail.com"]')),
          linkedin: Boolean(document.querySelector('a[href*="linkedin.com/in/vi-naykr"]')),
          github: Boolean(document.querySelector('a[href*="github.com/vi-nayKR"]')),
          paymentsRepo: Boolean(document.querySelector('a[href*="github.com/vi-nayKR/payments"]')),
          k8sRepo: Boolean(document.querySelector('a[href*="github.com/vi-nayKR/k8s-resilience"]')),
        };
        const loadedFamilies = Array.from(document.fonts || [])
          .filter((f) => f.status === 'loaded')
          .map((f) => f.family.replace(/["']/g, ''));
        return {
          title: document.title,
          docWidth: document.documentElement.scrollWidth,
          winWidth: window.innerWidth,
          hasVkrBadge: Boolean(document.querySelector('.brand-monogram')) || (document.querySelector('header .brand')?.textContent || '').includes('VKR'),
          hasAboutPortfolioLink: Boolean(document.querySelector('#about a[href*="portfolio.vinaykr.workers.dev"]')),
          loadedFamilies: Array.from(new Set(loadedFamilies)),
          expCards: document.querySelectorAll('[data-experience-card]').length,
          projectCards: document.querySelectorAll('[data-project-card]').length,
          skillGroups,
          contactItems,
          imgs,
          links,
          bodyText,
        };
      })()`);

      assert.equal(domReport.title, 'Vinay K R | Full Stack Engineer');
      assert.equal(domReport.hasVkrBadge, false, `${vp.name}: header brand must not contain VKR monogram badge`);
      assert.equal(domReport.hasAboutPortfolioLink, false, `${vp.name}: #about must not show redundant portfolio link`);
      assert(domReport.loadedFamilies.includes('Lora'), `${vp.name}: Lora serif font failed to load`);
      assert(domReport.loadedFamilies.includes('Figtree'), `${vp.name}: Figtree sans font failed to load`);
      assert.equal(domReport.expCards, 2, `${vp.name}: expected 2 experience cards`);
      assert.equal(domReport.projectCards, 3, `${vp.name}: expected 3 project cards`);
      assert.equal(domReport.skillGroups, 4, `${vp.name}: expected 4 skill groups`);
      assert.equal(domReport.contactItems, 5, `${vp.name}: expected 5 contact channels`);
      assert(
        domReport.docWidth <= domReport.winWidth,
        `${vp.name}: horizontal overflow (${domReport.docWidth} > ${domReport.winWidth})`
      );

      for (const img of domReport.imgs) {
        assert(img.complete && img.naturalWidth > 0, `${vp.name}: broken image ${img.src}`);
      }

      for (const [key, ok] of Object.entries(domReport.links)) {
        assert(ok, `${vp.name}: missing required link (${key})`);
      }

      for (const requiredText of [
        'Vinay K R',
        'Full Stack Engineer',
        'Immediate Joiner',
        'Liminal Custody',
        'Light & Wonder',
        '8.65/10.0',
        '2019 – 2023',
        '10.1109/NMITCON58196.2023.10275962',
      ]) {
        assert(domReport.bodyText.includes(requiredText), `${vp.name}: missing text "${requiredText}"`);
      }

      for (const stale of STALE_TEXT) {
        assert(!domReport.bodyText.includes(stale), `${vp.name}: stale text rendered "${stale}"`);
      }

      await verifyGeometryAndContainers(cdp, vp);
      const tierSignature = await verifyResponsiveLayoutAndFullWidth(cdp, vp);
      if (tierSignatures.has(vp.tier)) {
        assert.equal(
          tierSignature,
          tierSignatures.get(vp.tier),
          `${vp.name}: inconsistent ${vp.tier} layout signature`
        );
      } else {
        tierSignatures.set(vp.tier, tierSignature);
      }

      if (vp.scrollAndCapture) {
        await verifyNativeScrollAndEvents(cdp, vp);
        await verifyAnchorNavigation(cdp, vp);
        if (screenshotDir) {
          await captureScreenshots(cdp, vp, screenshotDir);
        }
      }

      await assertNoErrorsOrLocal404s(cdp, baseUrl, vp.name);

      console.log(
        `PASS [${vp.name}]: 0 overflow (${domReport.docWidth}/${domReport.winWidth}), 2 exp, 3 projects, 4 skills, 5 contacts, geometry + tier layout${vp.tier === 'laptop' ? ' + full-width' : ''}${vp.scrollAndCapture ? ' + native scroll & anchors' : ''} ok`
      );
    }

    const mobileSig = tierSignatures.get('mobile');
    const tabletSig = tierSignatures.get('tablet');
    const laptopSig = tierSignatures.get('laptop');
    assert(mobileSig && tabletSig && laptopSig, 'Missing layout signature for one or more viewport tiers');
    assert.notEqual(mobileSig, tabletSig, 'Mobile and Tablet layouts must be structurally distinct');
    assert.notEqual(tabletSig, laptopSig, 'Tablet and Laptop layouts must be structurally distinct');
    assert.notEqual(mobileSig, laptopSig, 'Mobile and Laptop layouts must be structurally distinct');
    console.log('PASS [tier-distinction]: Mobile, Tablet, and Laptop layout signatures are pairwise distinct');

    // Mobile menu toggle + resize-to-tablet drawer cleanup + no scroll jump check on 390x844
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    await sleep(150);

    const openForResizeCheck = await cdp.evalJs(`(async () => {
      window.scrollTo({ top: 280, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 80));
      const beforeY = window.scrollY;
      const toggle = document.getElementById('menu-toggle');
      const wrap = document.getElementById('mobile-nav-wrap');
      if (!toggle || !wrap) return { missing: true };

      toggle.click();
      return {
        missing: false,
        beforeY,
        openedExpanded: toggle.getAttribute('aria-expanded'),
        openedClass: wrap.classList.contains('is-open'),
      };
    })()`);

    assert(!openForResizeCheck.missing, 'Mobile menu toggle elements missing');
    assert.equal(openForResizeCheck.openedExpanded, 'true', 'Mobile menu toggle did not set aria-expanded="true"');
    assert(openForResizeCheck.openedClass, 'Mobile menu wrapper missing .is-open');

    // Resize from mobile (390x844) to tablet (768x1024) and verify drawer closes automatically
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 768,
      height: 1024,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    await sleep(150);

    const resizedToTabletCheck = await cdp.evalJs(`(() => {
      const toggle = document.getElementById('menu-toggle');
      const wrap = document.getElementById('mobile-nav-wrap');
      const cs = getComputedStyle(wrap);
      return {
        expanded: toggle.getAttribute('aria-expanded'),
        hasIsOpen: wrap.classList.contains('is-open'),
        ariaHidden: wrap.getAttribute('aria-hidden'),
        display: cs.display,
      };
    })()`);

    assert.equal(
      resizedToTabletCheck.expanded,
      'false',
      'Mobile menu aria-expanded did not reset to "false" on resize to 768x1024'
    );
    assert(!resizedToTabletCheck.hasIsOpen, 'Mobile menu wrapper retained .is-open on resize to 768x1024');
    assert.equal(resizedToTabletCheck.ariaHidden, 'true', 'Mobile menu aria-hidden did not reset to "true" on resize');
    assert.equal(resizedToTabletCheck.display, 'none', 'Mobile menu drawer remained visible on resize to 768x1024');

    // Restore 390x844 and verify drawer remains closed and still opens + closes via Escape cleanly
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    await sleep(150);

    const mobileMenuCheck = await cdp.evalJs(`(async () => {
      const toggle = document.getElementById('menu-toggle');
      const wrap = document.getElementById('mobile-nav-wrap');
      const remainedClosedExpanded = toggle.getAttribute('aria-expanded');
      const remainedClosedClass = wrap.classList.contains('is-open');

      toggle.click();
      const openedExpanded = toggle.getAttribute('aria-expanded');
      const openedClass = wrap.classList.contains('is-open');

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await new Promise((r) => setTimeout(r, 80));
      const closedExpanded = toggle.getAttribute('aria-expanded');
      const closedClass = wrap.classList.contains('is-open');
      const afterY = window.scrollY;

      window.scrollTo({ top: 0, behavior: 'instant' });
      return {
        remainedClosedExpanded,
        remainedClosedClass,
        openedExpanded,
        openedClass,
        closedExpanded,
        closedClass,
        afterY,
      };
    })()`);

    assert.equal(
      mobileMenuCheck.remainedClosedExpanded,
      'false',
      'Mobile menu reopened unexpectedly when restoring 390x844'
    );
    assert(!mobileMenuCheck.remainedClosedClass, 'Mobile menu .is-open returned when restoring 390x844');
    assert.equal(mobileMenuCheck.openedExpanded, 'true', 'Mobile menu toggle did not set aria-expanded="true"');
    assert(mobileMenuCheck.openedClass, 'Mobile menu wrapper missing .is-open');
    assert.equal(mobileMenuCheck.closedExpanded, 'false', 'Mobile menu did not close on Escape');
    assert(!mobileMenuCheck.closedClass, 'Mobile menu wrapper retained .is-open after Escape');
    assert(
      Math.abs(mobileMenuCheck.afterY - openForResizeCheck.beforeY) <= 2,
      `Mobile menu toggle shifted scrollY (${openForResizeCheck.beforeY} -> ${mobileMenuCheck.afterY})`
    );

    // Desktop interactive controls check (theme switcher, project filters, resume dialog, copy email, contact form)
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    await sleep(150);

    const interactive = await cdp.evalJs(`(async () => {
      document.querySelector('[data-theme-id="dark"]').click();
      await new Promise((r) => setTimeout(r, 300));
      const darkApplied = document.documentElement.classList.contains('theme-dark');
      const darkBodyBg = getComputedStyle(document.body).backgroundColor;
      const darkAvatarDarkOp = parseFloat(getComputedStyle(document.getElementById('hero-avatar-dark')).opacity);
      const darkAvatarLightOp = parseFloat(getComputedStyle(document.getElementById('hero-avatar-light')).opacity);
      const hasHeroKicker = Boolean(document.querySelector('.hero-kicker'));

      document.querySelector('[data-theme-id="light"]').click();
      await new Promise((r) => setTimeout(r, 300));
      const lightApplied = document.documentElement.classList.contains('theme-light');
      const lightAvatarDarkOp = parseFloat(getComputedStyle(document.getElementById('hero-avatar-dark')).opacity);
      const lightAvatarLightOp = parseFloat(getComputedStyle(document.getElementById('hero-avatar-light')).opacity);
      const lightSpotlightBg = getComputedStyle(document.querySelector('.project-entry--spotlight')).backgroundColor;
      const lightFooterBg = getComputedStyle(document.querySelector('.site-footer')).backgroundColor;

      document.querySelector('[data-theme-id="system"]').click();
      const systemDataset = document.documentElement.dataset.theme;

      document.querySelector('[data-project-filter="fullstack"]').click();
      const fullstackCount = document.querySelectorAll('[data-project-card]').length;
      document.querySelector('[data-project-filter="backend"]').click();
      const backendCount = document.querySelectorAll('[data-project-card]').length;
      document.querySelector('[data-project-filter="cloud"]').click();
      const cloudCount = document.querySelectorAll('[data-project-card]').length;
      document.querySelector('[data-project-filter="all"]').click();
      const allCount = document.querySelectorAll('[data-project-card]').length;

      document.getElementById('open-resume-btn').click();
      await new Promise((r) => setTimeout(r, 150));
      const dialog = document.getElementById('resume-dialog');
      const dialogOpen = dialog.open;
      const dialogImg = dialog.querySelector('img');
      const dialogImgLoaded = Boolean(dialogImg && dialogImg.complete && dialogImg.naturalWidth > 0);
      document.getElementById('close-resume-btn').click();
      const dialogClosed = !dialog.open;

      let copiedValue = '';
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (text) => {
            copiedValue = text;
          },
        },
      });
      const copyBtn = document.getElementById('copy-email-btn');
      copyBtn.click();
      await new Promise((r) => setTimeout(r, 80));
      const copyBtnText = copyBtn.textContent.trim();

      let openedUrl = '';
      window.open = (url) => {
        openedUrl = url;
        return null;
      };
      document.getElementById('contact-name').value = 'Tester';
      document.getElementById('contact-email').value = 'tester@example.com';
      document.getElementById('contact-message').value = 'Hello Vinay';
      document.getElementById('contact-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      const statusText = document.getElementById('form-status').textContent.trim();

      return {
        darkApplied,
        darkBodyBg,
        hasHeroKicker,
        darkAvatarDarkOp,
        darkAvatarLightOp,
        lightApplied,
        lightAvatarDarkOp,
        lightAvatarLightOp,
        lightSpotlightBg,
        lightFooterBg,
        systemDataset,
        fullstackCount,
        backendCount,
        cloudCount,
        allCount,
        dialogOpen,
        dialogImgLoaded,
        dialogClosed,
        copiedValue,
        copyBtnText,
        openedUrl,
        statusText,
      };
    })()`);

    assert(interactive.darkApplied && interactive.lightApplied, 'Theme switcher light/dark failed');
    assert.equal(interactive.darkBodyBg, 'rgb(0, 0, 0)', `Dark mode bg must be AMOLED black rgb(0, 0, 0), got ${interactive.darkBodyBg}`);
    assert.equal(interactive.hasHeroKicker, false, 'Removed .hero-kicker pill must not exist');
    assert(
      interactive.darkAvatarDarkOp > 0.9 && interactive.darkAvatarLightOp < 0.1,
      `Dark theme did not show dark portrait (dark=${interactive.darkAvatarDarkOp}, light=${interactive.darkAvatarLightOp})`
    );
    assert(
      interactive.lightAvatarLightOp > 0.9 && interactive.lightAvatarDarkOp < 0.1,
      `Light theme did not show light portrait (light=${interactive.lightAvatarLightOp}, dark=${interactive.lightAvatarDarkOp})`
    );
    const parseRgb = (str) => (str.match(/\d+/g) || []).slice(0, 3).map(Number);
    const minLuma = (rgb) => (rgb.length === 3 ? (rgb[0] + rgb[1] + rgb[2]) / 3 : 0);
    assert(
      minLuma(parseRgb(interactive.lightSpotlightBg)) > 200,
      `Light mode Medha spotlight must be light-themed, got ${interactive.lightSpotlightBg}`
    );
    assert(
      minLuma(parseRgb(interactive.lightFooterBg)) > 200,
      `Light mode footer must be light-themed, got ${interactive.lightFooterBg}`
    );
    assert.equal(interactive.systemDataset, 'system', 'Theme switcher system failed');
    assert.equal(interactive.fullstackCount, 1, 'Fullstack filter should show 1 project');
    assert.equal(interactive.backendCount, 1, 'Backend filter should show 1 project');
    assert.equal(interactive.cloudCount, 1, 'Cloud filter should show 1 project');
    assert.equal(interactive.allCount, 3, 'All filter should show 3 projects');
    assert(interactive.dialogOpen && interactive.dialogClosed, 'Resume dialog open/close failed');
    assert(interactive.dialogImgLoaded, 'Resume dialog preview image failed to load');
    assert.equal(interactive.copiedValue, 'vinayravindranatha@gmail.com', 'Copy email did not write expected address');
    assert.equal(interactive.copyBtnText, 'Copied!', 'Copy email button feedback mismatch');
    assert(interactive.openedUrl.startsWith('mailto:vinayravindranatha@gmail.com'), 'Mailto URL mismatch');
    assert.equal(interactive.statusText, 'Draft prepared — send from your email app.');

    await assertNoErrorsOrLocal404s(cdp, baseUrl, 'interactive');
    console.log(
      'PASS [interactive]: theme switcher, project filters, mobile menu, resume dialog, copy email, and contact form verified!'
    );
  } finally {
    if (cdp) cdp.close();
    if (chrome) {
      await new Promise((resolve) => {
        chrome.once('exit', resolve);
        chrome.kill('SIGTERM');
        setTimeout(resolve, 1500);
      });
    }
    server.close();
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // Ignore temp dir cleanup race
    }
  }
}

run().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
