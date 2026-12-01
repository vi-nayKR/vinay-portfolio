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
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let reqPath = (req.url || '/').split('?')[0].split('#')[0];
      if (reqPath === '/') reqPath = '/index.html';
      const filePath = path.join(distDir, reqPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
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

async function run() {
  assert(fs.existsSync(path.join(distDir, 'index.html')), 'dist/index.html missing');
  const { server, baseUrl } = await startStaticServer();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vinay-portfolio-chrome-'));

  let chrome;
  let cdp;
  try {
    if (!fs.existsSync(chromePath)) {
      console.log('Google Chrome not found; skipping headless browser verification.');
      return;
    }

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
      { name: 'desktop-1440x900', width: 1440, height: 900 },
      { name: 'tablet-768x1024', width: 768, height: 1024 },
      { name: 'mobile-390x844', width: 390, height: 844 },
    ];

    for (const vp of viewports) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width < 768,
      });

      cdp.events.length = 0;
      await cdp.send('Page.navigate', { url: baseUrl });
      await new Promise((r) => setTimeout(r, 900));

      const report = await cdp.evalJs(`(() => {
        const imgs = Array.from(document.querySelectorAll('main img, header img')).map((img) => ({
          src: img.getAttribute('src'),
          complete: img.complete,
          naturalWidth: img.naturalWidth,
        }));
        return {
          title: document.title,
          docWidth: document.documentElement.scrollWidth,
          winWidth: window.innerWidth,
          expCards: document.querySelectorAll('[data-experience-card]').length,
          projectCards: document.querySelectorAll('[data-project-card]').length,
          imgs,
        };
      })()`);

      assert.equal(report.title, 'Vinay K R | Full Stack Engineer');
      assert.equal(report.expCards, 3, `${vp.name}: expected 3 experience cards`);
      assert.equal(report.projectCards, 4, `${vp.name}: expected 4 project cards`);
      assert(
        report.docWidth <= report.winWidth,
        `${vp.name}: horizontal overflow (${report.docWidth} > ${report.winWidth})`
      );

      for (const img of report.imgs) {
        assert(img.complete && img.naturalWidth > 0, `${vp.name}: broken image ${img.src}`);
      }

      const consoleErrors = cdp.events
        .filter((e) => e.method === 'Runtime.exceptionThrown')
        .map((e) => e.params?.exceptionDetails?.text || 'Runtime error');
      assert.equal(consoleErrors.length, 0, `${vp.name}: runtime errors: ${consoleErrors.join('; ')}`);

      const local404s = cdp.events
        .filter((e) => e.method === 'Network.responseReceived')
        .map((e) => e.params.response)
        .filter((r) => r.url.startsWith(baseUrl) && r.status >= 400);
      assert.equal(local404s.length, 0, `${vp.name}: local 404s: ${local404s.map((r) => r.url).join(', ')}`);

      console.log(`PASS [${vp.name}]: 0 overflow (${report.docWidth}/${report.winWidth}), 3 exp, 4 projects, all images ok`);
    }

    // Verify interactive theme switcher, project filter, resume dialog, and contact form
    const interactive = await cdp.evalJs(`(() => {
      document.querySelector('[data-theme-id="dark"]').click();
      const darkApplied = document.documentElement.classList.contains('theme-dark');
      document.querySelector('[data-theme-id="light"]').click();
      const lightApplied = document.documentElement.classList.contains('theme-light');

      document.querySelector('[data-project-filter="backend"]').click();
      const backendCount = document.querySelectorAll('[data-project-card]').length;
      document.querySelector('[data-project-filter="all"]').click();
      const allCount = document.querySelectorAll('[data-project-card]').length;

      document.getElementById('open-resume-btn').click();
      const dialogOpen = document.getElementById('resume-dialog').open;
      document.getElementById('close-resume-btn').click();
      const dialogClosed = !document.getElementById('resume-dialog').open;

      let openedUrl = '';
      window.open = (url) => { openedUrl = url; return null; };
      document.getElementById('contact-name').value = 'Tester';
      document.getElementById('contact-email').value = 'tester@example.com';
      document.getElementById('contact-message').value = 'Hello Vinay';
      document.getElementById('contact-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      const statusText = document.getElementById('form-status').textContent;

      return { darkApplied, lightApplied, backendCount, allCount, dialogOpen, dialogClosed, openedUrl, statusText };
    })()`);

    assert(interactive.darkApplied && interactive.lightApplied, 'Theme switcher failed');
    assert.equal(interactive.backendCount, 1, 'Backend filter should show 1 project');
    assert.equal(interactive.allCount, 4, 'All filter should show 4 projects');
    assert(interactive.dialogOpen && interactive.dialogClosed, 'Resume dialog failed');
    assert(interactive.openedUrl.startsWith('mailto:vinayravindranatha@gmail.com'), 'Mailto URL mismatch');
    assert.equal(interactive.statusText, 'Draft prepared — send from your email app.');

    console.log('PASS [interactive]: theme switcher, project filter, resume modal, and contact form verified!');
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
