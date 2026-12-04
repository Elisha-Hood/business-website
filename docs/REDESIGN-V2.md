# Redesign v2: handoff notes

Status as of 2026-12-03. Branch `redesign-v2`, created from `main` at `6c90bf4`. **Not merged, not deployed.** `main` still serves the previous design on GitHub Pages with noindex. Don't merge into `main` or deploy without the owner's explicit approval.

Private preview (owner-only claude.ai artifact, published from the `node scripts/build.mjs` preview output):
https://claude.ai/artifact/7RiytbjqHgpdug4o8K61HD (slug `340a8dd6-fa72-401f-9b3e-e15fc2bb8ef4`, current version `1796272111-00cd`, built from commit `4c42573`). To refresh it after changes, rebuild into a scratch folder, call `list_files` on the artifact, then `publish_files` with `slug` and the current `base_version`. Ask `get_artifact` for the live version first.

## 1. Brief (from the owner)

- A complete creative rebuild that feels like a new website, not a variation. Keep the valuable content, portfolio assets and functionality.
- Positioning: well-built, fairly priced websites for small businesses, without big-agency pricing or padding. The service area is Canton, Cherokee County and Metro Atlanta, plus remote clients anywhere.
- The team is two people. **James** handles sales, client relationships, creative direction and strategy. **Samuel** handles development and complex technical systems. Their small size should read as an advantage: direct access and personal attention.
- Voice: human, confident, approachable. No marketing jargon. **Never invent results, testimonials, statistics or projects.**
- Avoid AI-template tropes: bento grids, rounded-card overload, generic gradients, floating badges, predictable section stacks. Don't imitate Apple, Linear or Stripe.
- **Name:** "Foundry Digital" is retired and the new name has not been chosen. Don't commit to a name without discussing it with the owner. The owner rejected the four suggestions offered (Plumb & Line, Etowah Web Works, Square & Level, Redline Studio).
- **Feedback on the first direction:** the owner liked the interactive hero that demonstrates real work, the immersive portfolio, and "show, don't tell". They rejected an earlier "marked-up print proof / newspaper" visual metaphor as too literal. They want the site **contemporary, sophisticated, visually impressive and technically advanced**, with annotations used only where they help. They also want a strong, cohesive identity across every page.

## 2. Creative direction (as built)

Second direction, "harbour and paper" (2026-12-03). The first direction (dark, orange, technical) is preserved at tag `checkpoint/redesign-v2-dark` (local) and commit `f30c543` on `origin/redesign-v2`.

- **Idea: transformation you can control, shown by people you'd like to work with.** The site still lets visitors move between a real "before" and the real "after", but the setting is warm and human rather than technical.
- **Surfaces** (each section sets context tokens, so components re-theme themselves):
  - Paper `--paper #f7f3ec` (default), linen `.linen #efe7da`, mist `.mist #e2ebed` for reading.
  - Deep harbour blue `.dark #1e3542` for showing work (home "Selected work", case-study comparisons) and every closing call to action.
  - Tokens: `--bg --fg --text --muted --line --line-2 --accent --accent-fg --surface`. Never hard-code a colour inside a component; use the tokens.
- **Colour roles:** slate ink `--ink #1b2b35` for text; muted teal `--tide #2b676b` for actions and links on light; honey-sun `--sun #f2c27e` for warmth and change (the seam, "after" pins, the sun, accents on dark). Contrast checked: muted text 4.85–5.4:1 on light surfaces, teal 5.3–5.8:1, sun on harbour 6.7–7.8:1.
- **Type:** self-hosted variable fonts in `assets/fonts/`, all SIL Open Font License.
  - Bricolage Grotesque for headings, now at its natural width (no condensing).
  - Instrument Sans for body text and labels (Geist Mono was removed: no technical annotations).
  - Brygada 1918 italic (instanced at weight 500; 15 KB) for the human voice. It replaced Fraunces, which a design-quality check flagged as an overused face: kickers, `<em>` inside headings, numbers, small captions.
- **Signature motifs:**
  - the honey seam (hero, case-study comparisons)
  - the landscape: mist sky, a breathing sun, a horizon line (hero, story frames, closing sections, the mark)
  - italic serif accents with a hand-drawn underline on the hero promise
  - each inner page head has its own picture: overlapping circles (About), fanned work (Website design), accounts untangling into "all in your name" (Maintenance), the two people who reply (Contact)
- **Wordmark:** provisional. "Studio" with a dashed "Name to come" tag. `assets/brand/icon.svg` is a provisional sun-over-horizon mark. `assets/og-image.png` still shows the first direction and needs redrawing once a name is chosen.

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
| Reveals | `[data-reveal]`: an IntersectionObserver adds `.in` once and a CSS transition always completes (text is never left half-faded at the fold). `[data-inview]` does the same for the page-head pictures. Scroll-linked `view()` timelines are used only for decoration: work images opening up, the phone lift, the process line |
| Story chapters | `.story` block in `script.js`: active chapter, counter (`.story-count`) and eager loading of the stacked screens as the story approaches |

### Hero pins

- Pins are `{ x, y, b, a }`, with `x` and `y` as percentages of the screenshot. (`align` is no longer used.)
- Pins are numbered dots only; nothing is drawn over the screenshots. On desktop, `.stage-readout` under the browser shows the note for the pin nearest the seam (ringed with `.is-active`) once the visitor interacts. Before that, a "Drag to compare" note rides the seam (`.seam-hint`, shown with `.stage.hint`).
- `b` is the problem text and `a` is what we changed.
- A pin switches to its "after" text once the seam percentage is greater than its `x`.
- Desktop uses `pins` (notes beside the browser). Phones use `phonePins`, rendered as a list under the phone frame (`.stage-notes`). That list is also the screen-reader description on desktop.

### Motion rules

- **Content is never hidden waiting for JavaScript or animation.**
  - Intro states only apply under `.js`, which the inline head script removes after 2.5 s if `script.js` never runs.
  - Reveals hide content only under `.js` and only without reduced motion; without IntersectionObserver everything is shown.
- Ambient motion (the sun breathing, devices floating) pauses while its section is offscreen (`.is-paused`).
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

## Chosen direction: Harmonic Geometry, bloom II (homepage/)

The owners chose Bloom II (`studies/harmonic-vii`) as the direction for the new site. `homepage/` is the first
real homepage in it: the polished hero (`homepage/hero.js`, from the Bloom II engine), selected work, the
studio, services, process and the free-review close, all with approved copy. The root `index.html` is
unchanged until the owners approve the swap. Reference points: branch `checkpoint/bloom-ii` (the approved
Bloom II), branch `archive/foundry-digital` (the old Foundry Digital site, as on `main`).
