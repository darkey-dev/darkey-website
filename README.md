# darkey-website

Site vitrine et documentation de [Darkey](https://github.com/darkey-dev), le coffre à secrets open source pour agents IA : vos agents utilisent les clés d'API sans jamais les voir.

AdonisJS 7 · Inertia + React 19 · Tailwind 4 · shadcn/Radix · monorepo pnpm + Turbo. La base de code reprend celle de Moviess, réduite à la partie front : pas de base de données, pas de comptes. Un backend viendra plus tard ; la structure en modules est prête à l'accueillir.

## Prérequis

- Node.js `>= 24`
- pnpm `11.9.0`, activé automatiquement par `corepack` grâce au champ `packageManager` (`corepack enable`)

## Lancer le site

```bash
pnpm install
cp apps/web/.env.example apps/web/.env
pnpm ace generate:key
pnpm dev
```

Le site est servi sur http://localhost:3333 (vitrine sur `/`, documentation sur `/docs`).

## Commandes

| Commande | Rôle |
|---|---|
| `pnpm dev` | Serveur de développement (HMR) |
| `pnpm build` | Build de production dans `apps/web/build` |
| `pnpm typecheck` | Vérification TypeScript (serveur + client) |
| `pnpm lint` | ESLint |
| `pnpm test` | Tests Japa (unitaires + fonctionnels) |
| `pnpm ace <cmd>` | CLI Adonis depuis la racine (`pnpm ace make:module <nom>`…) |
| `pnpm docker:up` | Build et lancement de l'image Docker (`APP_KEY` requis) |

## Structure

```text
apps/web/                     Application AdonisJS (Inertia + React, SSR)
  app/
    core/                     Noyau : middleware (Inertia, langue), gestion d'erreurs, entrée React, CSS
    common/                   Composants partagés : en-tête, pied de page, logo, SEO, hooks, i18n
    marketing/                Page d'accueil, robots.txt, sitemap.xml
    docs/                     Documentation : service Markdown, mise en page avec sommaire
      resources/content/fr/   Pages de documentation en Markdown
  config/                     Configuration Adonis (i18n, Inertia, SSR, session…)
  resources/views/            Gabarit HTML (Edge)
packages/
  ui/                         Primitives shadcn/Radix et thème (packages/ui/src/styles/globals.css)
  eslint-config/              Configuration ESLint partagée
  typescript-config/          Configuration TypeScript partagée
  skills/                     Skills pour agents de code (conventions du dépôt)
```

## Contenu et traductions

- Le site est en **français**, mais aucun texte n'est écrit en dur : les chaînes de l'interface sont dans `apps/web/app/<module>/resources/lang/fr/<module>.json`, la documentation dans `apps/web/app/docs/resources/content/fr/*.md`.
- Ajouter une page de doc : créer le fichier Markdown (avec `title` et `description` en en-tête) et ajouter son slug dans `DOC_SECTIONS` (`apps/web/app/docs/services/docs_service.ts`).
- Ajouter une langue : voir `packages/skills/i18n/SKILL.md`.

## Thème

Thème sombre, nuances de rouge. Les jetons sont définis dans `packages/ui/src/styles/globals.css` et branchés sur les variables shadcn/Tailwind (`--background`, `--primary`…) :

| Jeton | Valeur |
|---|---|
| Fond | `#0B0809` |
| Surface | `#151012` |
| Bordure | `#2A1A1E` |
| Rouge | `#E11D48` |
| Survol | `#F43F5E` |
| Rouge profond | `#9F1239` |
| Texte | `#F5F0F1` |
| Texte secondaire | `#A8949A` |

## Licence

[MIT](LICENSE) © Darkey contributors
