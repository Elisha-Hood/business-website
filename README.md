# Studio website (redesign v2)

A static site: plain HTML, one stylesheet (`styles.css`) and one script (`script.js`). No framework and no runtime dependencies. Fonts are self-hosted in `assets/fonts/` (Bricolage Grotesque, Instrument Sans, Geist Mono; all SIL Open Font License), so no third-party requests are made.

The business name is not chosen yet. The header shows a provisional “Studio” wordmark marked “Name to come”; see `docs/CONFIRM-BEFORE-LAUNCH.md` item 1.

| Page | File |
| --- | --- |
| Home (interactive before/after hero) | `index.html` |
| Our work | `work.html` |
| Case study: Impressive Finishes | `impressive-finishes.html` |
| Case study: ProGlide Academy | `proglide-academy.html` |
| Website design & redesign | `website-design.html` |
| Maintenance & support | `website-maintenance.html` |
| About the studio | `about.html` |
| Free website review (contact) | `contact.html` |
| Not found | `404.html` |

## Design system in brief

- Dark “stage” surfaces show the work; warm “bone” surfaces (`.light`) carry reading-heavy sections. One accent (`--signal`) marks change.
- The recurring element is the **seam**: the before/after divider in the hero and case studies (`makeSeam()` in `script.js`), the link and button hover wipes, and the page-to-page transition.
- Page transitions use cross-document View Transitions (`@view-transition`), and scroll reveals use CSS scroll-driven animations. Browsers without them simply show the page; content is never hidden waiting for an animation.
- Everything honours `prefers-reduced-motion`. The site still works fully with JavaScript off (the sliders sit at 50%).
- Hero project data (screenshots, pins, notes) lives in the `PROJECTS` object in `script.js`. Pin `x`/`y` are percentages of the screenshot; a note shows its “after” text once the seam passes its `x`.
- ProGlide had no previous site, so its “before” is an illustrated layout sketch (`assets/work/pg-plan-*.svg`), labelled as an illustration wherever it appears.

## Branches and deployment

- **Production** is GitHub Pages, deployed from `main` (classic “deploy from branch”) to `https://elisha-hood.github.io/business-website/`. GitHub Pages only builds its configured source branch, so pushing other branches does not deploy anything.
- **`redesign-v2`** holds the complete redesign for review. It must not be merged until the items in [`docs/CONFIRM-BEFORE-LAUNCH.md`](docs/CONFIRM-BEFORE-LAUNCH.md) are settled and the [launch checklist](docs/LAUNCH-CHECKLIST.md) is followed. Don't add workflow files to this branch. Handoff notes for continuing the redesign (direction, architecture, open issues): [`docs/REDESIGN-V2.md`](docs/REDESIGN-V2.md).

## Preview vs production

The source files are **preview-safe by default**:

- Every page has `<meta name="robots" content="noindex, nofollow">`.
- `_headers` sends `X-Robots-Tag: noindex, nofollow` on hosts that support it (Cloudflare Pages, Netlify). GitHub Pages ignores it, so the meta tag is the fallback.
- `robots.txt` allows crawling so crawlers can actually *see* the noindex directive.
- There are no canonical URLs or sitemap, because the production domain isn't confirmed yet.
- Items needing approval are recorded as `<!-- confirm: … -->` comments in the page source (not shown to visitors), and the footer says “Preview build, not the live site”.
- The contact form runs in a labelled preview mode and never sends anything.

Production output comes from the build script and `site.config.json`:

```bash
node scripts/build.mjs                       # preview build → dist/ (same safety defaults)
node scripts/build.mjs --mode=production     # production build → dist/
```

The production build refuses to run without a confirmed `production.origin`. If `production.indexable` is `true`, it also refuses while any `<!-- confirm: … -->` marker remains, while `business.confirmed` is false, or while the contact form has no endpoint. When it does run with indexing enabled, it removes the noindex tag, adds canonical / `og:url` / `og:image` tags, structured data limited to confirmed facts, `sitemap.xml`, and a `robots.txt` that points to it.

## Local preview

```bash
python3 -m http.server 8080      # from the repository root
# open http://localhost:8080/
```

## Tests

`tests/smoke.mjs` runs Playwright browser checks on every page: layout at 360/390/768/1024/1440px, console and network errors, internal links and #targets, the hero seam (intro, pointer, keyboard, touch, project switch), the Services menu and phone dock, case-study sliders and sticky screens, reduced motion, no-JS rendering, form validation and honest submission states.

```bash
python3 -m http.server 8080 &
BASE=http://localhost:8080/ node tests/smoke.mjs
```

It needs Playwright with Chromium (`npm i -D playwright && npx playwright install chromium` on a machine that doesn't have them).

## Contact form

See [`docs/CONTACT-FORM.md`](docs/CONTACT-FORM.md).
