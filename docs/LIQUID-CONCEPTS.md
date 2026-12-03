# Three homepage concepts grown from Liquid Light

Branch `ccr-61c4e835-cgst9z`. Nothing here touches `main`, the live site or the existing pages. Only the homepage is explored; the secondary pages are unchanged.

## Opening the previews

Serve the repo root (`python3 -m http.server 8080 --bind 127.0.0.1`), then open `liquid/index.html`. That comparison page links to each concept and replays its opening.

| Page | What it is |
| --- | --- |
| `liquid/a.html` | Concept A, **Afterglow** (digital nostalgia) |
| `liquid/b.html` | Concept B, **Meridian** (fluid geometry) |
| `liquid/c.html` | Concept C, **Lattice** (living dimensions) |
| `hero-lab.html?light=b` | The original Liquid Light (variation B), unchanged |
| `index.html` | The current Living Canvas homepage, unchanged |

**URL options:**
- `?replay=1` plays the full opening again.
- `?clean=1` hides nothing on these pages; it is kept for recordings.

**Opening behaviour:**
- The first visit to each concept in a browser session gets the full opening. Later visits get a short arrival of the light only.
- Any scroll, key, tap or click during the opening finishes it within about a quarter of a second.
- Content is in the page from the first render.

## Checkpoints

These are local git tags, not pushed.

| Tag | Commit | What it marks |
| --- | --- | --- |
| `checkpoint/foundry-main` | 6c90bf4 | equals `origin/main` |
| `checkpoint/living-canvas-site` | 41ba21b | the Living Canvas site |
| `checkpoint/signature-lights` | b1b587a | the three hero lights |
| `checkpoint/liquid-light-b` | b1b587a | original Variation B |

## What the three share, and what they don't

**Shared:**
- The same business content and the same facts. Project facts come from `docs/CONFIRM-BEFORE-LAUNCH.md`. Every `<!-- confirm: … -->` marker is kept: business name, ProGlide permission, founder photos, pricing approach, ownership terms.
- The same plumbing, in `liquid/shared/`:
  - the opening clock (`open.js`);
  - the WebGL runner, with adaptive resolution, frame pacing, offscreen and hidden-tab suspension, context-loss fallback, and a pause that persists;
  - the before/after control (a real range input underneath);
  - the chapter data;
  - "keep zones", where text asks the light for room.
- The same section order: hero, work, services, studio, cost and ownership, process, free review.

**Not shared:** the identity, typeface, colour, geometry, motion, hero device, portfolio storytelling and transitions.

### A · Afterglow

**World:** night indigo `#0a0920`, with violet, ice cyan and rose. An iridescent logarithmic spiral of five translucent sheets around a glowing core.
- The colour is thin-film interference, so it shifts as each sheet curls.
- Nearer sheets move more with the pointer.

**Type:** Mona Sans. Display is wide (122%) and light; text is at normal width.

**Opening:**
1. A point of light wakes in the dark.
2. The sheets unwind from it with momentum and slow into the resting drift on the same curve, so there is no hand-over to a loop.
3. The headline rises through masks, and "prove it." carries an iridescent sheen.
4. The laptop and phone assemble in 3D perspective, with a glow on the floor beneath them.
5. The comparison seam sweeps.

**Hero:**
- A console-like project selector: the selected tile glows.
- Switching sends the device set gliding away in depth. The next set arrives while the spiral turns faster and recolours (violet and rose for Impressive Finishes, ice and lavender for ProGlide).
- The set leans toward the pointer.

**Work:** a full-width floating screen with a horizontal chapter timeline under it.

**Rest of the page:**
- The light travels to an anchor in each section, changing twist, brightness and arm count. It steps aside for the calm sections (services, cost) and blooms behind the review form.
- In the studio section, You, James and Samuel sit on one line of light.
- In the process section, a beam draws through the four steps as you arrive.

### B · Meridian

**World:** porcelain `#eeedf7` and ink `#17153a`. The colour lives in five glass forms: a circle, a lens, a rounded square, a soft triangle and a capsule.
- Each form can melt into liquid and set again.
- Melted, the forms flow together (smooth union). Set, they part with crisp rims, an inner edge and a contour line.
- Inside, each refracts a slow liquid light with a little colour dispersion, and casts a tinted shadow.

**Type:** Funnel Display, heavy and asymmetric, with the third headline line set light; Funnel Sans for text.

**Opening:**
1. One drop of colour spreads and divides into five.
2. Each sets into its shape in turn.
3. The headline sets line by line.
4. The glass slab arrives out of blur, the phone "pebble" tips in, and the lens sweeps across.

**Hero:**
- A glass lens over the screen shows the old site inside a circle; the phone mirrors it.
- Switching projects melts every form for a moment, and they set again in the new colours.

**Work:** a folio with a large numeral index for the chapters (1 2 3 4 5). Only the current chapter shows its title.

**The forms belong to the content.** Their positions are kept in page coordinates, so they scroll with the page exactly and ease only when changing places:
- They frame the screen in the hero.
- They gather at the chapter screen's corners in work.
- They become a merging pool of liquid glass beside the calm services and cost sections.
- They become James's and Samuel's portraits.
- They sit on the four process steps.
- They ring the review form.

### C · Lattice

**World:** cool paper `#eef0f2` and ink lines over flowing colour (cobalt, violet, coral; ProGlide brings teal and a rare lime).
- Rings sit at half-golden-ratio steps around one centre. Each is a polygon whose side count grows with the ring (6, 12, 24, 48), so cells keep their proportions at every scale.
- Neighbouring rings turn in opposite directions, with spokes and spiralling diagonals between them.
- A slow noise field decides where the structure is defined. Elsewhere it dissolves into the contour lines of the colour beneath.
- A few cells fill with colour for a while and empty again.
- Near the pointer the lattice divides one level finer.

