# Project Map - sub-web

Status: maintained for develop; verified against the Vue 3 migration and current workflows on 2026-10-17.

## Project purpose
sub-web is a Vue 3 subscription-converter frontend that generates, parses, and shortens subscription URLs through configurable backend services. ADDGM maintains custom defaults and subpath deployment on develop; master mirrors CareyWang/sub-web upstream.

## Stack
- Tags: docker, github-actions, javascript, vite, vue
- Runtime: Node.js 24.x; Yarn
- Frameworks: Vue 3.5 (Options API), Vue Router 4, Element Plus 2
- Build and quality: Vite 8, @vitejs/plugin-vue, Vitest 4, ESLint 8, Prettier 3, actionlint, Semgrep CE
- Other key libraries: axios, @element-plus/icons-vue, sass
- Sources: package.json, AGENTS.md, Dockerfile, .github/workflows

## Structure
- `AGENTS.md` — application, branch, release, and agent conventions
- `README.md` — installation, deployment, and release instructions
- `.github/workflows/subweb-ci.yml` — develop CI entry and final TG summary
- `.github/workflows/subweb-quality.yml` — reusable frontend, actionlint, and Semgrep checks
- `.github/workflows/subweb-release.yml` — tag validation, shared checks, image/Release publication, final TG summary
- `.agents/notes/` — shared decisions and maintenance rationale
- `.projectmem/` — shared distilled memory, project map, configuration, and issue records; raw events and runtime state stay local
- `.codex/skills/sub-web-git/` — repository-specific Git and validation guidance
- `docs/plans/` — existing technical evaluation documents
- `public/` — static public assets
- `scripts/prepare-subpath-dist.mjs` — prepares the subpath distribution
- `scripts/prepare-semgrep.py` — projects Vue scripts for scanning and maps SARIF locations back to source
- `Dockerfile` — builds static assets and serves them with Nginx
- `services/` — Docker Compose stack for subweb, myurls, and Redis
- `src/main.js` — Vue application bootstrap and plugin registration
- `src/router/index.js` — history-mode router and base path
- `src/views/Subconverter.vue` — main subscription-conversion screen
- `src/composables/` — subscription rules, form state, and generated-link state
- `src/services/` — backend version, short URL, and configuration upload services
- `src/config/` — environment-backed constants, client types, and remote configuration choices
- `src/components/` — dialogs and SVG icon component
- `src/utils/` — storage, validation, formatting, and backend search helpers
- `tests/` — subscription workflow and pure-function regression tests

## Relationships
- `src/main.js` registers `src/router/index.js` and application plugins.
- `src/router/index.js` loads `src/views/Subconverter.vue`; the page uses composables, service classes, and dialog components.
- `src/config/constants.js` centralizes environment-backed configuration used by the application.
- CI and release workflows call `subweb-quality.yml`; their final TG jobs wait for all relevant jobs to finish.
- `subweb-quality.yml` calls `scripts/prepare-semgrep.py` before scanning and before SARIF upload.
- `Dockerfile` packages the output of `yarn build:subpath`; release publication is triggered by version tags or an existing-tag manual dispatch.

## Entry points
- `yarn dev` — development server
- `yarn lint` — frontend lint and formatting checks
- `yarn test` — regression tests
- `yarn build:subpath` — production build and subpath layout
- `yarn preview` — local production preview
