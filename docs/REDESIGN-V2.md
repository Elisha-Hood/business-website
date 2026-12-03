# Redesign v2: handoff notes

Status as of 2026-12-03. Branch `redesign-v2`, created from `main` at `6c90bf4`. **Not merged, not deployed.** `main` still serves the previous design on GitHub Pages with noindex. Don't merge into `main` or deploy without the owner's explicit approval.

Private preview (owner-only claude.ai artifact, published from the `node scripts/build.mjs` preview output):
https://claude.ai/artifact/7RiytbjqHgpdug4o8K61HD (slug `340a8dd6-fa72-401f-9b3e-e15fc2bb8ef4`, current version `1796265823-7140`, built from commit `db686fb`). To refresh it after changes, rebuild into a scratch folder, call `list_files` on the artifact, then `publish_files` with `slug` and the current `base_version`. Ask `get_artifact` for the live version first.

## 1. Brief (from the owner)

- A complete creative rebuild that feels like a new website, not a variation. Keep the valuable content, portfolio assets and functionality.
- Positioning: well-built, fairly priced websites for small businesses, without big-agency pricing or padding. The service area is Canton, Cherokee County and Metro Atlanta, plus remote clients anywhere.
- The team is two people. **James** handles sales, client relationships, creative direction and strategy. **Samuel** handles development and complex technical systems. Their small size should read as an advantage: direct access and personal attention.
- Voice: human, confident, approachable. No marketing jargon. **Never invent results, testimonials, statistics or projects.**
- Avoid AI-template tropes: bento grids, rounded-card overload, generic gradients, floating badges, predictable section stacks. Don't imitate Apple, Linear or Stripe.
- **Name:** "Foundry Digital" is retired and the new name has not been chosen. Don't commit to a name without discussing it with the owner. The owner rejected the four suggestions offered (Plumb & Line, Etowah Web Works, Square & Level, Redline Studio).
- **Feedback on the first direction:** the owner liked the interactive hero that demonstrates real work, the immersive portfolio, and "show, don't tell". They rejected an earlier "marked-up print proof / newspaper" visual metaphor as too literal. They want the site **contemporary, sophisticated, visually impressive and technically advanced**, with annotations used only where they help. They also want a strong, cohesive identity across every page.

## 2. Creative direction (as built)

- **Idea: transformation you can control.** The site demonstrates the studio's value by letting visitors move between a real "before" and the real "after" themselves.
- **Surfaces:**
  - Dark "stage" (`--night #0b1110`) for showing work: hero, work page, case-study showcases.
  - Warm "bone" (`--bone #efebe3`, class `.light`) for reading-heavy sections: services, process, FAQs, the form.
- **Accent:** one signal colour, `--signal #ff5b37`, used for change: the seam, the "after" state, the main call to action. On bone, text uses `--signal-ink #b9361a` to meet contrast requirements.
- **Type:** self-hosted variable fonts in `assets/fonts/`, all under the SIL Open Font License.
  - Bricolage Grotesque for headings. Its `font-stretch` runs 75–100%; headings use about 76–90%.
  - Instrument Sans for body text.
  - Geist Mono for small labels.
- **The seam (signature motif):**
  - the before/after divider in the hero and the case studies
  - link underline and button hover wipes
  - the clip-path wipe between pages
  - the brand mark (a split square)
- **Annotations:** numbered pins on real screenshots, only where they explain a real change (hero pins, the "Where it started" screenshot on the Impressive Finishes page).
- **Wordmark:** provisional. The header reads "Studio" with a dashed "Name to come" tag, `assets/brand/icon.svg` is the split-square mark, and page titles contain no brand name.

## 3. Architecture

- **No framework, no build step for development.**
  - Plain HTML files at the repository root.
  - One `styles.css` (about 700 lines, sectioned with banner comments) and one `script.js` (vanilla JavaScript, one IIFE).
  - Hosting target is static: GitHub Pages today, or Cloudflare Pages or Netlify later.
- **Flat page files with relative links.** This works under the `/business-website/` base path and on any host. The old filenames (`about.html`, `website-design.html`, `website-maintenance.html`, `work.html`, `contact.html`) were kept so no existing links break.
- **Shared markup is duplicated in each page** (header, Services popover, phone dock, footer), as in the previous site. When changing navigation or the footer, change all 9 pages. The pages were first written by a one-off generator that was deliberately not committed. **The HTML files are now the source of truth: edit them directly.**
- **`scripts/build.mjs`** is unchanged. It checks each page and handles preview and production builds:
  - It discovers every `*.html` file in the root.
  - Each page must have exactly one `<h1>`, a unique title and description, the noindex meta tag, and the `<!-- build:seo -->` marker.
  - `<!-- preview-only:start/end -->` blocks are removed in production.
  - `<!-- confirm: … -->` markers block indexing.
  - Keep these conventions on any new page.
