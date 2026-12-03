# Hero studies: three refinements of Afterglow

Branch `hero-studies`, taken from `ccr-61c4e835-cgst9z`. These are hero-only prototypes with one section below each hero. Nothing else changes: the three homepage concepts in `liquid/`, the site and `main` are untouched.

Open `studies/index.html` from a local server (`python3 -m http.server 8080 --bind 127.0.0.1`).
- It links to each study and to the original Afterglow.
- `?replay=1` plays an opening again.
- Any scroll, key or tap during an opening hurries it to its end within about a quarter of a second.

## What each study tries

All three keep Afterglow's light, colours, type, projects and comparison. They differ in three ways: the geometry inside the light, how the hero emerges, and what the light becomes in the studio section.

**1 · Afterglow Refined.**
- **Geometry:** faint contours at half-golden steps, on a softened hexagon, etched only inside the spiral's sheets.
- **Hero:** opens through an iris centred on the spiral's core. The iris edge is a line of the same light, and the devices rise from a little depth inside it.
- **Project switch:** the iris closes and opens again.
- **Studio:** the light divides into a small spiral around each portrait as the row scrolls in.

**2 · Harmonic Geometry.**
- **Geometry:** a curved lattice of crossing logarithmic spirals, with rings at golden steps, in two depths. It is strongest inside the sheets and dissolves into colour elsewhere.
- **Hero:**
  - The lattice draws in front of the empty stage.
  - The devices rise behind it from depth.
  - The lines part from the core outward.
  - Around the screen, the lattice makes room and settles into three frame lines.
- **Studio:** the lattice becomes ringed portraits, threaded together in sequence.

**3 · Continuum.**
- **Opening:**
  1. The spiral wakes in the centre of the screen.
  2. It travels to the stage and shrinks as the headline arrives in the space it leaves.
  3. It assembles the interface: the screen's frame is traced from the side nearest the core, the picture is swept in clockwise from the core, and the phone is carried out of the core along an arc.
- **Project switch:** the assembly partly reverses, then rebuilds.
- **Studio:** the light becomes one ribbon, drawn by scroll, that threads the three portraits. The core rides its leading end.

## How it is built

- **`studies/shared/study.js`** is one engine for all three. Afterglow's shader is compiled with `#define EXP n`, plus a DOM reveal for each study, all driven by the same clock as the CSS text animations.
- **Shared code:** it reuses `liquid/shared/` (opening clock, WebGL runner, comparison, projects) and `liquid/a/style.css`.
- **`studies/shared/study.css`** holds only the studies' changes.
- **The pages:** `studies/{refined,harmonic,continuum}.html` are generated from `liquid/a.html` markup, so the hero is identical in all three.

## Checked

Automated checks only, in a software renderer. This is not a compliance claim and not a prediction of real-device performance.

- **axe** (WCAG 2.x A and AA, contrast excluded): no violations on all three studies and the launcher, at 1440 and 390 wide.
- **Targets:** none under 44 px.
- **Opening and keyboard:**
  - The skip link ends the opening and removes the reveal masks.
  - The keyboard project switch keeps focus on the button and updates the comparison.
- **Fallbacks:**
  - Reduced motion and paused motion give a still composition.
  - Without WebGL the page shows complete, with no masks.
- **Text contrast against the rendered light:** all text passes.
  - Measured at three moments of the opening, at rest and in the studio section, at 1440 and 390 wide.
  - The lowest value is 7.25:1. As in Afterglow, the gradient "prove it." was checked by eye only.
- **Not measured on these studies:** rendering cost, real devices and screen readers.

## The Living Canvas (an evolution of Study 2)

`studies/living.html`, with `studies/living/scene.js` and `studies/living/style.css`. Harmonic Geometry as it was is kept unchanged, and tagged `checkpoint/harmonic-geometry`.

**One material, not layers.**
- One shader field in log-polar coordinates around two sources. The spiral sheets, the facets that divide them, their creases, the colour and the lighting all come from the same coordinates. There is no overlay and no separate wireframe.
- Depth is geometric: three sheets at different scales, lit by one light (diffuse, specular, Fresnel) and composited in order. There is no blur, haze, grain or particles. Highlights appear only where the surface turns toward the light.
- Colour is Afterglow's palette, a five-stop ramp for each project that travels along the sheets.

**Alive, not looping.** The rotation and flow accumulate. The twist and the definition drift on incommensurate slow cycles, so the material gains definition and then relaxes. With a fine pointer, the light leans gently toward it. On phones the light drifts on its own.

**Opening (about 4.6 s, interruptible).**
1. Emergence from a point.
2. Formation of the spiral.
3. Structure: the facets sharpen.
4. Typography.
5. The hero emerges through the material. A second pass of the same shader (`canvas.front`) draws the front sheet over the stage and parts from the core outward. The stage's mask uses the same radius, so the devices appear exactly where the material opens. During the reveal, parts of the artwork are genuinely in front of the work.
6. Resolution: the material moves aside around the stage and quietens.

**Project switch.** The material re-forms, with a ripple and a change of palette.

**Studio.** As the section scrolls in, the two sources separate to a form beside James and a form beside Samuel. These are spaces for real portraits, which are not supplied yet.

**Interface.** Quieter than Afterglow: no glowing borders, no glass. The main action is plain porcelain.

**Shared code.** `liquid/shared/core.js` `gl()` gained an `alpha` option (off by default) for the front pass. Other pages are unaffected.

**Checked, as above** (automated, software renderer only).
- axe: no violations at 1440 and 390.
- No targets under 44 px.
- The skip link ends the opening and clears the masks. The keyboard switch works.
- Reduced motion, paused motion and no-WebGL give a complete still page.
- Text contrast against the rendered material passes everywhere measured. The lowest value is 4.86:1 (the small "Studio" wordmark in the header at 1440 wide); body text is 7.2:1 or more.
- Not measured: rendering cost, real devices, real GPUs, screen readers.
