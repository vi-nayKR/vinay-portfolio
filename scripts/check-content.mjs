import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { portfolioData } from '../src/data/portfolio.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

assert.equal(portfolioData.profile.name, 'Vinay K R');
assert.equal(portfolioData.profile.role, 'Full Stack Engineer');
assert.equal(portfolioData.projects.length, 4);
assert.equal(portfolioData.experience.length, 3);

assert.equal(portfolioData.experience[0].company, 'Medha Innovations');
assert.equal(portfolioData.experience[0].period, 'Mar 2026 – Nov 2026');
assert.equal(portfolioData.experience[1].company, 'Liminal Custody');
assert.equal(portfolioData.experience[1].period, 'Nov 2025 – Mar 2026');
assert.equal(portfolioData.experience[2].company, 'Light & Wonder');
assert.equal(portfolioData.experience[2].period, 'Mar 2023 – Jul 2025');

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public/resumes/manifest.json'), 'utf8'));
for (const [name, expected] of Object.entries(manifest.files)) {
  const bytes = fs.readFileSync(path.join(root, 'public/resumes', name));
  assert(bytes.subarray(0, 5).toString() === '%PDF-', `Invalid PDF header: ${name}`);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), expected, `PDF hash mismatch: ${name}`);
}

assert.equal(portfolioData.profile.resumeUrl, `/resumes/${manifest.preferred}`);

const previewPath = path.join(root, 'public', portfolioData.profile.resumePreview);
const previewBytes = fs.readFileSync(previewPath);
assert(
  previewBytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])),
  'Resume preview must be a valid PNG'
);

console.log('PASS: portfolio content, experience timeline, resume hashes, and preview PNG are valid!');
