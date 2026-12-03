# Living Canvas: design and handoff notes

Branch `living-canvas` (from `creative-exploration`; the concept itself is tagged `checkpoint-living-canvas-concept` at 7516c67). `main` is untouched and nothing is deployed. The earlier warm redesign stays on `redesign-v2`, and the three concepts stay under `concepts/` on `creative-exploration`.

**Hero lab:** three versions of the hero's light, with a replayable opening, are in `hero-lab.html` on the development branch. See [`HERO-LIGHT-VARIATIONS.md`](HERO-LIGHT-VARIATIONS.md). The homepage itself is unchanged until one is chosen.

**Three homepage concepts** (Afterglow, Meridian, Lattice), grown from the Liquid Light version, are in `liquid/` with a comparison page at `liquid/index.html`. See [`LIQUID-CONCEPTS.md`](LIQUID-CONCEPTS.md).

## 1. Brief, in short

The owners chose Living Canvas and asked for it to be developed into the whole site, combined with what worked on the original Foundry Digital site (`main`):

- **From Living Canvas:** identity, atmosphere, colour and organic motion. That means the flowing light, the porcelain, indigo and lavender palette, Geologica, the opening, the project ripple and the approachable tone.
- **From Foundry:** interaction design, personality and hero composition. That means the monumental headline, a glowing key phrase, the magnetic button, the progress bar, the stepped story and the process line.
- **The rules:**
  - The site should feel continuous, not stacked boxes.
  - No loading screens.
  - No invented facts, prices or photos.
  - WCAG 2.2 AA, with a pause-motion control and real reduced-motion and no-WebGL experiences.
  - The name stays provisional.

## 2. Creative direction, as built

**One sheet of light.**
- A single fixed WebGL canvas (`canvas.silk`) sits behind every page. The page has no section backgrounds.
- The light appears only in pools anchored to elements marked `data-light`:
  - behind the hero's laptop and phone;
  - behind each project plate;
  - inside the founders' portrait frames;
  - under the night finale and footer.
- Pools move with the content, feather softly into the porcelain, and overlap across section boundaries. The page reads as one surface where the light gathers in places, rather than a stack of rectangles.

**Stillness and motion are mixed on purpose.**
- Services, cost and the FAQs are calm porcelain, and the services pool is set to `flow 0`, so it doesn't drift.
- The hero, the work reel and the finale drift.
- The finale and footer use the same silk "at night": a deep indigo version that is clamped dark enough that white text keeps at least 7:1.

**The look of the cloth.**
- The cloth is domain-warped noise with folds of varying spacing, a broad undulation, a sharp specular sheen and a second translucent sheet that deepens where it overlaps.
- It is tuned to read as satin, not as a generic gradient wallpaper.

**What the light responds to:**
- **Arrival.** On each page the light floods in from the point where you clicked on the previous page (stored in sessionStorage), or from behind the hero's work on a first visit.
- **Project switch.** Choosing Impressive Finishes or ProGlide ripples a new palette outward from the button you pressed. IF is indigo and apricot; PG is sky blue and amber.
- **Pointer.** It tilts toward the pointer slightly on desktop.

**The hero** combines Foundry and Living Canvas:
- **Headline.** A monumental line, "Your work is good. Your website should prove it.", reveals each line through a mask.
- **The carved keyword.** "prove it." is cut out of the page: the word is porcelain with black letters, blended with `lighten` over its own dark "ink" pool, so the live silk shows only through the letterforms.
  - Without WebGL, and without JS, it is a gradient set with `background-clip: text`.
  - In forced colours it is `CanvasText`.
  - **Stacking rule:** nothing between `<body>` and `.kw` may create a stacking context, so no transform, opacity, filter, z-index or isolation on those ancestors.
- **The stage.** Real client screens sit on a laptop and a phone in perspective, bleeding off the right edge.
  - One seam controls both before/after comparisons.
  - On load, a short sweep shows the old site and then the new one.
  - Numbered pins on the laptop match a three-item readout underneath, which shows what changed and what it was before.
- **Ways to compare:**
  - drag with a mouse;
  - drag sideways on touch (`pan-y` leaves vertical scrolling alone);
  - tap to jump;
  - use the keyboard or a screen reader through a real range input.
- **Project switch.** The project buttons cut the camera, with a blur-and-slide, and ripple the light.

