import { Link } from '@adonisjs/inertia/react'
import { ArrowRight, Plug, SquareTerminal, Waypoints } from 'lucide-react'

import { cn } from '@workspace/ui/lib/utils'

import Container from '#common/ui/components/container'
import { useTranslation } from '#common/ui/hooks/use_translation'
import SectionHeading from '#marketing/ui/components/section_heading'

const MODES = [
  {
    key: 'run',
    icon: SquareTerminal,
    code: 'darkey run --project mon-projet -- python agent.py',
    featured: false,
  },
  {
    key: 'proxy',
    icon: Waypoints,
    code: 'OPENAI_BASE_URL=http://localhost:7777/openai/v1',
    featured: true,
  },
  {
    key: 'mcp',
    icon: Plug,
    code: 'darkey mcp --project mon-projet',
    featured: false,
  },
] as const

export default function AccessModes() {
  const { t } = useTranslation()

  return (
    <section id="modes" className="border-t border-border bg-card/30 py-24">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow={t('marketing.modes.eyebrow')}
          title={t('marketing.modes.title')}
          subtitle={t('marketing.modes.subtitle')}
        />

        <div className="grid gap-5 lg:grid-cols-3">
          {MODES.map(({ key, icon: Icon, code, featured }) => (
            <article
              key={key}
              className={cn(
                'flex flex-col gap-5 rounded-2xl border bg-card p-7',
                featured
                  ? 'border-primary/60 shadow-[0_0_60px_-20px_var(--primary)]'
                  : 'border-border'
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Icon className="size-5 text-primary" />
                  <h3 className="font-mono text-lg font-semibold">
                    {t(`marketing.modes.${key}.title`)}
                  </h3>
                </div>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-xs font-medium',
                    featured
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-border text-muted-foreground'
                  )}
                >
                  {t(`marketing.modes.${key}.label`)}
                </span>
              </div>
              <p className="flex-1 text-muted-foreground">{t(`marketing.modes.${key}.body`)}</p>
              <pre className="overflow-x-auto rounded-xl border border-border bg-background px-4 py-3 font-mono text-xs text-foreground">
                <span className="text-primary select-none">$ </span>
                {code}
              </pre>
            </article>
          ))}
        </div>

        <Link
          route="docs.show"
          routeParams={{ slug: 'cli' }}
          className="mx-auto inline-flex items-center gap-2 text-sm font-medium text-primary-hover hover:underline"
        >
          {t('marketing.modes.learnMore')} <ArrowRight className="size-4" />
        </Link>
      </Container>
    </section>
  )
}
