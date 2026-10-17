# AGENTS GUIDE

Vue 3.5 + Vite 8 SPA with Element Plus. Keep changes small, follow existing patterns, avoid refactors during fixes.

## Quick Facts

- Framework: Vue 3.5 (Options API)
- Build tool: Vite 8
- UI: Element Plus 2
- Router: Vue Router 4 (history mode, base from `import.meta.env.BASE_URL`)
- Node: 24.x
- Tests: Vitest 4.0 (Node environment, pure functions and subscription workflow regression)

## Commands

| Command              | Description                         |
| -------------------- | ----------------------------------- |
| `yarn install`       | Install dependencies                |
| `yarn dev`           | Start dev server (host: 0.0.0.0)    |
| `yarn build`         | Production build                    |
| `yarn build:subpath` | Production build with subpath assets |
| `yarn preview`       | Preview production build locally    |
| `yarn lint`          | ESLint check                        |
| `yarn test`          | Run unit tests once                 |
| `yarn test:watch`    | Run unit tests in watch mode        |

## CI / Workflows

- **subweb-ci.yml — 持续集成**: pushes and pull requests to `develop`, plus manual dispatch from `develop`; calls shared checks and sends one final TG summary after all checks finish.
- **subweb-quality.yml — 共享质量检查**: reusable workflow only; runs parallel frontend (`yarn install --frozen-lockfile`, lint, test, subpath build), checksum-verified actionlint `1.7.12`, and Semgrep CE `1.178.0` with `p/ci`, `--error --strict`. `scripts/prepare-semgrep.py` projects Vue JavaScript into a temporary directory with source line numbers. SARIF, projected scripts, and dist artifacts retain for 7 days.
- **subweb-release.yml — 镜像与版本发布**: `v*` tags or manual dispatch from `develop` with an existing `tag`; verifies tag format, package version and ancestry in `origin/develop`, runs shared checks on the resolved SHA, then publishes dual-architecture images, verifies digests, and updates Release notes/assets. RC tags do not update `latest`; stable tags do. TG waits for source validation, checks and publishing, including failures.
- Semgrep runs in a digest-pinned official container. SARIF locations map back to Vue sources before upload to GitHub Code scanning; only its job receives `security-events: write` (forwarded by the caller). Upload failure is tolerated; actual scan failures still block publishing.
- Notifications use `TELEGRAM_TO` / `TELEGRAM_TOKEN`, no token permissions, and tolerate missing secrets or send failures. Hard cancellation may prevent notification. Third-party Actions use verified full commit SHAs with version comments.
- GitHub defaults to `develop`; upstream `build.yml` and `docker-build-push.yml` must be disabled repository-wide before synchronizing `master`. Keep their upstream contents intact on `master`; review newly introduced upstream workflow paths before every push.
- Required GitHub settings for Docker Hub publishing: repository variable `DOCKER_IMAGE` (for example `yourname/subweb`) and secrets `DOCKERHUB_USERNAME` / `DOCKERHUB_PASSWORD`; GHCR uses `GITHUB_TOKEN` with `packages: write`

## Branch & Release Workflow

- `master` mirrors upstream only; avoid custom application changes there.
- `develop` contains local custom changes and is the normal development branch.
- Sync upstream into `master`, then merge `master` into `develop` before releases.
- Keep `package.json` `version` aligned with the release tag core version, e.g. `0.1.0` for both `v0.1.0` and `v0.1.0-rc.1`.
- Validate release candidates from `develop` with `yarn lint`, `yarn test`, and `yarn build:subpath`.
- Use `vX.Y.Z-rc.N` tags for release-candidate Docker validation and GitHub prereleases, e.g. `v0.1.0-rc.1`; use `vX.Y.Z` tags for stable Docker releases and GitHub releases, e.g. `v0.1.0`.
- Manual release dispatch accepts an existing release tag only; it never creates or moves a tag.
- Release version components and the RC number must not contain leading zeros unless the value is exactly `0`.

## Repository Layout

