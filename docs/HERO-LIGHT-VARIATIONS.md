# Hero lab: three versions of the signature light

Branch `ccr-61c4e835-cgst9z`, from `living-canvas`. The site as it was is tagged `checkpoint/living-canvas-site` (41ba21b). Nothing here changes the live homepage, `styles.css` or `assets/silk.js`; `main` is untouched and nothing is deployed.

**Open:** `hero-lab.html` (served from the repo root). A bar at the bottom switches between the three versions and replays the opening.

- `?light=a|b|c` picks a version.
- `?replay=1` plays the full opening again.
- `?clean=1` hides the bar, for recordings.

The homepage is unchanged until one version is chosen.

## What is shared

All three sit in the same hero, with the same type, screens, timing and interaction. Only the light differs.

**One path for the light.** The light runs along a path through the composition:
1. It comes in low from the left, under the buttons.
2. It passes through the gap between the intro and the phone.
3. It runs behind the laptop.
4. It leaves at the top right.

So it frames the client's screens instead of hiding behind them. The path's curvature drifts slowly.

**Text keeps its room.**
- The headline lines, the intro, the buttons, the project switch and the header each ask the light to thin to a pale veil beneath them (`data-light-keep`), with a wide soft edge.
- So text contrast holds at every moment of the opening, whatever the light is doing.
- The carved "prove it." is drawn as a deep, moving version of the same colours, and appears as the headline settles.

**The opening is one continuous sequence**, on one clock for the light and the page (`assets/lab/opening.js`, `assets/lab/lab.css`):

| Time | What happens |
| --- | --- |
| 0–300 ms | Porcelain. Colour starts to arrive. No loader, no logo animation. |
| 300–1250 ms | The light unfolds with momentum, then slows. Its speed decays on the same curve that brings it to rest, so it eases into the ambient drift; there's no loop and no handover. |
| 800–1800 ms | Headline lines rise through masks. "prove it." rises through its own mask at 1000 ms, already carrying its light. The intro and buttons follow (1050–1500 ms). |
| 1300–2300 ms | The laptop arrives from deeper in the scene and its screen wakes. The phone follows 150 ms later from further back, passing in front of it. The floor shadow settles. |
| 2000–3300 ms | The new site wipes across the old one and rests at about 78% new site, so the redesign is what you see. |

- **When the full opening plays:** the first visit in a session, or with `?replay`. Otherwise the light makes a short arrival and the page is already in place.
- **Interrupting it:** any scroll, key, tap or click during the opening brings everything to rest within about 260 ms. Scrolling is never blocked.
- **Paused or reduced motion:** a composed still frame, chosen per version. No movement.
- **No WebGL:** the existing CSS fallback. The carved word becomes gradient text.

**The project switch is one transformation.**
- The button changes state immediately.
- The set turns away by about 12° and turns back on the other project. There is no dimming and no cut.
- As it turns back, the new site wipes across the old one (or the sketch) in 650 ms.
- Meanwhile the new colours travel through the light from the button you pressed.

**Pointer:** on desktop the light's highlight and the depth of its layers follow the pointer slightly. On phones the light moves on its own.

## The three versions

### A: Sculptural silk
Three ribbons of translucent fabric:
- a broad deep one;
- a wide pale silver-lavender one;
- a narrow one carrying the warm accent.

Each ribbon twists along its length, showing its reverse side where it turns, with a soft sheen and a shadow on what lies behind it. During the opening the ribbons are drawn in from the left and untwist as they open.

- **Strengths:** the most sculptural and most "signature", and the strongest opening moment. It reads as material, not as a gradient, and the warm accent is easiest to control.
- **Risks:** it is the most literal, and it has the most visual weight next to the screens. Its edges are crisp, which shows the lower canvas resolution on large monitors. The review noted that its full-width diagonal sweep at 0.4–0.8 s comes near the familiar wave wallpaper; a gentler angle would move it further away.
- **Cost:** about the same as C (see below).

