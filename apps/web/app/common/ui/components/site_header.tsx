import { useState } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { MenuIcon, XIcon } from 'lucide-react'

import { AppLogo } from '#common/ui/components/app_logo'
import { LanguageSwitcher } from '#common/ui/components/language_switcher'
import { getMainNav } from '#common/ui/config/navigation.config'
import usePageProps from '#common/ui/hooks/use_page_props'
import { useTranslation } from '#common/ui/hooks/use_translation'

const cell =
  'hidden items-center border-l border-border px-4 text-[13.5px] whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary md:flex'

export default function SiteHeader() {
  const { t } = useTranslation()
  const { githubUrl } = usePageProps<{ githubUrl: string }>()
  const [menuOpen, setMenuOpen] = useState(false)
  const links = getMainNav(t)

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-12 max-w-[1160px] items-stretch border-x border-border">
        <AppLogo className="px-4" />

        <nav aria-label={t('common.nav.navigation')} className="contents">
          {links.map((item) => (
            <Link key={item.href} href={item.href} className={cell}>
              {item.title}
            </Link>
          ))}
        </nav>

        <div className="flex-1" />

        <a href={githubUrl} target="_blank" rel="noreferrer" className={cell}>
          {t('common.nav.github')}
        </a>
        <LanguageSwitcher />
        <Link
          href="/#demarrer"
          className="hidden items-center bg-primary px-5 text-[13px] font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground sm:flex"
        >
          {t('common.nav.start')}
        </Link>
        <button
          type="button"
          aria-label={menuOpen ? t('common.nav.closeMenu') : t('common.nav.openMenu')}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex w-12 cursor-pointer items-center justify-center border-l border-border text-muted-foreground hover:text-foreground md:hidden"
        >
          {menuOpen ? <XIcon className="size-4" /> : <MenuIcon className="size-4" />}
        </button>
      </div>

      {menuOpen && (
        <nav className="mx-auto flex max-w-[1160px] flex-col border-x border-t border-border md:hidden">
          {[...links, { title: t('common.nav.start'), href: '/#demarrer' }].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="border-b border-border px-5 py-3 text-sm text-muted-foreground hover:text-foreground"
            >
              {item.title}
            </Link>
          ))}
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-3 text-sm text-muted-foreground hover:text-foreground"
          >
            {t('common.nav.github')}
          </a>
        </nav>
      )}
    </header>
  )
}