- **`site.config.json`:** `production.business.name` is `null` until a name is chosen. `areaServed` is Canton, Cherokee County and Metro Atlanta. The build only uses the name in JSON-LD, and only when `confirmed: true`.

### Key code locations

| What | Where |
| --- | --- |
| Design tokens | `:root` at the top of `styles.css` |
| Hero data: screenshots, tags, pin positions and text, case links | `PROJECTS` object in `script.js` |
| Reusable before/after seam (mouse drag, touch, tap, keyboard via hidden range input) | `makeSeam(root, { onChange, onInteract })` in `script.js` |
| Hero behaviour: intro sweep, pointer-follow seam, 3D tilt, project switch, pin and notes state | "HERO" block in `script.js` |
| Case-study comparison nudge, scrollytelling, annotated-list hover | Small blocks after the hero in `script.js` |
| Contact form: validation, intent, honest send states | Bottom of `script.js` (logic carried over unchanged; see `docs/CONTACT-FORM.md`) |
| Page transitions | `@view-transition` and `::view-transition-*` near the end of `styles.css`; shared images use inline `view-transition-name` (`if-cover`, `pg-cover`) |
| Scroll reveals | `[data-reveal]` using CSS `animation-timeline: view()` inside `@supports` |

### Hero pins

- Pins are `{ x, y, b, a }`, with `x` and `y` as percentages of the screenshot. (`align` is no longer used.)
- Pins are numbered dots only; nothing is drawn over the screenshots. On desktop, `.stage-readout` under the browser shows the note for the pin nearest the seam (ringed with `.is-active`) once the visitor interacts. Before that it shows the "Drag across the screen" hint.
- `b` is the problem text and `a` is what we changed.
- A pin switches to its "after" text once the seam percentage is greater than its `x`.
- Desktop uses `pins` (notes beside the browser). Phones use `phonePins`, rendered as a list under the phone frame (`.stage-notes`). That list is also the screen-reader description on desktop.

### Motion rules

- **Content is never hidden waiting for JavaScript or animation.**
  - Intro states only apply under `.js`, which the inline head script removes after 2.5 s if `script.js` never runs.
  - Scroll reveals only exist where the browser supports them.
- `prefers-reduced-motion: reduce` removes all travel. The hero seam is set straight to 58% with no sweep.
- With JavaScript off, the sliders sit at 50% and everything is readable.
- On touch, screens use `touch-action: pan-y`. Only a mostly-horizontal drag moves the seam, so vertical page scrolling is never captured.

## 4. Pages and content

| File | Content |
| --- | --- |
| `index.html` | Hero stage (Impressive Finishes ↔ ProGlide), selected work, services index (expanding rows), "Small on purpose" (James and Samuel, four promises), four-step process, call to action |
| `work.html` | Both projects as large editorial features |
| `impressive-finishes.html` | Meta, annotated old-site screenshot, scrollytelling of five live views, desktop comparison slider plus phone pair, launch details, the owner-reported "two leads" with careful wording, next project |
| `proglide-academy.html` | Starting point (no site), sketch → built comparison, six-step scrollytelling, next project |
| `website-design.html` | Design & redesign service page and FAQ |
| `website-maintenance.html` | Maintenance & support service page and FAQ; `#untangle` section |
| `about.html` | Studio and founders (monograms until photos exist) |
| `contact.html` | Contact form with two paths (`?intent=review` or `?intent=project`) |
| `404.html` | Not found |

**Facts policy.** All project claims come from `docs/CONFIRM-BEFORE-LAUNCH.md` and `docs/PORTFOLIO-SCREENSHOTS.md`.

- ProGlide had no previous site, so its "before" (`assets/work/pg-plan-*.svg`) is an illustrated layout sketch made for this site. It is labelled "Sketch · illustration" everywhere it appears and must never be presented as a historical artifact.
- Hero critique pins describe only what is visible in the real screenshots. One example is that "Fully Liscensed & Insured" is misspelled on the old site.

## 5. Quality checks and how to run them

```bash
python3 -m http.server 8080 --bind 127.0.0.1      # from the repo root
BASE=http://127.0.0.1:8080/ node tests/smoke.mjs   # 182 checks, all passing at 7a13187
node scripts/build.mjs                             # page checks + preview build into dist/
```

- `tests/smoke.mjs` discovers every root `*.html` file automatically and covers:
  - layout at 360/390/768/1024/1440px
  - console errors, failed requests and 4xx responses
  - internal links and `#`-targets
  - the hero seam: intro, keyboard, pointer follow, touch tap, project switch
  - the Services popover and the phone dock
  - case-study sliders, sticky screens and pins
  - reduced motion and the no-JavaScript render
  - contact form validation and the honest preview state
