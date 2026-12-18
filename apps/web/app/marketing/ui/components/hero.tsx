import { Link } from '@adonisjs/inertia/react'
import { ArrowRight, Atom, ScrollText, Server } from 'lucide-react'

import { Button } from '@workspace/ui/components/button'

import Container from '#common/ui/components/container'
import { GithubIcon } from '#common/ui/components/github_icon'
import usePageProps from '#common/ui/hooks/use_page_props'
import { useTranslation } from '#common/ui/hooks/use_translation'
import TerminalDemo from '#marketing/ui/components/terminal_demo'

export default function Hero() {
  const { t } = useTranslation()
  const { githubUrl } = usePageProps<{ githubUrl: string }>()

  const points = [
    { icon: Server, label: t('marketing.hero.points.local') },
    { icon: Atom, label: t('marketing.hero.points.pq') },
    { icon: ScrollText, label: t('marketing.hero.points.audit') },
  ]

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 h-[36rem] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,color-mix(in_oklab,var(--primary)_28%,transparent),transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_30%,transparent_100%)] bg-[size:56px_56px] opacity-40"
      />

      <Container className="relative grid items-center gap-14 pt-20 pb-24 lg:grid-cols-[1.1fr_1fr] lg:pt-28 lg:pb-32">
        <div className="flex flex-col items-start gap-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary-hover">
            <span className="size-1.5 rounded-full bg-primary" />
            {t('marketing.hero.badge')}
          </span>

          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            {t('marketing.hero.titleStart')}{' '}
            <span className="bg-gradient-to-r from-primary-hover via-primary to-primary-deep bg-clip-text text-transparent">
              {t('marketing.hero.titleHighlight')}
            </span>
          </h1>

          <p className="max-w-xl text-lg text-pretty text-muted-foreground">
            {t('marketing.hero.subtitle')}
          </p>

          <div className="flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link route="docs.index">
                {t('marketing.hero.ctaDocs')} <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href={githubUrl} target="_blank" rel="noreferrer">
                <GithubIcon /> {t('marketing.hero.ctaGithub')}
              </a>
            </Button>
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {points.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="size-4 text-primary" /> {label}
              </li>
            ))}
          </ul>
        </div>

        <TerminalDemo />
      </Container>
    </section>
  )
}
