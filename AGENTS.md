# AGENTS.md

Rules for coding agents working in this repository. Read this before the task.

## What this is

A virtual museum for a children's rights project: one gallery hall in the browser that you walk through to look at art. Every artwork belongs to one article of the UN Convention on the Rights of the Child. All visitor-facing text is **Dutch**. Code, comments and tests are English.

## Stack and layout

- Plain browser JavaScript as ES modules. **No npm dependencies, no bundler, no TypeScript.** Node is used only for tests and the build script, with built-in modules only (`node:test`, `node:assert/strict`, `node:fs`, `node:path`, `node:url`).
- Three.js **r128**, loaded only as the UMD global `THREE` from `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`. No other Three.js files (no `OrbitControls`, `PointerLockControls` or examples/jsm), no other CDNs.
- The only other allowed external URLs are Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`).
- Files:
  - `index.html`: the page (dev entry). Loads Three.js, then `<script type="module" src="src/main.js">`.
  - `museum.json`: **all museum content** (rooms, doorways, objects, artworks, wall texts, start). Never hard-code content in `src/`; read it from the compiled world.
  - `art/`: picture files referenced by `museum.json` (`image`); the build embeds them.
  - `src/layout.js`: pure, no DOM, no THREE. Constants, `validateMuseum` and `compileMuseum` (from M-03 on).
  - `src/nav.js`: pure functions, no DOM, no THREE. Collision, path checks, angles, easing, viewpoints.
  - `src/paintings.js`: draws artworks, labels and wall texts on a 2D canvas (browser only).
  - `src/main.js`: Three.js scene, camera control, HUD. The only module that touches `THREE` or the DOM outside `paintings.js`.
  - `scripts/build.mjs`: makes `dist/index.html`, a single self-contained file (see the task).
  - `test/*.test.js`: `node:test` tests for `layout.js`, `nav.js` and `museum.json`.

## Knowledge base

Read before the task: `CONTEXT.md` (the glossary: use its terms in code, tests and messages) and `docs/adr/` (decisions and why). `museum.json` is the content; the task text in `factory/tasks/` is the done contract (its tests and the gate). A change to a term, a rule or a decision updates these files in the same pull request (done by the supervisor; builders report it).

## Guides

`docs/skills/` holds 3D technique guides (MIT, from MengTo/Skills). When a task names one, read it before writing code. They target newer Three.js; use the r128 equivalent of any API r128 lacks.

## Rules

- The gate is `bash scripts/verify.sh`. A task is done only when it exits 0. Run it before you finish.
- Do not change `scripts/verify.sh`, `AGENTS.md`, `package.json` or `factory/`. If the task seems to need that, stop and report.
- Tests first: write the tests the task lists, see them fail for the right reason, then write the code. A bug fix starts with a test that reproduces the bug.
- Test behaviour, including the edges: for a limit such as the 1.02 m panelling, test just inside, exactly at and just outside it, and check the values a function returns or reports, not only that it returned something.
- Units are metres. World axes: x east-west (long axis of the hall), y up, z north-south; north is −z. Floor at y = 0.
- Camera yaw convention: yaw 0 looks toward −z; forward = (−sin yaw, 0, −cos yaw). Use rotation order `'YXZ'`.
- No real children's names, photos or personal data. Artworks are clearly marked as example works (`Voorbeeldwerk`).
- No `eval`, no `innerHTML` with interpolated data (build DOM with `textContent`), no network calls at runtime besides the allowed CDN and fonts.
- Keep each change under about 600 changed lines. If the task needs more, do the listed parts and report what is left.

## Review and mutation testing

These steps run outside your sandbox, after the gate; you do not run them.

- An independent reviewer (another model, fresh context) checks every patch against the task and tries to break it.
- Mutation testing on the changed lines of the pure modules listed in `.mutation-scope` (`~/bin/mutate <repo>` on the box, using Stryker with `node --test`). Each surviving mutant gets a test that kills it, or a one-line reason in the pull request why it is harmless (for example a cosmetic constant). Advisory during the trial; it does not block merging.
