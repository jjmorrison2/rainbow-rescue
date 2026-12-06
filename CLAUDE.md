# Princess Rainbow's Animal Rescue

A phone browser game built with a 5-year-old. The full design is in **SPEC.md**; read it before changing anything.

## Project
- A static site with vanilla HTML, CSS and JS and no build step or framework. It deploys to GitHub Pages from `main`.
- v1 is one self-contained `index.html`. Milestone M1 splits it into ES modules (SPEC §12).
- Run locally: `python3 -m http.server 8000`, then open http://localhost:8000. Modules won't load from `file://`.
- Test: `python3 tests/play.py` (Playwright, 390×760 phone viewport). The run must finish with no console errors.

## Rules for every change
- She can't read sentences yet. Every instruction goes through `say()` (speech plus caption). Button labels are a picture plus one short word.
- No fail states and no timers. Taps must hit the real target: a miss plays a soft boop, and every 2nd miss speaks a hint.
- Every tappable puzzle target gets a `data-hit` attribute.
- All timers and animations go through `later()` / `tween()`, so they stop on a scene change.
- All art is original inline SVG. Never use or imitate branded characters.
- Draw user-typed names with `textContent` only.
- Keep the `prefers-reduced-motion` rule, and keep the game playable with it on.
- Check every new level on a real phone with sound on before calling it done.

## Attribution
Keep the header comment in `index.html`: `Built by Claude · Designed and reviewed by Jordan`.