- **Accessibility:** axe-core 4.x (WCAG 2.0/2.1/2.2 AA plus best-practice) reported no violations on all 9 pages at 1440px and 390px. That run was a one-off. To repeat it, `npm pack axe-core` into a scratch folder and inject `axe.min.js` with Playwright.
- **Visual checks** were done with Playwright screenshots at 360, 390, 768, 1024 and 1440px. Full-page screenshots must use `reducedMotion: 'reduce'`, otherwise scroll-driven reveals render off-screen content as invisible (a capture artifact, not a bug).
- **Environment notes:**
  - Chromium and Playwright are preinstalled in cloud sessions: `require('playwright')` works and needs no install.
  - The local server must bind `127.0.0.1`.
  - Graphify output (`graphify-out/`) is gitignored. Rebuild it with `/graphify` if needed.

## 5a. Refinement pass (2026-12-03)

- **Hero:** notes moved off the screenshots into the live caption; duplicate Before/After tags removed from the desktop phone; default tilt reduced (−6°/3°) and flattened to a quarter while the pointer is on a screen; project swap 280 ms without blur; the pointer glow is a fixed-size layer moved by `transform` (`.hero-glow`) instead of repainting a full-hero gradient; phone frame on small screens reduced to `min(66vw, 280px)`; inactive project tabs use colour, not opacity (AA contrast).
- **Type:** display tracking relaxed (−.018em base, about −.008em for the condensed giant sizes) so letters no longer collide; the CTA headline has more leading.
- **Motion:** `--ease` and `--ease-io` are now strong custom curves; every hover effect is gated by `(hover: hover) and (pointer: fine)` so taps never leave sticky states; buttons press to `scale(.97)` in 160 ms and their wipe enters from the left and exits to the right; page wipe shortened (out .38 s, in .5 s); process dots fill as the line reaches them (both use the named `--steps` view timeline).
- **Identity detail:** the J/S monograms are each one half of the split-square mark. James holds the left (the plan), Samuel the right (the build).
- **Portfolio:** the phone inset on the project covers sits fully inside the frame; comparison labels and the handle are smaller on phones.
- **Accessibility:** brand link name now contains its visible text (2.5.3); `scroll-padding-bottom` keeps focused elements clear of the phone dock (2.4.11); footer and breadcrumb links have 24 px+ targets; button labels wrap instead of clipping at 200% text.
- **Performance:** variable fonts instanced to the axes actually used (Bricolage wght 600–700, opsz pinned at 72; Instrument Sans wdth 100; Geist Mono wght 500–600): 212 KB → 109 KB.

## 6. Outstanding issues and next steps

**Waiting on the owner:**

1. **Business name.** Then update:
   - the wordmark in all 9 headers and footers (`.brand`, and remove `.brand-tbd`)
   - `assets/brand/icon.svg`, if the mark changes
   - `site.config.json` (`name`, `confirmed`)
   - `og:site_name` (not currently emitted)
   - `assets/og-image.png`, if the name should appear on it
   - optionally, page titles.
2. **ProGlide approval.** Robbie Grupp needs to approve featuring ProGlide Academy (marker in `proglide-academy.html`).
3. **ProGlide link.** The live or preview URL for ProGlide is needed; the old one returned a 404.
4. **Founder photos** would replace the J/S monograms (`about.html`, homepage `.duo`).
5. **Launch details:** domain, enquiry inbox and Formspree endpoint, pricing, ownership and support wording, and a privacy page. See `docs/CONFIRM-BEFORE-LAUNCH.md` and `docs/LAUNCH-CHECKLIST.md`.
6. **Feedback on the preview.** The owner wants to evaluate the actual experience before making further creative decisions. Expect design iteration first.

**Known gaps:**

- **Browser testing:** only Chromium was tested. Real Safari (iOS and macOS) and Firefox still need testing, especially:
  - the 3D-tilted hero (`preserve-3d` with `clip-path`)
  - the popover positioning
  - `@starting-style`
  - cross-document view transitions (Chrome 126+, Safari 18.2+; other browsers just navigate)
  - scroll-driven animations (Chromium and Safari 26; Firefox shows static content)
- **Performance:** no Lighthouse or Core Web Vitals audit has been done.
  - The homepage loads about 190 KB of preloaded fonts, plus the hero's four screenshots (desktop before/after with `srcset`, plus two 780×1688 phone images).
  - Possible wins: subset Bricolage (131 KB), or lazy-load the phone screenshots on desktop.
- **1024×768:** the hero stacks below 1080px, so the interactive stage sits just below the fold.
- **Preview link:** the claude.ai artifact preview was published but not opened and checked in the artifact viewer.
- **Third project:** there is no third project. The work page and the hero `PROJECTS` object accept another entry. Don't add placeholders.
- **Old tests replaced:** the previous 728-line smoke test targeted the old markup and was replaced. Its Back/Forward history and landing-position checks were not ported, because the scroll-landing code they tested was removed with the old script.

**Rules for continuing:**

- Work on `redesign-v2`.
- Don't merge into `main` or deploy without the owner's approval.
- Keep the noindex and `confirm` safeguards.
- Never invent results, quotes or projects.
