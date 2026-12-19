---
name: layout-shells
description: 'Layout shells in this AdonisJS + Inertia site. Each context has its own purpose-built shell; every page imports its shell explicitly, no runtime chooser. Trigger on: "which layout", "shell", "sidebar", "header", "layout choice".'
license: MIT
allowed-tools: Read, Edit, Write, Bash, Grep, Glob
---

# Layout shells

Every page imports the shell it needs; there is no runtime chooser. Shell decisions (widths, sticky bars, which rails exist) are hardcoded inside the shell file, not props users can toggle. A shell nobody uses is deleted, not disabled.

## Shells

- **`MarketingLayout`** — `app/marketing/ui/components/marketing_layout.tsx`: site header, sections stacked in the bordered 1160px column, footer. Used by the landing page.
- **`DocsLayout`** — `app/docs/ui/components/docs_layout.tsx`: site header, sticky sidebar (sheet on mobile), content column, table-of-contents rail on `xl`. Used by every docs page.
- Error pages (`app/core/ui/pages/errors/*`) render bare, without a shell.

Both shells share the chrome from `#common/ui/components`: `SiteHeader`, `SiteFooter`, `Container`, `AppLogo`. Nav items come from `app/common/ui/config/navigation.config.ts` (`getMainNav(t)`, `getFooterNav(t, githubUrl)`), never hardcoded in a shell. The docs sidebar comes from the server (`DocsService.navigation`), since it follows the Markdown files.

## Rules

- Every page imports its shell at the top and wraps its content in it.
- Providers (i18n, tooltip, Tuyau) stay in the root client entry `app/core/ui/app/app.tsx` (and `ssr.tsx`), never inside a shell.
- Add a shell only when the chrome is genuinely new (e.g. an authenticated app area once the backend exists). Otherwise reuse one.
- Don't nest shells.

## Related skills

[[inertia]] · [[i18n]]
