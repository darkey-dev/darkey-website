import { Link } from '@adonisjs/inertia/react'
import { BookOpen } from 'lucide-react'

import { Button } from '@workspace/ui/components/button'

import { LogoMark } from '#common/ui/components/app_logo'
import Container from '#common/ui/components/container'
import { GithubIcon } from '#common/ui/components/github_icon'
import usePageProps from '#common/ui/hooks/use_page_props'
import { useTranslation } from '#common/ui/hooks/use_translation'

export default function OpenSourceCta() {
  const { t } = useTranslation()
  const { githubUrl } = usePageProps<{ githubUrl: string }>()

  return (
    <section className="py-24">
      <Container>
        <div className="relative overflow-hidden rounded-3xl border border-primary/40 bg-gradient-to-br from-primary-deep/40 via-card to-card px-6 py-16 text-center sm:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-primary/25 blur-3xl"
          />
          <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-6">
            <LogoMark className="size-12" />
            <span className="text-xs font-semibold tracking-[0.18em] text-primary-hover uppercase">
              {t('marketing.openSource.eyebrow')}
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {t('marketing.openSource.title')}
            </h2>
            <p className="text-lg text-pretty text-muted-foreground">
              {t('marketing.openSource.body')}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button size="lg" asChild>
                <a href={githubUrl} target="_blank" rel="noreferrer">
                  <GithubIcon /> {t('marketing.openSource.cta')}
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link route="docs.show" routeParams={{ slug: 'quickstart' }}>
                  <BookOpen /> {t('marketing.openSource.docs')}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
