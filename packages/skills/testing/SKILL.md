---
name: testing
description: 'Japa test patterns for this AdonisJS app. Unit specs resolve services from the container; functional specs hit the HTTP server (no database). Trigger on: "write test", "add spec", "cover with tests", "how do we test X".'
license: MIT
allowed-tools: Read, Edit, Write, Bash, Grep, Glob
---

# Testing

Two suites, declared in `apps/web/adonisrc.ts`:

- **unit** — `app/<mod>/tests/unit/**/*.spec.ts`: service logic, resolved from the container.
- **functional** — `app/<mod>/tests/functional/**/*.spec.ts`: HTTP endpoints through `client` (`@japa/api-client` + the Inertia, session and shield plugins wired in `tests/bootstrap.ts`).

There is no database yet, so no transaction wrapping and no factories. When the backend lands (Lucid), add `testUtils.db().wrapInGlobalTransaction()` per group and the matching fakes (`mail.fake()`, `emitter.fake([...])`, `drive.fake()`).

## Rules

- **Location**: `app/<mod>/tests/{unit,functional}/*.spec.ts`. Spec titles in English.
- **Services from the container**: `const docs = await app.container.make(DocsService)`. Never `new DocsService()`: the container builds its `@inject()` dependencies.
- **Inertia pages**: `client.get(url).withInertia()` then `response.assertInertiaComponent('docs/show')` and `response.assertInertiaPropsContains({ ... })`.
- **Server-rendered HTML**: a plain `client.get(url)` returns the SSR output — assert on `response.text()` to check French copy reaches the page.
- **Forms**: POST with `.withCsrfToken()`; assert redirects with `.redirects(0)` + `response.header('location')`.
- `forceExit: true` in `adonisrc.ts` is required: the Vite SSR dev server started by functional specs keeps the event loop alive.

## Repo refs

- Unit spec on a service: `apps/web/app/docs/tests/unit/docs_service.spec.ts`.
- Functional specs on Inertia pages: `apps/web/app/docs/tests/functional/docs_endpoint.spec.ts`, `apps/web/app/marketing/tests/functional/marketing_endpoint.spec.ts`.
- Cookie + CSRF + redirect: `apps/web/app/common/tests/functional/switch_locale_endpoint.spec.ts`.

## Commands

```bash
pnpm --filter web exec node ace test unit
pnpm --filter web exec node ace test functional --files app/docs/tests/functional/docs_endpoint.spec.ts
pnpm test
```

## Doc refs

- Japa — https://japa.dev/docs
- AdonisJS testing — https://docs.adonisjs.com/guides/testing/introduction

## Related skills

[[services-events]] · [[inertia]] · [[module-scaffolding]]
