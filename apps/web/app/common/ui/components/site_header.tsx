import { useState } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { MenuIcon, XIcon } from 'lucide-react'

import { Button } from '@workspace/ui/components/button'
import { cn } from '@workspace/ui/lib/utils'

import { AppLogo } from '#common/ui/components/app_logo'
import Container from '#common/ui/components/container'
import { GithubIcon } from '#common/ui/components/github_icon'
import { LanguageSwitcher } from '#common/ui/components/language_switcher'
import { getMainNav } from '#common/ui/config/navigation.config'
import usePageProps from '#common/ui/hooks/use_page_props'
import { useTranslation } from '#common/ui/hooks/use_translation'

interface SiteHeaderProps {
  /** Widens the bar to the viewport, for the docs shell whose sidebar starts at the edge. */
  fluid?: boolean
}

export default function SiteHeader({ fluid = false }: SiteHeaderProps) {
  const { t } = useTranslation()
  const { githubUrl } = usePageProps<{ githubUrl: string }>()
  const [menuOpen, setMenuOpen] = useState(false)
  const links = getMainNav(t)

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <Container
        className={cn('flex h-16 items-center justify-between gap-6', fluid && 'max-w-none')}
      >
        <AppLogo />

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((item) => (
            <Button key={item.href} variant="ghost" size="sm" asChild>
              <Link href={item.href}>{item.title}</Link>
            </Button>
          ))}
          <LanguageSwitcher />
          <Button className="ml-2" variant="outline" size="sm" asChild>
            <a href={githubUrl} target="_blank" rel="noreferrer">
              <GithubIcon /> {t('common.nav.github')}
            </a>
          </Button>
        </nav>

        <Button
          variant="ghost"
          size="icon"
          aria-label={menuOpen ? t('common.nav.closeMenu') : t('common.nav.openMenu')}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden"
        >
          {menuOpen ? <XIcon /> : <MenuIcon />}
        </Button>
      </Container>

      {menuOpen && (
        <div className="border-t border-border md:hidden">
          <Container className="flex flex-col gap-1 py-4">
            {links.map((item) => (
              <Button key={item.href} variant="ghost" className="justify-start" asChild>
                <Link href={item.href} onClick={() => setMenuOpen(false)}>
                  {item.title}
                </Link>
              </Button>
            ))}
            <Button variant="outline" className="mt-2" asChild>
              <a href={githubUrl} target="_blank" rel="noreferrer">
                <GithubIcon /> {t('common.nav.github')}
              </a>
            </Button>
          </Container>
        </div>
      )}
    </header>
  )
}
