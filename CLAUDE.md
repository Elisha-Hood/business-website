# Working on this repo

On the `living-canvas` branch, read [`docs/LIVING-CANVAS.md`](docs/LIVING-CANVAS.md) first. Otherwise, read [`docs/REDESIGN-V2.md`](docs/REDESIGN-V2.md) first. It covers the creative direction, the architecture, the testing setup and the open issues of the current redesign.

Rules:
- Work on `redesign-v2`. **Never merge into `main` or deploy without the owner's explicit approval.**
- The business name is provisional ("Studio" / "Name to come"). Don't choose or introduce a name without discussing it with the owner.
- Never invent results, testimonials, statistics or projects. Project facts come from `docs/CONFIRM-BEFORE-LAUNCH.md` and `docs/PORTFOLIO-SCREENSHOTS.md`.
- Keep the noindex meta tag, the `<!-- build:seo -->` marker and the `<!-- confirm: … -->` markers until launch.
- Static HTML/CSS/JS with no framework. Shared header, footer and dock markup is repeated in all 9 pages, so edit every page.
- Before committing, run `node scripts/build.mjs`, then `BASE=http://127.0.0.1:8080/ node tests/smoke.mjs` against `python3 -m http.server 8080 --bind 127.0.0.1`.
