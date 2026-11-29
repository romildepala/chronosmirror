# Chronos Mirror

The website at https://www.chronosmirror.com: a memory half-life calculator plus Romil's favourite reads about time.

- **Page text and layout:** `index.html` (plain HTML, one column). The calculator lives in `src/main.ts`.
- **Add or change a "Good Read":** edit `src/content/good-reads.ts` (one line per item).
- **Publishing:** every change saved to the `main` branch goes live automatically within a couple of minutes (GitHub Pages, see `.github/workflows/deploy.yml`). Hosting is free.
- **Domain:** registered at Squarespace; DNS points `chronosmirror.com` (A records 185.199.108-111.153) and `www` (CNAME romildepala.github.io) at GitHub Pages.
