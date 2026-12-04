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

## The Living Canvas II (surface and lattice)

`studies/living-ii.html`, with `studies/living-ii/`. The first Living Canvas is kept unchanged for comparison, and tagged `checkpoint/living-canvas-1`.

**The lattice is the material's own coordinates.** It is not an overlay. Lines run:
- along each sheet, at fixed fractions of its width, so they stretch when it stretches;
- across it, along the counter-phase, so they twist when it twists;
- round it, at golden steps of U.

Each sheet's contour is drawn the same way. Lines are a constant width in pixels, so they stay crisp on large displays.

**Surface and structure.** A slow field in the same coordinates decides where the material is smooth skin and where it opens into lattice. The skin thins where its structure shows, so the two always meet in soft, travelling boundaries.

**Colour.** The colour is brighter: electric blue, cyan, violet, magenta and lavender, with ProGlide leaning to cyan and porcelain. Colour turns across each fold: cyan on the lit face, violet in the fold. Lines take a neighbouring colour on the ramp.

**Life.**
- The three depths of the material turn at different speeds.
- Definition, twist and scale drift on incommensurate periods.
- At rest the two sources drift a little apart, giving an asymmetric, two-eyed spiral, then meet again. When they meet, the lattice gains a finer level.

**Opening (about 5 s, interruptible).**
1. The light emerges from the core and becomes a spiral, with brighter colour.
2. The lattice grows outward from the core.
3. The type arrives at 2.35 s, about 0.4 s later than in the first version, so the artwork shows itself first.
4. The front sheet over the stage opens as lattice in front of the devices.
5. The material settles into regions of skin and structure.

**Resolution.** The engine renders at 0.85 of the screen (0.7 on phones) rather than 0.5, because the lines need pixels. The shared runner still lowers it on machines that cannot keep up.

**Checked** (automated, software renderer only):
- axe: no violations at 1440 and 390.
- No targets under 44 px.
- The skip link, the keyboard switch and the no-WebGL fallback work.
- Text contrast passes everywhere measured. The lowest value is 7.04:1.

**Not measured:** rendering cost (heavier than the first version, by design), real devices, real GPUs and screen readers. Refraction from the brief is not attempted. Depth comes from translucency, occlusion, layering and lighting.

## The Living Canvas III (the geometry refined, the seam as transformation)

`studies/living-iii.html`, with `studies/living-iii/`. Living Canvas II is kept unchanged for comparison.

**Cleaner geometry.**
- The lattice is drawn as if on a rounded sheet. Lines along it sit at equal angles round its curve, so they gather toward the edges, like lines on a tube.
- Lines have a hierarchy: major lines on every sheet, minor ones only on the nearest. The golden rings appear only at the core.
- Lines are clearest where the sheet faces the viewer.

**Composed placement.** An intricate rosette at the core, a frame of structure round the stage, and open skin beyond. Living Canvas II's travelling regions are still there underneath.

**The comparison seam is a line of transformation.**
- Near the seam, inside and around the stage, the lattice tightens by one more level.
- On the new side the material is structured and brighter; on the old side it is calmer and cooler.
- While the slider moves (dragged, or swept during the opening or a project switch), the seam itself becomes a braid of the material. Strands either side cross wherever the field's two spiral families pass an integer phase, so the braid moves as the material turns.
- The braid is drawn by the front pass, which is switched on only while the slider moves, so a still comparison stays clean.

**Checked** (automated, software renderer only):
- axe: no violations at 1440 and 390.
- No targets under 44 px.
- The skip link, the keyboard switch and the no-WebGL fallback work.
- Text contrast passes everywhere measured. The lowest value is 8.01:1.
- The braid was checked in frame-exact captures of a drag: it is centred on the seam when the slider stops.

**Not measured:** rendering cost, real devices, real GPUs and screen readers.

## Harmonic Geometry, refined (return to Study 2)

`studies/harmonic-ii.html`, with its own copy of the engine in `studies/harmonic-ii/study.js`. The original `harmonic.html` still runs from `studies/shared/study.js`, unchanged. The Living Canvas pages stay for reference, and Living Canvas III is tagged `checkpoint/living-canvas-3`.

**What is kept from the original:** Afterglow's sheets, the 12 × 2 crossing-spiral lattice with golden rings, the SVG lattice drawn in front of the empty stage that parts from the core, the frames round the device, the timings, the project switch and the studio's three portraits.

**What changed:**
- **Clarity.** The field renders at 0.9 of the screen instead of 0.46 (0.72 on phones; the runner still lowers it on slow machines). The star field and grain are gone, and the sheet rims are tighter.
- **One material.** The lattice shares the sheets' warped coordinates (the same slow stretch and flow noise), and its lines take the colour of the sheet they cross.
- **Colour.** Violet, pink and cyan travel along each sheet with different starting points, so neighbouring sheets separate. There is a little more saturation in the tone curve.
- **Freedom.** After the opening, the twist breathes and an area-preserving stretch turns slowly through the spiral, so the composition moves between a round spiral and long, asymmetric sweeps. The reveal SVG follows the same stretch.
- **The slider.** While it moves, the lattice and the frames wake along the seam, above and below the device.
- **Studio.** Meridian's distinct forms, made of the lattice: rings for you, a round lattice for James and a rounded-square lattice for Samuel. Each assembles as it scrolls in.

**Checked:** axe found no violations at 1440 and 390. The skip link, the keyboard switch and the no-WebGL fallback work. Text contrast passes; the lowest value is 6.6:1. These checks are automated, in a software renderer only. Not checked: rendering cost, real devices and screen readers.
