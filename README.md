# Param Prajapati — Portfolio

Personal portfolio site built with **React, TypeScript, and Vite**. Content comes from my resume and project work, including the **Trade Promo Optimiser** platform.

**Live site:** https://param3504.github.io/Portfolio/

## Run locally

The deploy workflow builds with Node.js 20, so use Node.js 20 or newer locally.

```bash
git clone https://github.com/Param3504/Portfolio.git
cd Portfolio
npm install
npm run dev
```

Open the URL shown in the terminal, usually `http://localhost:5173`.

## Build for production

```bash
npm run build
npm run preview
```

The build output goes to `dist/`.

## Deploy

Every push to `main` triggers `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages. In the repo settings, **Pages → Build and deployment** must be set to **GitHub Actions**.

`vite.config.ts` sets `base: "/Portfolio/"`. Keep it in sync with the repo name, because GitHub Pages serves the site from that path.

## Replace placeholder images

Drop files into `public/` using the same names:

| File | Use |
|------|-----|
| `profile.png` | Hero photo and social preview image. If you change the extension, update the `src` in `src/App.tsx` and the `og:image` and `twitter:image` tags in `index.html`. |
| `project-trade-promo.svg` | Trade Promo Optimiser screenshot |
| `project-genai.svg` | Atlas and GenAI project |
| `project-default.svg` | Other projects |

## Project order

1. **Trade Promo Optimiser** (featured): execDas RGM dashboard
2. Atlas Companion, Data Product Marketplace, Smart Targets
3. Academic and side projects
