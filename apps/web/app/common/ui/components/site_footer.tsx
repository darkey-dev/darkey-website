import { Link } from '@adonisjs/inertia/react'

import { AppLogo } from '#common/ui/components/app_logo'
import Container from '#common/ui/components/container'
import { getFooterNav } from '#common/ui/config/navigation.config'
import usePageProps from '#common/ui/hooks/use_page_props'
import { useTranslation } from '#common/ui/hooks/use_translation'

export default function SiteFooter() {
  const { t } = useTranslation()
  const { githubUrl } = usePageProps<{ githubUrl: string }>()

  return (
    <footer className="border-t border-border bg-card/40">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-3">
          <AppLogo />
          <p className="max-w-xs text-sm text-muted-foreground">{t('common.brand.tagline')}</p>
          <p className="text-sm text-muted-foreground">{t('common.footer.license')}</p>
        </div>

        {getFooterNav(t, githubUrl).map((group) => (
          <div key={group.title} className="flex flex-col gap-3">
            <p className="text-sm font-semibold">{group.title}</p>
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
      <Container className="border-t border-border py-6 text-xs text-muted-foreground">
        {t('common.footer.copyright', { year: new Date().getFullYear() })}
      </Container>
    </footer>
  )
}
