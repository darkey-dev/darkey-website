# Agent instructions

darkey-website is the marketing site and documentation of **Darkey**, an open-source (MIT) vault that lets AI agents use secrets (API keys) without ever seeing them. The code base comes from the Moviess starter, trimmed to the front end: no database, no accounts, no mail. A backend will come later; keep the module structure ready for it.

## Meta-rule

**ALWAYS look for the existing pattern before writing anything new.** New code should mirror the closest existing example, not invent shape. Search first, code second.

## Scope

- **Minimal diff.** Prefer the smallest change that satisfies the request — don't refactor unrelated code, rename identifiers "on the way", or restructure imports beyond the diff.
- If the task drifts, ask before expanding scope.

## Stack

AdonisJS 7 (no Lucid/auth yet), Inertia + React 19 with SSR on every page, Tuyau for typed routes, Tailwind 4 + shadcn/Radix, i18n (`fr` only for now), pnpm monorepo (Turbo). Node ≥ 24, pnpm 11 via corepack.

## Commands

- `pnpm dev` — dev server (http://localhost:3333)
- `pnpm build` — production build (`apps/web/build`)
- `pnpm test` — full suite (Japa unit + functional, no database needed)
- `pnpm typecheck && pnpm lint` — before saying "done"
- `pnpm ace <cmd>` — Adonis CLI from the repo root (shortcut for `pnpm --filter web exec node ace <cmd>`)
- `pnpm ace make:module <name> [--i18n] [--events]` — scaffold a module and wire every touchpoint (alias, preload, tsconfig include, i18n loader). `--db` needs `@adonisjs/lucid` installed first.

A fresh checkout needs `cp apps/web/.env.example apps/web/.env && pnpm ace generate:key` before the app boots, and `pnpm ace codegen` (or `pnpm dev`) before the first typecheck: the route registry and page types live in `apps/web/.adonisjs/`, which is generated.

## Done criteria

Before reporting completion:

- Run `pnpm typecheck && pnpm lint`.
- Run the narrowest relevant test first (module spec) before falling back to `pnpm test`.
- For UI changes, check the page renders (`pnpm dev`, or `pnpm build` then `node bin/server.js` from `apps/web/build`).
- If a required command failed to run (no network, etc.), stop and report the failure with the relevant output — do not claim completion.

## Architecture — module per bounded context

Every bounded context lives at `apps/web/app/<mod>/` as a self-contained module, aliased as `#<mod>/*` in `apps/web/package.json` → `"imports"`. Existing modules:

- `core` — HTTP kernel pieces: Inertia middleware (shared props), locale detection, exception handler, React entry points (`ui/app/app.tsx`, `ssr.tsx`), global CSS, error pages.
- `common` — shared UI: `SiteHeader`, `SiteFooter`, `Container`, `AppLogo`, `Seo`, `LanguageSwitcher`, form wrappers, hooks (`useTranslation`, `usePageProps`), nav config, locale switch middleware.
- `marketing` — landing page (`/`), `robots.txt`, `sitemap.xml`.
- `docs` — documentation (`/docs`, `/docs/:slug`): `DocsService` renders the Markdown files of `resources/content/<locale>/` (frontmatter `title` / `description`, heading anchors, table of contents); sidebar order is `DOC_SECTIONS`.

```
app/<module>/
  controllers/        # thin: validate → service → render
  services/           # one class per aggregate — <aggregate>_service.ts
  types/              # <aggregate>_service.ts (service inputs/results) + events.ts
  middleware/         # HTTP middleware (registered in start/kernel.ts)
  resources/lang/     # i18n JSON, per module per locale
  resources/content/  # long-form content (docs Markdown), per locale
  ui/                 # Inertia pages (ui/pages) + React components
  routes.ts
  tests/{unit,functional}/
```

When the backend arrives, the Moviess layers come back the same way: `models/`, `policies/`, `validators/`, `transformers/`, `database/`, `mails/`, `listeners/`, `start/events.ts`.

### Services + dependency injection

Logic lives in services: one class per aggregate, operations as public methods. Their input/result types live in `types/<aggregate>_service.ts`, never in the service file. Consumers (controllers, middleware, other services) receive services through `@inject()` + constructor; never `new XService()`. Tests resolve them with `app.container.make(XService)`. See the `services-events` skill.

### Dependency direction

Feature modules depend only on `common`, `core`, and themselves. Sanctioned exception: `marketing → docs` — the sitemap lists the docs pages through `DocsService`. Don't introduce a new feature→feature dependency without adding it here first.

### Naming is wiring

- **Filename globs feed the typed registries.** `*_controller.ts` files are indexed by `indexEntities` into `#generated/controllers`; pages under `app/<mod>/ui/pages/` are indexed into `.adonisjs/server/pages.d.ts`. A different suffix or location is silently absent.
- **Page props are `type` aliases**, not interfaces: `inertia.render` requires JSON-compatible prop types.

## Content and i18n

French only for now, but **no hardcoded copy**: UI strings go in `app/<mod>/resources/lang/fr/<mod>.json` (used as `t('<mod>.<key>')`), docs in `app/docs/resources/content/fr/*.md`. Code samples (commands, JSON) may stay inline. Keep the docs honest: Darkey is v0.1 and partly unimplemented — describe planned behavior as planned, and keep the security limits explicit. Facts come from the sibling repos (`darkey-api/README.md`, `darkey-core/docs/DESIGN.md`).

## Theme

Dark only, in the style of Mineral (mineral-dart.dev) with a red accent: Space Grotesk + JetBrains Mono (self-hosted through Fontsource), square corners (`--radius: 0`), a centered 1160px column framed by 1px borders, sections built as grids of bordered cells, small uppercase mono labels. Tokens are CSS variables in `packages/ui/src/styles/globals.css` (`--darkey-*`) wired into the shadcn variables (`--background`, `--card`, `--primary`, `--muted-foreground`…) plus `--accent-text`, `--soft`, `--deep-*`, `--ok`/`--warn`/`--bad` and the terminal colors `--term-*`. Use the Tailwind classes (`bg-card`, `text-accent-text`, `border-border`, `bg-term`) rather than raw hex values. Pixel art (logo, key) lives in `#common/ui/components/pixel_art`.

## Skills — where the detailed workflows live

Detailed conventions live as agent skills in `packages/skills/`, in the [Vercel Skills](https://github.com/vercel-labs/skills) format. Install with `npx skills add ./packages/skills --agent claude-code` (or `--all`). **Prefer loading the relevant skill over guessing.**

- `module-scaffolding` — bootstrap a new `app/<mod>/` via `node ace make:module`.
- `routes` — route shapes, matchers, naming.
- `services-events` — service shape (`@inject()` only) and event-driven side effects.
- `testing` — Japa unit + functional patterns.
- `inertia` — page resolver, shared props, typed props, `<Link route>` / `urlFor`, SSR.
- `i18n` — per-module JSON, per-locale Markdown docs, adding a locale.
- `layout-shells` — `MarketingLayout` and `DocsLayout`; pages import explicitly.
- `git-commit` — commit types, scopes, safety protocol.

## Code style

- Comments only for non-obvious WHY — a hidden constraint, subtle invariant, workaround. Don't narrate what the code does.
- Don't create README / doc files unless the user asks for them (docs *pages* of the site are content, not repo docs).
- Prefer editing existing files over creating new ones.

## UI layers — which to import

- `@workspace/ui/*` (`packages/ui`) — **headless primitives** (shadcn/Radix): buttons, sheet, dropdown, field, toast. No app or Inertia knowledge.
- `#common/ui/*` — **Inertia-aware composition** and site chrome built on the primitives.

Rule: inside pages import from `#common/ui` when a wrapper exists; reach for `@workspace/ui` directly only for a primitive that has no app wrapper. Add new primitives to `packages/ui`, new app composition to `#common/ui`.

## Git — non-negotiables

Full workflow: `packages/skills/git-commit/SKILL.md`. Rules every agent must respect even without the skill loaded:

- **Never** `--no-verify`, `git push --force`, `git reset --hard`, or amend a pushed commit.
- **Never** commit or push without being asked.