```
src/
├── main.js                      # App bootstrap, plugin registration, Vue mount
├── App.vue
├── router/index.js              # Vue Router (history mode)
├── views/Subconverter.vue       # Main page
├── components/
│   ├── ConfigUploadDialog.vue   # Config upload dialog
│   ├── UrlParseDialog.vue       # URL parse dialog
│   └── SvgIcon/index.vue        # SVG icon wrapper component
├── composables/
│   ├── useSubscription.js       # Shared URL generation/parsing rules and form defaults
│   ├── useSubscriptionForm.js   # Reactive form state + addCustomParam + saveSubUrl
│   └── useGeneratedLinks.js     # Current long/short links and stale-request protection
├── services/
│   ├── backendService.js        # BackendService.getBackendVersion()
│   ├── shortUrlService.js       # ShortUrlService.generateShortUrl(), resolveUrl()
│   └── configUploadService.js   # ConfigUploadService.uploadConfig() → { url, copied }
├── config/
│   ├── constants.js             # CONSTANTS (env-backed, DEFAULT_CLIENT_TYPE='clash')
│   ├── client-types.js          # CLIENT_TYPES map (display label → target value)
│   └── remote-configs.js        # REMOTE_CONFIGS grouped options array
├── utils/
│   ├── storage.js               # getLocalStorageItem / setLocalStorageItem (TTL-based)
│   ├── validators.js            # validateSubUrl → { valid, message } | validateForm → boolean
│   ├── formatters.js            # formatVersion, formatErrorMessage, processSubUrl
│   └── search.js                # Backend autocomplete search helper
├── plugins/                     # App setup functions (element-plus, axios, device)
└── icons/
    ├── index.js                 # Registers the SvgIcon component with the Vue app
    └── svg/                     # SVG source files (e.g., github.svg)
services/                        # Docker Compose stack (subweb + myurls + redis)
tests/
├── subscription-workflows.test.mjs # Upstream workflow regressions run through Vitest
├── composables/                 # Subscription URL build/parse unit tests
└── utils/                       # Validator, formatter, storage and search tests
```

## Key Modules

### `src/config/constants.js`

All values read from `import.meta.env` with `VITE_` prefix. Key constants:

- `DEFAULT_BACKEND` — appends `/sub?` to `VITE_SUBCONVERTER_DEFAULT_BACKEND`
- `DEFAULT_CLIENT_TYPE` — hardcoded `'clash'`
- `SHORT_URL_API`, `CONFIG_UPLOAD_API`, `PROJECT`, `BOT_LINK`, etc.

### `src/composables/useSubscriptionForm.js`

Returns plain object merged into `data()` via spread. Form fields include: `sourceSubUrl`, `clientType`, `customBackend`, `remoteConfig`, `userAgent`, `emoji`, `nodeList`, `sort`, `udp`, `tfo`, `scv`, `fdn`, `expand`, `appendType`, `insert`, `new_name`, `tpl.surge.doh`, `tpl.clash.doh`. Default mode is advanced (`advanced: "2"`).

### `src/composables/useSubscription.js`

`useSubscription(defaultBackend)` returns `makeUrl(form, advanced, customParams)`, `parseUrl(input)` and `normalizeBackendUrl(backend)`. Generation and parsing share parameter maps, including the fork's User-Agent field. Backend hostnames are normalized to `/sub?`; advanced mode retains repeated and empty custom values.

`createSubscriptionForm()` gives each form independent defaults. New forms enable UDP; imported links preserve all three UDP states (`null`, `true`, `false`). Missing boolean options on import follow upstream semantics (`false`).

### Subscription import and generated links

`ShortUrlService.resolveUrl(input)` expands short links in the service layer. `parseUrl(input)` returns `{ success, form, customParams }` or `{ success: false, message }` without mutating current state. The page applies parsed state only on success.

`useGeneratedLinks()` associates short links with the current long link, ignoring stale responses and errors. Regeneration invalidates the previous short link; editing the form alone does not regenerate it.

### `src/services/`

Service classes expose static methods. Upload and short-link generation take `$axios` first (injected through `app.config.globalProperties`); short-link resolution uses fetch. Silent failures are acceptable for `getBackendVersion`. Upload validates `{ code: 0, data: { url }, msg }` and returns `{ url, copied }`; clipboard failure preserves the uploaded URL. Short URL response shape: `{ Code: 1, ShortUrl, Message }`.

### `src/utils/storage.js`

TTL stored inside the JSON value as `{ setTime, ttl, expire, value }`. `expire` checked on every read; expired entries are removed automatically. TTL value comes from `VITE_CACHE_TTL` env var.

## Code Style

- Indentation: 2 spaces
- Quotes: single quotes preferred
- Semicolons: none (`semi: 0`)
- Vue component names: single-word allowed (`vue/multi-word-component-names: off`)
- `no-console` / `no-debugger`: error in production, off in dev
- ESLint extends: `plugin:vue/vue3-essential`, `eslint:recommended`, `plugin:prettier/recommended`
- Parser options: `ecmaVersion: 'latest'`, `sourceType: 'module'`

## Imports & Modules

- ES modules (`import`/`export`) throughout
- Absolute alias `@` maps to `src/` (see `vite.config.js`)
- Import order: core libs → local config/utils → services → components
- Dynamic imports only for route lazy-load

## Vue Patterns