**The rest of the homepage:**
- **"Told in chapters."** One plate steps through each project. It opens with a circular reveal from the side you stepped toward, swipes on touch, and keeps a chapter list.
  - This replaces long scroll storytelling.
  - The same component runs on each case study, locked to that project (`data-reel-only`).
- **Services.** A still list with a silk underline on hover.
- **"Small on purpose."** A You → James → Samuel chain, with portrait frames filled with light and monograms until real photos arrive.
- **Cost.** Four plain statements; no prices.
- **Process.** A thread that draws itself as you read.
- **Night finale.** A website-address field that hands the address to the contact form (`?website=`).

**Type and colour:**
- **Geologica** is the only typeface, using the full variable axes (wght 100–900, CRSV, SHRP, slnt).
  - Large headings are light (230–320).
  - Emphasised phrases switch to the cursive axis with slant and heavier weight, in deep indigo. Every page's heading has one such phrase.
- **Palette:**
  - porcelain `#f5f6fb`;
  - ink `#13143a` / `#43466e`;
  - ultramarine `#3d4dff`;
  - deep `#272c8f`;
  - night `#121335`;
  - lavender `#b9b3ff`;
  - ice `#a8d4ff`;
  - one careful warm accent, apricot `#ffae80`, used in the light, the cost bullets and the finale's emphasised phrase.
- No cream, teal, gold or serif.

**Pages:** each has its own composition rather than a shared template.
- **Our work.** Two projects, offset left and right, each lit from behind.
- **Case studies:**
  - the cover screen sits in a light pool, with a facts strip underneath;
  - a sticky "where it started" section with numbered problems on the old screenshot;
  - the chapter reel;
  - a wide before/after with a sweep the first time you see it, plus a pair of phones;
  - the launch, and the result stated with its limits.
  - **ProGlide only:** a sketch-to-build comparison, and a diagram of the system behind the site (public site → enrolling → paid course built by Samuel), labelled as a diagram, not a screenshot.
- **Website design.** A fan of three plates (sketch, new build, redesign); who it's for; what a project includes; redesigns with a live comparison; `#systems`; costs; FAQ.
- **Maintenance & support.** The three kinds of work as one dark flow; everyday jobs; `#setups` for untangling old setups; how support works; FAQ.
- **About.** Larger portrait frames with full bios (written without pronouns), why two roles, a three-step thread and where we work.
- **Contact.** The form (same ids and behaviour as before) beside what we look at, what to mention and what happens next.
- **404.** Its own page.

**Navigation:**
- Work, a Services popover (website design, and maintenance & support), About and Contact.
- A pause-motion button and the review button.
- A silk hairline in the header shows scroll progress.
- On phones there's a single menu with the services listed inline.
- Cross-document View Transitions: the project frame on Our work morphs into the case study cover (`view-transition-name: if-plate / pg-plate`) in browsers that support it.

## 3. Architecture

- Static HTML/CSS/JS; no framework, no dependencies.
- `assets/silk.js`: `window.Silk(canvas, opts)` → `{ track, start, stop, still, enter, pointer, palette, redraw, scale, quality }`.
  - Up to 6 pools at once (when more are near the screen, the nearest win); each pool's rect, feather, strength, ink, night, radius, wobble, calm and flow are passed as uniforms.
  - Pixels outside every pool return the page colour immediately (cheap).
  - **Frame pacing:** 60 fps while busy (scroll, entrance, ripple), about 30 fps while drifting, and no frames at all when nothing visible is lit or motion is paused. It stops when the tab is hidden.
  - **Adaptive quality:** canvas scale 0.5 on desktop and 0.36 on small screens, ×0.8 on machines with 4 or fewer cores. A frame-time monitor steps the scale down, then drops the second sheet (quality 0).
  - Context loss and restore are handled: `onLost` adds `.no-silk` (the CSS gradient pools), and `onRestored` removes it.
- **Pool attributes:**
  - `data-light-soft` (feather, as a fraction of viewport height);
  - `-strength`;
  - `-ink` (darken under carved text or monograms);
  - `-night`;
  - `-radius`;
  - `-wobble`;
  - `-calm` (washed back);
  - `-flow` (drift speed; 0 is still).
