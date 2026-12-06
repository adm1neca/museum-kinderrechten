# 0001: Plain JavaScript, Three.js r128, one self-contained HTML file

Status: accepted (M-01, 2026-11)

## Context
The museum must open from a single file or a static page (GitHub Pages) without a build server, and be built by sandboxed agents without network access.

## Decision
- Plain ES modules, no npm dependencies, no bundler, no TypeScript; Node built-ins only, for tests and the build script.
- Three.js r128 as the UMD global from cdnjs only; no example modules (controls are written in `src/main.js`).
- All content lives in `museum.json`; `scripts/build.mjs` embeds pictures and code into `dist/index.html`.
- Visitor-facing text in Dutch; code, comments and tests in English.

## Consequences
- Logic that can be tested without a browser lives in pure modules (`src/layout.js`, `src/nav.js`); only those are unit- and mutation-tested.
- Newer Three.js techniques (from `docs/skills/`) must be rewritten for r128.
- Development tools (such as the mutation tester) stay outside the repository; see `AGENTS.md`.
