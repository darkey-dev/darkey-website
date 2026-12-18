---
name: i18n
description: 'i18n patterns for this AdonisJS + Inertia site. French only for now (`fr` default) but every string goes through translation files so locales can be added. Keys namespaced by module, `useTranslation()` on the frontend, `ctx.i18n.t(...)` on the backend, docs content as per-locale Markdown. Trigger on: "add translation", "i18n", "locale", "translate", "add key", "add a language".'
license: MIT
allowed-tools: Read, Edit, Write, Bash, Grep, Glob
---

# i18n

Locales are declared in `apps/web/config/i18n.ts` (`supportedLocales: ['fr']`, `defaultLocale: 'fr'`, one `fs` loader per module). UI strings live per module at `app/<mod>/resources/lang/<locale>/<mod>.json`. Keys are namespaced by module (`marketing.hero.ctaDocs`): the file name adds the prefix, so the JSON doesn't repeat it. The client (`app/core/ui/config/i18n.config.ts`) globs every `app/*/resources/lang/*/*.json` and namespaces by module folder.

Docs pages are long-form content, not UI strings: they are Markdown files at `app/docs/resources/content/<locale>/<slug>.md`, read by `DocsService` with a fallback to the default locale.

Locale detection (`app/core/middleware/detect_user_locale_middleware.ts`): `X-User-Language` header → `user-locale` cookie → `Accept-Language` → default. `POST /switch/:locale` (`locale.switch`) sets the cookie. `<LanguageSwitcher />` is mounted in the site header and renders nothing while only one locale exists.

## Rules

- **No hardcoded copy in components.** Every visible string is a key, even with a single locale. Code samples (commands, JSON) are not copy and may stay inline.
- **Key naming**: `<mod>.<section>.<key>`, depth ≤ 3 inside the file.
- **Frontend**: `const { t } = useTranslation()` from `#common/ui/hooks/use_translation`; `t(key, params?)` with ICU interpolation (`{year}`).
- **Backend**: `ctx.i18n.t('<mod>.<key>')`.
- **Lists**: the `t` wrapper returns strings only — iterate over a constant array of keys in the component (`['vault', 'projects', 'agents'].map((k) => t(\`marketing.how.${k}.title\`))`).

## Add a locale (e.g. `en`)

1. Add it to `supportedLocales` in `config/i18n.ts`, to `LOCALES` in `app/common/ui/components/language_switcher.tsx` (and a `common.language.<code>` label), and to `LOCALES` in `commands/make_module.ts`.
2. Create `app/<mod>/resources/lang/en/<mod>.json` for every module with the same keys as `fr`.
3. Translate the docs into `app/docs/resources/content/en/*.md` (untranslated pages fall back to French).
4. Make `og:locale` / `inLanguage` in `resources/views/inertia_layout.edge` follow the locale.

## Repo refs

- Config: `apps/web/config/i18n.ts`. Hook: `apps/web/app/common/ui/hooks/use_translation.ts`.
- Keys: `apps/web/app/marketing/resources/lang/fr/marketing.json`, `apps/web/app/common/resources/lang/fr/common.json`.

## Doc refs

- AdonisJS i18n — https://docs.adonisjs.com/guides/digging-deeper/i18n
- ICU message format — https://docs.adonisjs.com/guides/digging-deeper/i18n#icu-message-format

## Anti-patterns

- ❌ `<span>Documentation</span>` in a component instead of `t('common.nav.docs')`.
- ❌ Adding a key to one locale only once several exist — the UI silently mixes languages.
- ❌ Repeating the module prefix inside its JSON file.

## Related skills

[[inertia]] · [[layout-shells]] · [[module-scaffolding]]
