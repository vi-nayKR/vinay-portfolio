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
  'AI and Full-Stack Engineer',
  '21 bounded contexts',
  '<200 ms p95',
  'preventing double bookings',
  '13.85',
  '13,85',
  '20–24 LPA',
  '20-24 LPA',
];

// 1. Verify profile fields
const { profile, skills, experience, projects, education, publication, contact } = portfolioData;

assert.equal(profile.firstName, 'Vinay');
assert.equal(profile.name, 'Vinay K R');
assert.equal(profile.role, 'Backend & Distributed Systems Engineer');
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
assert(profile.summary.includes('Backend & Distributed Systems Engineer'));
assert(profile.summary.includes('~2 yrs 4 mos'));
assert(profile.summary.includes('16-week internship'));
assert(profile.summary.includes('~9 mos'));
assert.deepEqual(profile.stackHighlight, [
  'Go (Golang)',
  'PostgreSQL',
  'Redis',
  'Node.js',
  'TypeScript',
  'gRPC',
  'Docker',
  'Kubernetes',
  'AWS',
]);

// 2. Verify 4 skill groups in backend-first order
assert.equal(skills.length, 4, 'Expected exactly 4 skill groups');
assert.deepEqual(
  skills.map((g) => g.id),
  ['backend', 'databases', 'cloud', 'frontend']
);

// 3. Verify 3 experience roles and exact dates/titles
assert.equal(experience.length, 3, 'Expected exactly 3 experience roles');
assert.equal(experience[0].id, 'medha');
assert.equal(experience[0].role, 'Co-founder');
assert.equal(experience[0].period, 'Mar 2026 – Nov 2026');
assert.equal(experience[0].repoUrl, 'https://github.com/vi-nayKR/medha-platform-api');
assert(experience[0].bullets.join(' ').includes('(pandit_id, event_id)'));
assert(experience[0].bullets.join(' ').includes('customer acquisition cost'));

assert.equal(experience[1].id, 'liminal');
assert.equal(experience[1].role, 'Software Engineer - Full Stack');
assert.equal(experience[1].period, 'Nov 2025 – Early Mar 2026');
assert(experience[1].bullets.join(' ').includes('AsyncLocalStorage'));
assert(experience[1].bullets.join(' ').includes('TRM Labs'));

assert.equal(experience[2].id, 'lnw');
assert.equal(experience[2].role, 'Senior Associate Software Engineer');
assert.equal(experience[2].period, 'Aug 2023 – Jul 2025');
assert(experience[2].promotionNote.includes('Mar 2023 – Jul 2023'));
assert(experience[2].promotionNote.includes('16-week internship'));
assert(experience[2].bullets.join(' ').includes('CONNEXUS'));
assert(experience[2].bullets.join(' ').includes('Engage'));
assert(experience[2].bullets.join(' ').includes('iVIEW'));
assert(experience[2].bullets.join(' ').includes('2 GB'));

// 4. Verify 2 flagship projects
assert.equal(projects.length, 2, 'Expected exactly 2 projects');
assert.equal(projects[0].id, 'payments');
assert.equal(projects[0].repoUrl, 'https://github.com/vi-nayKR/payments');
assert(projects[0].bullets.join(' ').includes('6 Go services'));
assert(projects[0].bullets.join(' ').includes('TestSagaResumesAfterCrash'));
assert(projects[0].bullets.join(' ').includes('5 wallet reconciliation checks'));

assert.equal(projects[1].id, 'medha');
assert.equal(projects[1].repoUrl, 'https://github.com/vi-nayKR/medha-platform-api');
assert(projects[1].bullets.join(' ').includes('21 top-level internal Go packages'));
assert(projects[1].bullets.join(' ').includes('(pandit_id, event_id)'));

// 5. Verify education, publication, and contact
assert.deepEqual(education, {
  degree: 'B.E. in Computer Science & Engineering',
  school: 'Siddaganga Institute of Technology (SIT), Tumakuru',
  cgpa: '8.65/10.0',
  period: '2019 – 2023',
});

assert.equal(publication.role, 'Co-author');
assert.equal(publication.title, 'Data Visualisation of Time Tradable Assets Using Machine Learning');
assert.equal(publication.venue, 'IEEE NMITCON, 2023');
assert.equal(publication.doi, '10.1109/NMITCON58196.2023.10275962');
assert.equal(publication.doiUrl, 'https://doi.org/10.1109/NMITCON58196.2023.10275962');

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
const filesToScan = ['src/data/portfolio.js', 'src/app.js', 'index.html', 'public/llms.txt', 'README.md'];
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
  'Backend &amp; Distributed Systems Engineer',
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
  'Backend & Distributed Systems Engineer',
  '~2 yrs 4 mos',
  'Immediate Joiner',
  '+91-7975893210',
  'vinayravindranatha@gmail.com',
  '10.1109/NMITCON58196.2023.10275962',
  'Liminal Custody',
  'Light & Wonder',
  'TestSagaResumesAfterCrash',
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
