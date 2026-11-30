import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { heroData } from '../src/data/hero.js';
import { experienceData } from '../src/data/experience.js';
import { projectsData } from '../src/data/projects.js';
import { resumeData } from '../src/data/resume.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

assert.equal(heroData.tagline, 'Full Stack Software Engineer');
assert.equal(projectsData.highlights.length, 7);

const experiences = experienceData.experiences;
assert.equal(experiences.find(e => e.slug === 'light-and-wonder-employment').period, 'Mar 2023 – Jul 2025');
assert.equal(experiences.find(e => e.slug === 'liminal-custody').period, 'Nov 2025 – Mar 2026');
assert.equal(experiences.find(e => e.slug === 'medha-innovations').period, 'Mar 2026 – Nov 2026');

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public/resumes/manifest.json'), 'utf8'));
for (const [name, expected] of Object.entries(manifest.files)) {
  const bytes = fs.readFileSync(path.join(root, 'public/resumes', name));
  assert(bytes.subarray(0, 5).toString() === '%PDF-');
  assert.equal(createHash('sha256').update(bytes).digest('hex'), expected, `PDF mismatch: ${name}`);
}

assert.equal(resumeData.url, `/resumes/${manifest.preferred}`);

for (const image of resumeData.pageImages) {
  const bytes = fs.readFileSync(path.join(root, 'public', image));
  const isWebp = bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP';
  const isPng = bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  assert(isWebp || isPng, `Unsupported resume preview image format: ${image}`);
}

console.log('PASS: portfolio data, resume hashes, and page images are valid!');
