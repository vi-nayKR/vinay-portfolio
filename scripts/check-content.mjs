import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { portfolioData } from '../src/data/portfolio.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STALE_RESUME_HASH = 'babef5c2dbbc1a01f55cd8a54482c02e2cba61cd2d3f293b7afb2e41ab3f88f3';

const STALE_STRINGS = [
  'Medha Innovations',
  '3.5+ years',
  '~49.5K LOC',
  'LeetCode',
  'NeetCode',
  'x.com/vnay_kr',
  'medha-platform-infra',
  'medhainnovation2026.workers.dev',
  'Market-Data Terminal',
  'Founding Full-Stack Engineer',
  'Open to Opportunities',
  'ECS, ALB',
];

// 1. Verify profile fields
const { profile, skills, experience, projects, education, publication, contact } = portfolioData;

assert.equal(profile.firstName, 'Vinay');
assert.equal(profile.name, 'Vinay K R');
assert.equal(profile.role, 'Full Stack Engineer');
assert.equal(profile.location, 'Bengaluru, India');
assert.equal(profile.availability, 'Immediate Joiner');
assert.equal(profile.phone, '+91-7975893210');
assert.equal(profile.phoneHref, 'tel:+917975893210');
assert.equal(profile.email, 'vinayravindranatha@gmail.com');
assert.equal(profile.emailHref, 'mailto:vinayravindranatha@gmail.com');
assert.equal(profile.linkedinLabel, 'linkedin.com/in/vi-naykr');
assert.equal(profile.linkedinUrl, 'https://linkedin.com/in/vi-naykr');
assert.equal(profile.githubLabel, 'github.com/vi-nayKR');
assert.equal(profile.githubUrl, 'https://github.com/vi-nayKR');
assert.equal(profile.portfolioLabel, 'portfolio.vinaykr.workers.dev');
assert.equal(profile.portfolioUrl, 'https://portfolio.vinaykr.workers.dev');
assert.equal(
  profile.summary,
  'Full Stack Engineer with 3+ years of experience building high-concurrency Go (Golang), Node.js, and C# / .NET distributed backends and enterprise React and Angular applications across fintech, digital-asset custody, regulated gaming, and SaaS. Skilled in transaction integrity, multi-tenant Auth0 RBAC security, PostgreSQL, SQL Server, Redis, Docker, Kubernetes, and AWS.'
);
assert.deepEqual(profile.stackHighlight, [
  'Go (Golang)',
  'Node.js',
  'C# / .NET',
  'React',
  'Angular',
  'PostgreSQL',
  'Redis',
  'Kubernetes',
  'AWS',
]);

// 2. Verify 4 skill groups verbatim
assert.equal(skills.length, 4, 'Expected exactly 4 skill groups');
assert.deepEqual(skills, [
  {
    id: 'frontend',
    index: '01',
    title: 'Frontend',
    items: [
      'React',
      'Angular (2+)',
      'TypeScript',
      'JavaScript (ES6+)',
      'RxJS',
      'Reactive Forms',
      'Route Guards & Interceptors',
      'HTML5',
      'CSS3',
    ],
  },
  {
    id: 'backend',
    index: '02',
    title: 'Backend & Distributed Systems',
    items: [
      'Go (Golang) (Chi, pgx, Goroutines, Channels, gRPC)',
      'Node.js (Express.js)',
      'C# / ASP.NET Core Web API',
      'REST APIs',
      'WebSockets',
      'NATS JetStream',
      'Microservices',
    ],
  },
  {
    id: 'databases',
    index: '03',
    title: 'Databases, Caching & Security',
    items: [
      'PostgreSQL (PostGIS, Row-Level Locking, ACID Transactions, Keyset Pagination)',
      'SQL Server (SSMS)',
      'Redis (Pub/Sub, Caching, Session Locks, Nonce Protection)',
      'Auth0 (JWT, Step-Up 2FA, Multi-Tenant RBAC)',
      'Azure Key Vault',
    ],
  },
  {
    id: 'cloud',
    index: '04',
    title: 'Cloud, DevOps & Observability',
    items: [
      'AWS (S3, IAM, CloudWatch, ECS)',
      'Docker',
      'Kubernetes',
      'Argo CD (GitOps)',
      'GitHub Actions',
      'GitLab CI/CD',
      'Kustomize',
      'OpenTelemetry',
      'Prometheus',
      'Grafana',
      'Linux',
    ],
  },
]);

