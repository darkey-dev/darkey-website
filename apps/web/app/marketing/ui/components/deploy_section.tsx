import { Link } from '@adonisjs/inertia/react'
import { ArrowRight, Check, Laptop, Server } from 'lucide-react'

import Container from '#common/ui/components/container'
import { useTranslation } from '#common/ui/hooks/use_translation'
import SectionHeading from '#marketing/ui/components/section_heading'

const TARGETS = [
  { key: 'local', icon: Laptop, monoFirst: false },
  { key: 'server', icon: Server, monoFirst: true },
] as const

const POINTS = ['one', 'two', 'three'] as const

export default function DeploySection() {
  const { t } = useTranslation()

  return (
    <section className="border-t border-border bg-card/30 py-24">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow={t('marketing.deploy.eyebrow')}
          title={t('marketing.deploy.title')}
        />

        <div className="grid gap-5 md:grid-cols-2">
          {TARGETS.map(({ key, icon: Icon, monoFirst }) => (
            <article
              key={key}
              className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-8"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </div>
              <h3 className="text-xl font-semibold">{t(`marketing.deploy.${key}.title`)}</h3>
              <p className="text-muted-foreground">{t(`marketing.deploy.${key}.body`)}</p>
              <ul className="flex flex-col gap-2 text-sm">
                {POINTS.map((point, index) => (
                  <li key={point} className="flex items-center gap-2">
                    <Check className="size-4 shrink-0 text-primary" />
                    <span className={monoFirst && index === 0 ? 'font-mono text-xs' : undefined}>
                      {t(`marketing.deploy.${key}.points.${point}`)}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <Link
          route="docs.show"
          routeParams={{ slug: 'self-hosting' }}
          className="mx-auto inline-flex items-center gap-2 text-sm font-medium text-primary-hover hover:underline"
        >
          {t('marketing.deploy.link')} <ArrowRight className="size-4" />
        </Link>
      </Container>
    </section>
  )
}