### B: Liquid light
A current of colour seen through a moving liquid surface:
- the surface's slope bends the colour field, with a slight colour split at the steepest parts;
- thin caustic threads follow its contours;
- a meniscus of light runs along its banks;
- it is lavender at the banks and indigo where it is deepest;
- it is translucent: the page shows through where the water is thin.

During the opening it flows in from the left, turbulent at first, then calms.

- **Strengths:** the most fluid and alive, and the closest to "light refracting through fluid forms".
- **Risks:** it is the busiest of the three, and the most likely to compete with the screenshots. The review's first pass found it read as a blurred blob; it was made translucent and given caustics, but it is still the version most at risk of looking like a smeared gradient.
- **Cost:** the most expensive, about 1.5–1.9× A or C per frame, from layered noise for the surface.

### C: Luminous atmosphere
Three curved sheets of light at different depths, with soft gathered light at their edges and air between them:
- the far sheets are softer and paler, the near one crisp;
- there is one warm note where the sheets cross.

The sheets rise into place and a haze lifts.

- **Strengths:** the calmest and most restrained, it leaves the work most clearly in charge. It is the cheapest to draw, and the easiest to carry to other pages later.
- **Risks:** the least distinctive of the three. Its opening moment is quieter, and on a dim screen the sheets can read as a plain lavender wash.
- **Cost:** the cheapest.

## Performance

**Frame pacing:**
- full rate during the opening and recolouring;
- about 30 fps while drifting;
- no frames when paused, scrolled away or hidden.

**Adaptive resolution:**
- canvas scale 0.5 on desktop and 0.4 on small screens, ×0.8 on machines with 4 or fewer cores;
- a frame-time monitor steps it down further.

The shader compiles after the first paint, as on the site.

**Relative cost per frame**, measured in a software-rendered (SwiftShader) browser:

| Viewport | A | B | C |
| --- | --- | --- | --- |
| 1440×900 | 21.6 ms | 33.1 ms | 21.3 ms |
| 390×844 | 3.2 ms | 6.0 ms | 3.8 ms |

These are only useful for comparing the versions with each other. **Software rendering says nothing about real GPU or phone performance, and no real device was tested.**

## Checked

- **Contrast** of the headline, intro, buttons and project switch against the rendered light, at 0.7, 1.0, 1.4, 1.8, 2.6 and 6 s into the opening, all three versions, at 1440 and 390: every line of text passes (4.5:1, or 3:1 for large text) once it has arrived.
- **The carved word** is at least 4.96:1 against the porcelain from 1.4 s onwards, and above 6:1 at rest.
- **`node scripts/build.mjs` and the smoke tests** (298 checks, including `hero-lab.html` at every width) pass. The homepage's own sweep behaves as before.
- **Reduced motion, keyboard and no-WebGL:**
  - reduced motion shows the still composition, with nothing offset;
  - the seam and the project buttons work from the keyboard;
  - without WebGL, the page falls back to CSS;
  - scrolling during the opening is not blocked, and the opening settles within about 350 ms.

## Motion review (Impeccable)

One review of the recorded openings found six problems, and all six were fixed:
1. The project switch dipped to dark.
2. "prove it." faded in instead of rising.
3. The devices faded in see-through.
4. Text "keep" zones showed holes before their text arrived. They now follow the text's mask and opacity.
5. B read as a blob.
6. Colour arrived late. It now starts at 0 ms.

Kept from the review's "keep" list:
- the one shared clock;
- the masked lines;
- the old→new wipe;
- the quick finish on input;
- the still frames.

## Not verified

- Real phones, tablets and GPUs, and Safari and Firefox. Everything above is Chromium with software rendering.
- Screen readers. No VoiceOver, NVDA or TalkBack session was possible here.
- Recordings are frame-exact: the page clock is stepped 1/30 s per frame. They show the intended motion, not the frame rate of any real device.

## Before using one site-wide

- Pick one version. Then port its shader into `assets/silk.js`'s pool system, or replace the homepage hero's light only, and retest the other pages.
- ProGlide Academy still needs Robbie Grupp's permission (confirm markers kept). The business name is still provisional.