- **`script.js`:**
  - the light boots after the first paint, so the shader compile never delays content;
  - motion toggle (saved in localStorage; with no saved choice it follows the system setting);
  - header progress;
  - services popover;
  - phone menu;
  - heading reveals;
  - magnetic button;
  - process thread;
  - `compare()` (the shared before/after);
  - hero (project data, pins, readout, sweep, camera);
  - chapter data and reel;
  - case-study sweeps;
  - contact form (unchanged behaviour: preview mode never claims anything was sent).
- **Shared markup:** the header, footer and night finale are repeated in every page. The pages were generated from bodies with a small wrapper script that lives outside the repo. After any change, edit all nine pages, as `CLAUDE.md` says.

## 4. Quality checks

Run these from the repo root with `python3 -m http.server 8080 --bind 127.0.0.1` serving:

- `node scripts/build.mjs`: the page checks and the preview build.
- `BASE=http://127.0.0.1:8080/ node tests/smoke.mjs`: 276 checks. They cover:
  - overflow, errors and header overlap at 360, 390, 768, 1024 and 1440 on all pages;
  - the hero's tilted devices never covering the intro, the buttons or the project switch;
  - noindex, one h1 and alt text;
  - links and #targets;
  - WebGL on, context loss falling back to CSS, and no-WebGL;
  - the hero's sweep, keyboard, pins, drag and project switch;
  - phone tap and `pan-y`;
  - the chapter reel;
  - the services popover and phone menu;
  - case-study sliders;
  - pause motion, which persists across pages, plus reduced motion and no-JS;
  - the contact form, including the review hand-off.

Done for this build, with the tools kept in the session scratchpad:

- **Contrast against the rendered light:**
  - **Method:** each page is rendered with text made transparent, then every text box's background pixels are compared with the text colour, using the 10th percentile, at 1440, 1024, 880, 768 and 390, with WebGL on and with it off.
  - **Result:** everything passes 4.5:1 (or 3:1 for large text). The only exception is the drag hint, which is invisible while paused, so the check reads a transparent element; when shown, it is a white pill.
- **axe-core 4** (WCAG 2.0, 2.1 and 2.2 AA plus best practice) on all nine pages at 1440 and 390: 0 violations. axe's own contrast rule is off because it can't read WebGL pixels; the pixel test above covers contrast.
- **Throttled performance** (Chromium emulation, cache disabled):

  | Profile | Homepage LCP | CLS | Weight |
  | --- | --- | --- | --- |
  | Desktop | ~0.1 s | 0 | 327 KB |
  | Mid-range phone (4× CPU, slow 4G) | ~1.7 s | 0 | 451 KB |
  | Low-end phone (6× CPU, 3G) | ~3.5 s | 0 | 451 KB |

  - Long-task excess is about 110–260 ms, mostly the shader compile, which now runs after the first paint.
  - **This is emulation in a software-rendered (SwiftShader) browser. It does not prove real-device performance.**

## 5. Not verified

- **Captures:** full-length screenshots are stitched from screen-sized frames, because the canvas is fixed to the viewport (a single full-page screenshot only lights the first screen). Where frames join, the light's edge can show a line that isn't on the live site.
- Real phones, tablets and GPUs, and Safari and Firefox. Everything above is Chromium only.
  - `@view-transition` and `:has()` degrade gracefully where they're unsupported.
  - Safari's `mix-blend-mode` on the keyword needs a real-device check.
- Screen readers: no VoiceOver, NVDA or TalkBack session was possible here. What was checked: semantics, labels, live regions (the readout and chapter captions use `aria-live="polite"` and change only on a deliberate action, never while dragging) and axe.

## 6. Open items before launch

- **ProGlide Academy:** permission from Robbie Grupp is still pending. A confirm marker sits next to every place ProGlide appears; remove ProGlide from the hero, work, design and case pages if permission isn't given. The paid-course details beyond "Samuel built the paid-course experience" are unverified.
- **Business name:** not chosen yet ("Studio", name to come). The new mark in `assets/brand/icon.svg` is provisional too.
- **Founder photos:** the light-filled portrait frames are placeholders.
- **Other confirm items:** pricing approach, ownership and access terms, support and hosting terms, the inbox for the form, and a privacy notice. See `docs/CONFIRM-BEFORE-LAUNCH.md`.
- **Social preview image:** the old og-image is no longer referenced. Make a new one once the name exists.
