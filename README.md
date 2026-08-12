# deemaio.github.io

Personal portfolio site for **Deema Wattegedara** — Full-Stack Developer.
Hand-built static site: no framework, no build step, no trackers, no dependencies
beyond two webfonts.

**Live:** https://deemaio.github.io

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | Page structure, meta tags, JSON-LD `Person` schema |
| `styles.css` | Design tokens, layout, light/dark themes, responsive rules |
| `script.js` | Theme toggle, mobile nav, scrollspy, reveal animations, copy-email |
| `404.html` | Custom not-found page (GitHub Pages serves this automatically) |
| `assets/favicon.svg` | Scalable favicon |
| `assets/apple-touch-icon.png` | 180×180 iOS home-screen icon |
| `assets/og-image.png` | 1200×630 social share card |
| `site.webmanifest` | PWA/install metadata |
| `robots.txt`, `sitemap.xml` | Search-engine directives |
| `.nojekyll` | Serves files verbatim, skipping Jekyll processing |

## Features

- **Themes** — dark by default, follows the OS preference on first visit, and the
  manual toggle persists to `localStorage`. Applied pre-paint so there is no flash.
- **Accessibility** — skip link, visible focus rings, semantic landmarks and
  headings, labelled controls, `aria-expanded` on the menu, `aria-current` on the
  active nav link, and full `prefers-reduced-motion` support.
- **No-JS friendly** — reveal animations are only armed once JS runs, so all
  content is visible with scripting disabled.
- **SEO** — canonical URL, Open Graph and Twitter cards, structured data, sitemap.
- **Performance** — zero JS dependencies, scroll handlers throttled with
  `requestAnimationFrame`, `IntersectionObserver` for reveals and scrollspy.
- **Print** — a clean stylesheet variant that drops chrome and decoration.

## Local development

No build step. Open `index.html` directly, or serve it so that root-relative
paths (`/styles.css`, `/assets/…`) resolve the way they do in production:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Editing content

Everything is in `index.html` — there is no CMS or data file.

- **Hero** — headline, intro line, and the `profile.ts` code window
- **Stat row** — the `data-count` attribute drives the animated number
- **Experience** — `<li class="timeline-item">` entries
- **Work** — `<article class="card">` entries
- **Skills** — `.skill-group` blocks, grouped by category
- **Contact** — email in both the `mailto:` link and the button's `data-email`

Colour, spacing, and typography are all CSS custom properties at the top of
`styles.css`; change `--accent` and `--accent-2` to restyle the whole site.

## Regenerating the social image

`assets/og-image.png` was rendered from an HTML template with headless Chrome:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --window-size=1200,630 --virtual-time-budget=6000 --screenshot=assets/og-image.png file:///absolute/path/to/og.html
```

## Deployment

Pushing to `main` publishes automatically via GitHub Pages
(**Settings → Pages → Deploy from a branch → `main` / `root`**).
