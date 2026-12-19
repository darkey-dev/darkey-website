import type { SimpleTFunction } from '#common/ui/hooks/use_translation'

export interface NavItem {
  title: string
  href: string
  external?: boolean
}

export const DESKTOP_DOWNLOAD_URL = 'https://github.com/darkey-dev/darkey-desktop/releases/latest'

export const GITHUB_REPOS = [
  'darkey-core',
  'darkey-api',
  'darkey-cli',
  'darkey-desktop',
  'darkey-website',
] as const

export function getMainNav(t: SimpleTFunction): NavItem[] {
  return [
    { title: t('common.nav.how'), href: '/#fonctionnement' },
    { title: t('common.nav.modes'), href: '/#modes' },
    { title: t('common.nav.security'), href: '/#securite' },
    { title: t('common.nav.docs'), href: '/docs' },
  ]
}

export function getFooterNav(t: SimpleTFunction, githubUrl: string) {
  return [
    {
      title: t('common.footer.product'),
      items: [
        { title: t('common.nav.how'), href: '/#fonctionnement' },
        { title: t('common.nav.modes'), href: '/#modes' },
        { title: t('common.nav.security'), href: '/#securite' },
      ],
    },
    {
      title: t('common.footer.resources'),
      items: [
        { title: t('common.nav.docs'), href: '/docs' },
        { title: t('common.nav.github'), href: githubUrl, external: true },
      ],
    },
    {
      title: t('common.footer.repos'),
      items: GITHUB_REPOS.map((repo) => ({
        title: repo,
        href: `${githubUrl}/${repo}`,
        external: true,
      })),
    },
  ] satisfies { title: string; items: NavItem[] }[]
}
