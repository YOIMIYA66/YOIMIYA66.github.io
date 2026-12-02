# YOIMIYA66.github.io

**Personal portal and career landing page for Lyu Bingrong (`YOIMIYA66`).**

[![Live Site](https://img.shields.io/badge/Live-yoimiya66.github.io-059669?style=flat-square)](https://yoimiya66.github.io/)
[![Build: Vite 8](https://img.shields.io/badge/Build-Vite%208-3b82f6?style=flat-square)](package.json)
[![Deploy: GitHub Pages](https://img.shields.io/github/actions/workflow/status/YOIMIYA66/YOIMIYA66.github.io/deploy.yml?branch=main&style=flat-square&label=Pages&color=2ea043)](https://github.com/YOIMIYA66/YOIMIYA66.github.io/actions/workflows/deploy.yml)

---

## Live Preview

Visit **[https://yoimiya66.github.io/](https://yoimiya66.github.io/)**

## Tech Stack

- **Frontend**: Vanilla HTML / CSS / ES Modules (`index.html`, `src/main.js`, `src/pixel-companion.js`, `src/style.css`)
- **Build Tool**: Vite 8 (`vite.config.js`), zero runtime npm dependencies
- **Assets & Verification**: Pre-generated showcase WebP/PNG assets (`public/assets/`), Playwright verification scripts (`scripts/`)
- **Deployment**: Automated via GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) on every push to `main` (Node.js 22 → `npm ci` → `npm run build` → GitHub Pages)

## Local Development

```bash
npm ci
npm run dev      # Start local Vite dev server
npm run build    # Build production bundle into ./dist
npm run preview  # Preview production build locally
```