- Options API everywhere; do not introduce Composition API
- Component structure: `<template>`, `<script>`, `<style>`
- Reactive state in `data()`; derived state in `computed`
- Composables spread via `...useSubscription(CONSTANTS.DEFAULT_BACKEND)` in `methods`
- `useSubscriptionForm()` spread via `...subscriptionForm` in `data()`

## Icons

- Local `SvgIcon` component registered by `setupIcons(app)`; Element Plus icons come from `@element-plus/icons-vue`
- Usage: `<svg-icon icon-class="name" />`
- Dialogs use `v-model:visible`; Vue 3 lifecycle cleanup uses `beforeUnmount`

## Environment Variables

- All env vars use `VITE_` prefix; access via `import.meta.env`
- Do not commit `.env.local`, `.env.*.local`
- Constants centralised in `src/config/constants.js` — do not scatter `import.meta.env` calls

## Validation

- Use `src/utils/validators.js` for user-facing checks
- `validateSubUrl` returns `{ valid, message }`; `validateForm` returns boolean
- Do not throw for validation flow

## Error Handling

- UI errors via `this.$message.*` or `this.$notify`
- Silent failures acceptable only when UX demands it (e.g., backend version fetch)
- Use `formatErrorMessage` from `src/utils/formatters.js` for consistent error strings

## Docker

- Base images: `node:24-alpine` (build), `nginx:1.24-alpine` (runtime)
- Build: `yarn install --frozen-lockfile && yarn build:subpath`, output copied to `/usr/share/nginx/html`
- Services compose stack in `services/` includes myurls + Redis

## Git Hygiene

- Do not commit `dist/`, `node_modules/`, `.env.local`, `.env.*.local`
- Avoid adding generated files

## Frontend Safety

- Avoid inline styles unless already present in nearby code
- Prefer Element Plus components and existing patterns
- Keep UI message strings consistent (mostly Chinese)

## Performance

- Do not introduce heavy dependencies; prefer existing utilities
- Keep all network calls in `src/services/`

## Example Patterns

```js
// Route lazy-load
component: () => import('../views/Subconverter.vue')

// Service class
export class BackendService {
  static async getBackendVersion($axios) { ... }
}

// Composable (Options API style)
export function useSubscription(defaultBackend) {
  return { makeUrl, parseUrl, normalizeBackendUrl }
}

// Spread composable into methods
methods: {
  ...useSubscription(CONSTANTS.DEFAULT_BACKEND)
}

// Spread form state into data()
data() {
  return { ...useSubscriptionForm(), otherField: '' }
}
```

## Suggested Manual Checks

- `yarn lint`
- `yarn test`
- `yarn build:subpath`
- Run `yarn dev` and smoke the main screen

## Notes for Agents

- Follow existing patterns; minimise scope
- No large refactors unless explicitly requested
- Do not introduce TypeScript or new tooling without approval
- Run one test file with `yarn test tests/utils/validators.test.js`

<!-- >>> projectmem bridge >>> -->
## projectmem (MANDATORY)

This project uses projectmem for persistent memory + workflow rules.

This project is registered with projectmem as **sub-web**.
Pass `project="sub-web"` on any projectmem tool call.

SESSION START — call these three MCP tools, in this order, BEFORE
answering ANY question about this project:

  1. `get_instructions()` — loads the project's mandatory workflow
     rules. Without this you will not know how to log work
     correctly, when to use `add_note` vs `add_decision`, or how
     the event log is structured.
  2. `get_summary()` — loads project content. Do NOT answer from
     conversation history or by re-reading package.json / README /
     source files.
  3. `get_project_map()` — loads structural layout when relevant.

BEFORE modifying ANY file:
  - Call `precheck_file(file_path)` — check failure history first.

DURING work — use MCP write tools, NEVER edit `.projectmem/`
files directly via filesystem write:
  - On a bug discovery → `log_issue(summary, location)`.
  - After each fix attempt → `record_attempt(summary, outcome)`.
  - After confirmation → `record_fix(summary)`.
  - On a design choice → `add_decision(summary)`.
  - On a gotcha / setup detail → `add_note(summary)`.
  - When a new decision REPLACES an older one → pass
    `supersedes="<old event id>"` to `add_decision`. The log stays
    append-only; the old decision is tagged retired and drops out of
    summary.md, so the summary never shows two answers to the same
    question. Get ids from `get_summary()` or `search_events(query)`.

Editing `.projectmem/summary.md` or `.projectmem/PROJECT_MAP.md`
directly bypasses event logging and breaks audit replay. The
summary file regenerates from `events.jsonl` automatically — write
via the MCP tools and the summary will follow.

Do not re-scan source files when MCP tools can give you the same
answer in a few hundred tokens instead of thousands. This is not optional.
<!-- <<< projectmem bridge <<< -->
