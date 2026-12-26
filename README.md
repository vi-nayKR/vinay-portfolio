# Vinay K R — Backend & Distributed Systems Engineer Portfolio

Canonical site: https://portfolio.vinaykr.workers.dev/  
Built with **plain Vanilla HTML5, CSS3, and ES Module JavaScript** — zero frontend framework or CSS bundler dependencies.

Positioned around **Backend & Distributed Systems Engineering** (Go, PostgreSQL, Redis, Node.js, TypeScript), Bengaluru, immediate joiner — featuring exact employment dates, the [payments](https://github.com/vi-nayKR/payments) lost-capture-reply ledger project, and [medha-platform-api](https://github.com/vi-nayKR/medha-platform-api) booking and chat architecture.

## Structure

```text
index.html                  HTML5 shell, SEO/OG metadata, and theme pre-hydration
src/data/portfolio.js       Profile, skills, experience, projects, education & publication data
src/styles/main.css         CSS tokens (Light/Dark/System), responsive grid & editorial cards
src/app.js                  Vanilla JS renderer, theme switcher, project filter, resume modal & form
public/resumes/             Downloadable PDF resume & PNG preview (regenerate when resume copy updates)
public/llms.txt             Machine-readable profile summary
scripts/                    Zero-dependency Node build, dev server, content check & Chrome verify
wrangler.jsonc              Cloudflare Workers static-assets deployment config
```

## Develop & Verify

```sh
npm run dev             # Local static server (http://127.0.0.1:5173)
npm run check:content   # Validate content markers, resume hashes, PNG preview & no stale claims
npm run build           # Output static bundle into dist/
npm run verify          # Full content check + build + headless Chrome verification
npm run deploy          # Manual deploy: build and publish dist/ via Wrangler
```

> **Note:** `public/resumes/*.pdf` and `public/resumes/pages/page-1.png` are binary assets verified by SHA-256 in `public/resumes/manifest.json`. Update them manually from the latest resume source when publishing a new PDF revision.