// 3. Verify 3 experience roles verbatim
assert.equal(experience.length, 3, 'Expected exactly 3 experience roles');
assert.deepEqual(experience[0], {
  id: 'medha',
  company: 'Medha',
  legalEntity: '2-Member Bootstrapped Startup',
  promotionNote: '',
  role: 'Pandit & Yajman Discovery Platform',
  period: 'Mar 2026 – Nov 2026',
  location: 'Bengaluru, India',
  bullets: [
    'Co-founded a 2-member bootstrapped ceremony discovery and booking platform (nominal booking fee; shut down Nov 2026 after CAC validation), building a Go modular monolith (Chi, pgx) and React 19 / TypeScript web and admin UIs with RS256 JWT RBAC.',
    'Built a context-propagated PostgreSQL transaction executor with unique constraints preventing double bookings, alongside PostGIS (GIST) spatial discovery and keyset pagination sustaining <200 ms p95 REST latency.',
    'Engineered a scalable WebSocket chat gateway (Go goroutines, bounded worker pools, graceful shutdown, Redis Pub/Sub fan-out) and automated CI/CD & GitOps via GitHub Actions, Docker, Kustomize, Argo CD on k3s, Sealed Secrets, NetworkPolicies, and Traefik.',
  ],
  tags: ['Go (Chi, pgx)', 'React 19', 'TypeScript', 'PostgreSQL (PostGIS)', 'Redis', 'Kubernetes (k3s)', 'Argo CD'],
  repoLabel: 'github.com/vi-nayKR/medha-platform-api',
  repoUrl: 'https://github.com/vi-nayKR/medha-platform-api',
});

assert.deepEqual(experience[1], {
  id: 'liminal',
  company: 'Liminal Custody',
  legalEntity: 'First Answer India Services Pvt Ltd',
  promotionNote: '',
  role: 'Software Engineer - Full Stack',
  period: 'Nov 2025 – Mar 2026',
  location: 'Bengaluru, India',
  bullets: [
    'Engineered distributed MPC threshold-signing workflows across Node.js microservices, TypeScript SDKs, and Azure Key Vault (ECDSA EVM/BTC, EdDSA Solana/Stellar) with Redis TTL session locks and idempotent rounds to prevent stuck sessions and double-signing.',
    'Built a short-circuiting Firewall Policy Engine (Node.js + Angular) enforcing per-org/wallet rules (allow/blocklists, velocity limits, IP/time/geo rules, FATF Travel Rule, async TRM Labs risk screening with fallback timeouts) with Redis caching and an Angular policy module.',
    'Implemented layered multi-tenant Auth0 JWT middleware (AsyncLocalStorage context, composable RBAC, IP allowlist guards) with Redis nonce replay protection for step-up 2FA, paired with Angular guards, interceptors, and RxJS BehaviorSubject org switching.',
  ],
  tags: ['Node.js', 'Angular', 'TypeScript', 'Redis', 'Auth0', 'Azure Key Vault', 'RxJS'],
});

assert.deepEqual(experience[2], {
  id: 'lnw',
  company: 'Light & Wonder',
  legalEntity: 'LNW India Solutions Pvt Ltd',
  promotionNote: 'Software Engineering Intern (Mar 2023 – Jul 2023): Completed a 16-week Full Stack engineering internship, earning full-time conversion to Associate Software Engineer.',
  role: 'Senior Associate Software Engineer',
  period: 'Aug 2023 – Jul 2025',
  location: 'Bengaluru, India',
  bullets: [
    'Built high-throughput Go (Golang) telemetry-ingestion services and C# / .NET Core APIs for CONNEXUS, a real-time slot-machine tracking platform ingesting continuous status and usage events across casino floor hardware.',
    'Developed C# / ASP.NET Core Web APIs for Engage, a cross-platform player management system powering onboarding, profile management, and unified workflows across slot machines and table games.',
    'Led frontend modernization for 2 enterprise clients, rewriting legacy AngularJS screens to Angular and migrating Angular apps to React with modular UI components, routing, state management, and REST APIs.',
    'Diagnosed and resolved a critical Angular / RxJS WebSocket subscription memory leak causing slot-machine terminals to hang after ~1 hour of operation, restoring multi-day hardware uptime.',
  ],
  tags: ['Go', 'C# / .NET Core', 'React', 'Angular', 'SQL Server', 'RxJS', 'WebSockets'],
});

// 4. Verify 1 project verbatim
assert.equal(projects.length, 1, 'Expected exactly 1 project');
assert.deepEqual(projects[0], {
  id: 'payments',
  title: 'Distributed Payments & Ledger Engine',
  subtitle: 'Go Microservice',
  period: '',
  category: 'backend',
  badge: 'Go · gRPC (mTLS) · Ledger',
  stack: ['Go', 'PostgreSQL', 'Redis', 'gRPC (mTLS)', 'NATS JetStream', 'OpenTelemetry', 'Docker'],
  bullets: [
    'Engineered a double-entry ledger microservice in Go using gRPC protobuf contracts, PostgreSQL row-locked ACID transactions, transactional outbox streaming over NATS JetStream, and Redis idempotency keys in Docker.',
    'Built a lease-based transfer saga orchestrator (hold, capture, compensating release, Redis velocity/risk screening) across 6 mTLS-secured Go services, verified via repeatable-read reconciliation, OpenTelemetry tracing, and a Toxiproxy chaos harness.',
  ],
  repoLabel: 'github.com/vi-nayKR/payments',
  repoUrl: 'https://github.com/vi-nayKR/payments',
});

// 5. Verify education, publication, and contact
assert.deepEqual(education, {
  degree: 'B.E. in Computer Science & Engineering',
  school: 'Siddaganga Institute of Technology (SIT), Tumakuru',
  cgpa: '8.65/10.0',
  period: '2019 – 2023',
});

