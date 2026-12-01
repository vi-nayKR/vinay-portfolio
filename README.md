# Vinay K R — Portfolio

Canonical site: https://portfolio.vinaykr.workers.dev/  
Built from scratch with **plain Vanilla HTML5, CSS3, and ES Module JavaScript** — zero frontend framework or CSS bundler dependencies.

## Structure

```text
index.html                  HTML5 shell, SEO/OG metadata, and theme pre-hydration
src/data/portfolio.js       Profile, skills, experience, projects, education & publication data
src/styles/main.css         CSS tokens (Light/Dark/System), responsive grid & glass cards
src/app.js                  Vanilla JS renderer, theme switcher, project filter, resume modal & form
public/resumes/             Synced 1-page PDF resume & PNG preview
scripts/                    Zero-dependency Node build, dev server, content check & Chrome verify
wrangler.jsonc              Cloudflare Workers static-assets deployment config
```

## Develop & Verify

```sh
npm run dev             # Local static server (http://127.0.0.1:5173)
npm run check:content   # Validate resume hashes, PNG preview, and portfolio data
npm run build           # Output static bundle into dist/
npm run verify          # Full content check + build + headless Chrome verification
npm run deploy          # Build and publish dist/ via Wrangler
```
