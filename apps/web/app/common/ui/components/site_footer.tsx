import { Link } from '@adonisjs/inertia/react'

import { AppLogo, LogoMark } from '#common/ui/components/app_logo'
import Container from '#common/ui/components/container'
import { getFooterNav } from '#common/ui/config/navigation.config'
import usePageProps from '#common/ui/hooks/use_page_props'
import { useTranslation } from '#common/ui/hooks/use_translation'

const label = 'font-mono text-[11px] leading-none font-medium tracking-[.14em] uppercase'

export default function SiteFooter() {
  const { t } = useTranslation()
  const { githubUrl } = usePageProps<{ githubUrl: string }>()

  return (
    <footer className="border-t border-border">
      <Container className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-3 border-b border-border px-6 py-8 sm:border-r lg:border-b-0">
          <AppLogo />
          <p className="max-w-xs text-sm text-muted-foreground">{t('common.brand.tagline')}</p>
          <p className="text-sm text-muted-foreground">{t('common.footer.license')}</p>
        </div>

        {getFooterNav(t, githubUrl).map((group) => (
          <div
            key={group.title}
            className="flex flex-col gap-4 border-b border-border px-6 py-8 last:border-b-0 sm:nth-3:border-r lg:border-r lg:border-b-0 lg:last:border-r-0"
          >
            <p className={`${label} text-accent-text`}>{group.title}</p>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {group.items.map((item) => (
                <li key={item.href}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="transition-colors hover:text-foreground"
                    >
                      {item.title}
                    </a>
                  ) : (
                    <Link href={item.href} className="transition-colors hover:text-foreground">
                      {item.title}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <Container className="flex flex-wrap justify-between gap-4 border-t px-6 pt-6 pb-10 font-mono text-xs text-muted-foreground">
        <span>{t('common.footer.copyright', { year: new Date().getFullYear() })}</span>
        <span className="flex items-center gap-2">
          <LogoMark className="h-[13px] w-3" />
          {t('common.footer.tagline')}
        </span>
      </Container>
    </footer>
  )
}