assert.deepEqual(publication, {
  role: 'Co-author',
  title: 'Data Visualisation of Time Tradable Assets Using Machine Learning',
  venue: 'IEEE NMITCON, 2023',
  doi: '10.1109/NMITCON58196.2023.10275962',
  doiUrl: 'https://doi.org/10.1109/NMITCON58196.2023.10275962',
});

assert.equal(contact.email, 'vinayravindranatha@gmail.com');
assert.equal(contact.phone, '+91-7975893210');
assert.equal(contact.location, 'Bengaluru, India');
assert.equal(contact.availability, 'Immediate Joiner');
assert.equal(contact.links.length, 5, 'Expected 5 contact links');
assert.deepEqual(
  contact.links.map((l) => l.href),
  [
    'tel:+917975893210',
    'mailto:vinayravindranatha@gmail.com',
    'https://linkedin.com/in/vi-naykr',
    'https://github.com/vi-nayKR',
    'https://portfolio.vinaykr.workers.dev',
  ]
);

// 6. Verify zero stale strings across source/metadata files
const filesToScan = ['src/data/portfolio.js', 'src/app.js', 'index.html', 'public/llms.txt'];
for (const relPath of filesToScan) {
  const fullPath = path.join(root, relPath);
  assert(fs.existsSync(fullPath), `Missing expected file: ${relPath}`);
  const contents = fs.readFileSync(fullPath, 'utf8');
  for (const stale of STALE_STRINGS) {
    assert(!contents.includes(stale), `Stale string "${stale}" found in ${relPath}`);
  }
}

// Verify key positive metadata markers in index.html & public/llms.txt
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const marker of [
  '3+ years',
  'Immediate Joiner',
  '+91-7975893210',
  'vinayravindranatha@gmail.com',
  'linkedin.com/in/vi-naykr',
  'github.com/vi-nayKR',
]) {
  assert(indexHtml.includes(marker), `index.html missing expected metadata marker: "${marker}"`);
}

const llmsTxt = fs.readFileSync(path.join(root, 'public/llms.txt'), 'utf8');
for (const marker of [
  'Vinay K R',
  '3+ years',
  'Immediate Joiner',
  '+91-7975893210',
  'vinayravindranatha@gmail.com',
  '10.1109/NMITCON58196.2023.10275962',
  'Liminal Custody',
  'Light & Wonder',
]) {
  assert(llmsTxt.includes(marker), `public/llms.txt missing expected marker: "${marker}"`);
}

// 7. Verify orphaned research-terminal.png is deleted
assert(
  !fs.existsSync(path.join(root, 'public/images/research-terminal.png')),
  'Orphaned asset public/images/research-terminal.png must not exist'
);
if (fs.existsSync(path.join(root, 'dist'))) {
  assert(
    !fs.existsSync(path.join(root, 'dist/images/research-terminal.png')),
    'Orphaned asset dist/images/research-terminal.png must not exist'
  );
}

// 8. Verify resume PDFs, manifest hashes, and preview PNG
const resumesDir = path.join(root, 'public/resumes');
const manifestPath = path.join(resumesDir, 'manifest.json');
assert(fs.existsSync(manifestPath), 'Missing public/resumes/manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

assert(manifest.preferred && manifest.files?.[manifest.preferred], 'manifest.json missing valid preferred PDF');
assert.equal(profile.resumeUrl, `/resumes/${manifest.preferred}`);

const pdfFilesOnDisk = fs.readdirSync(resumesDir).filter((f) => f.toLowerCase().endsWith('.pdf'));
assert(pdfFilesOnDisk.length > 0, 'No PDF files found in public/resumes/');

for (const pdfFile of pdfFilesOnDisk) {
  assert(
    Object.prototype.hasOwnProperty.call(manifest.files, pdfFile),
    `PDF on disk not listed in manifest.json: ${pdfFile}`
  );
}

for (const [name, expectedHash] of Object.entries(manifest.files)) {
  const pdfPath = path.join(resumesDir, name);
  assert(fs.existsSync(pdfPath), `Missing PDF listed in manifest.json: ${name}`);
  const bytes = fs.readFileSync(pdfPath);
  assert.equal(bytes.subarray(0, 5).toString('ascii'), '%PDF-', `Invalid PDF header: ${name}`);
  const actualHash = createHash('sha256').update(bytes).digest('hex');
  assert.equal(actualHash, expectedHash, `PDF hash mismatch: ${name}`);
  assert.notEqual(actualHash, STALE_RESUME_HASH, `PDF ${name} still has stale pre-redesign hash`);
}

const previewRel = profile.resumePreview.replace(/^\/+/, '');
const previewPath = path.join(root, 'public', previewRel);
assert(fs.existsSync(previewPath), `Missing resume preview PNG: ${previewPath}`);
const previewBytes = fs.readFileSync(previewPath);
assert(
  previewBytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  'Resume preview must have a valid PNG signature'
);

console.log('PASS: portfolio content, zero stale markers, resume hashes, and preview PNG are valid!');