**Type:** Geologica. Its sharpness axis is part of the idea: the headline arrives soft (SHRP 0) and sets sharp (SHRP 100) as the lattice defines itself.

**Opening:**
1. A single point appears.
2. The lattice draws outward ring by ring.
3. Colour enters its cells.
4. The screen draws in from its centre, and the two side columns arrive in mirror.

**Hero:** symmetrical, centred on the screen the lattice grows from.
- A hand turns around the screen's centre. The old site is the sector it has swept, clockwise from twelve o'clock.
- The project nodes sit on the left and the readout on the right.

**Work:** a hairline rail of chapter nodes beside the screen. The screen redraws from its centre.

**Rest of the page:**
- The services glyphs are each a polygon and its echo, with 3, 4, 5 and 6 sides.
- Studio is a horizontal You, James, Samuel chain.
- The process markers gain a side per step.
- Services and cost are deliberately calm: the structure drops to a quarter.

## Measured, and how

### Accessibility

These are automated checks and keyboard scripts, plus a look at every rendered state. They are not a claim of full WCAG 2.2 AA compliance.

- **axe-core** (WCAG 2.0/2.1/2.2 A and AA rules) at 1440 and 390 on all four pages: no violations.
- **Text contrast against the rendered light.** For every text run, the background is captured with the text hidden, and contrast is measured at the 5th-percentile pixel.
  - Covered: the hero at 1.9 s, 2.4 s and 3.2 s into the opening, and every section at rest, at 1440 and 390.
  - Result: all pass. The lowest values are 6.6:1 (A), 5.1:1 (B) and 5.2:1 (C).
  - Not measured: the gradient-filled "prove it." in A (light iridescent colours on night indigo), which was checked only by eye.
- **Keyboard:**
  - The skip link comes first and also ends the opening.
  - Tab order follows the reading order.
  - The before/after range moves with the arrow keys and announces its state.
  - Project switches keep focus on the pressed button. Chapters move with the arrow keys and keep focus.
  - Pause motion toggles `aria-pressed` and its label.
- **Targets:** no interactive target under 44 px tall.
- **Reduced motion or paused:** a complete still composition (the shader draws one resting frame), with no opening and no drift.
- **No WebGL:** each concept falls back to a CSS composition, and the opening is skipped so content shows at once.
- **Reflow:** no horizontal scroll at 390 px.

### Rendering cost

Measured in SwiftShader, a software renderer in this container: milliseconds per frame. This is useful only as a comparison between the shaders. It is not a prediction of real-device performance.

Two runs, with the machine otherwise idle. Between runs, A and B varied by up to about 25%, so read small differences as noise.

| at 1440×900 | canvas | ms/frame (run 1 / run 2) | ms per megapixel |
| --- | --- | --- | --- |
| Original Liquid Light (B) | 576×360 | 29.7 / 30.9 | about 146 |
| A Afterglow | 563×352 | 26.6 / 33.2 | about 150 |
| B Meridian | 552×345 | 31.7 / 23.1 | about 145 |
| C Lattice | 1102×689 | 61.7 / 61.0 | about 81 |

At 390×844: original 6.5 / 5.9, A 7.9 / 6.7, B 10.4 / 9.3, C 14.3 / 15.3 ms.

**C costs about twice the original per frame.** Its shader is the cheapest per pixel, but its fine lines need about 2.3× the pixels to look crisp (it was raised after review to stop stair-stepping). The runner steps its resolution down when frames run long, so a slow device trades sharpness for frame rate rather than stuttering. That claim has not been checked on a real device. If C is chosen, it is the first thing to profile on real phones.

**Shared runner behaviour:**
- Full rate only while something is happening.
- About 30 fps while drifting.
- Nothing when paused, hidden or offscreen.
- Resolution steps down if frames run long.

## Honest trade-offs

**A, Afterglow**
- Strongest atmosphere and the most emotionally "console-era". The light is easy to read as one character travelling through the page.
- Risk: dark pages feel heavier for some small-business owners, and the iridescent headline is the one piece of text whose contrast was judged by eye.

**B, Meridian**
- The most "sculpture". The forms do the most storytelling (portraits, process markers, the pool), and the light porcelain page is the most welcoming.
- Risks:
  - The forms are separate objects, so the page can look playful rather than serious if the shapes multiply.
  - The lens comparison announces "Lens at 32% across", which is less clear than the seam wording in A.

**C, Lattice**
- The most intellectually distinctive. Recursion and connection carry through the type, the glyphs and the diagrams.
- Risks:
  - The lattice is the busiest background of the three.
  - It needs the most pixels to look crisp.
  - The concept sits closest to imagery the brief warns about. The review pass removed a triangle diagram that could have read as a spiritual symbol, and removed the dot that stayed at the lattice's centre at rest.

**All three**
- They share the hero comparison device and the plain cost, process and review structures. Content parity was the priority, so those sections differ in treatment more than in structure.
- **Not done:** real-device testing, real screen-reader testing (VoiceOver, TalkBack, NVDA), and testing on a real GPU. All rendering here was software.

## Files

- `liquid/index.html`: the comparison page.
- `liquid/shots/`: its thumbnails.
- `liquid/{a,b,c}.html`, `liquid/{a,b,c}/style.css`, `liquid/{a,b,c}/scene.js`: the three concepts.
- `liquid/shared/`: `open.js`, `core.js`, `base.css`, and fonts (Mona Sans, Funnel Display and Sans, Geologica with all axes).
