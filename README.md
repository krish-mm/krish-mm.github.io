# Krish Moodbidri

Personal portfolio of Krish Moodbidri, a DevOps engineer in HPC / research computing, based in Hoover, AL. Live at [krishm.com](https://krishm.com).

The site is a single page. Sections, in order: Home, About, Contact, Work, Education, Skills, Tools, Hobbies, and Get in Touch.

## Stack

Static HTML, CSS, and JavaScript. No build step or framework.

- Type: [Outfit](https://fonts.google.com/specimen/Outfit) from Google Fonts
- Dark theme with a red accent, defined as CSS custom properties in `style.css`
- `script.js` handles the mobile navigation, current-section highlighting in the nav, and a typewriter line that respects `prefers-reduced-motion`
- `style.css` turns off smooth scrolling and decorative motion when `prefers-reduced-motion` is set

## Structure

```
.
├── CNAME                 # Custom domain: krishm.com
├── index.html            # All page content and sections
├── style.css
├── script.js
├── favicon.svg
├── .nojekyll             # Skip Jekyll processing on GitHub Pages
└── assets/
    ├── krish-portrait.jpg
    ├── krish-portrait.webp
    ├── krish-portrait-square.jpg
    └── krish-portrait-square.webp
```

## Run locally

Serve the repository root (needed for fonts, assets, and scripts to load cleanly):

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Deploy

GitHub Pages publishes the `main` branch from the repository root. The `CNAME` file sets the custom domain to `krishm.com`. HTTPS is enforced.

A push to `main` publishes the site. `.nojekyll` tells Pages not to run Jekyll on the files.

## Where to edit

- Copy, experience, education, skills, and contact links: `index.html`
- Portrait photos: the files in `assets/` (WebP is preferred, with JPEG fallback; the `-square` variants are used at 860px and below)
- Colors, typography, and layout: `style.css` (the `:root` variables at the top)
- Navigation and typewriter behavior: `script.js`
- Domain: `CNAME`
