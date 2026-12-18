import { Link } from '@adonisjs/inertia/react'
import { ArrowRight, Atom, KeyRound, LockKeyhole, ScrollText, ShieldCheck, Bot } from 'lucide-react'

import Container from '#common/ui/components/container'
import { useTranslation } from '#common/ui/hooks/use_translation'
import SectionHeading from '#marketing/ui/components/section_heading'

const FEATURES = [
  { key: 'cipher', icon: LockKeyhole },
  { key: 'kdf', icon: KeyRound },
  { key: 'recovery', icon: ShieldCheck },
  { key: 'tls', icon: Atom },
  { key: 'tokens', icon: Bot },
  { key: 'audit', icon: ScrollText },
] as const

export default function SecuritySection() {
  const { t } = useTranslation()

  return (
    <section id="securite" className="relative overflow-hidden py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-96 bg-[radial-gradient(ellipse_50%_60%_at_50%_100%,color-mix(in_oklab,var(--primary-deep)_35%,transparent),transparent)]"
      />
      <Container className="relative flex flex-col gap-14">
        <SectionHeading
          eyebrow={t('marketing.security.eyebrow')}
          title={t('marketing.security.title')}
          subtitle={t('marketing.security.subtitle')}
        />

        <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ key, icon: Icon }) => (
            <div key={key} className="flex flex-col gap-3 bg-card p-7">
              <Icon className="size-5 text-primary" />
              <h3 className="font-semibold">{t(`marketing.security.${key}.title`)}</h3>
              <p className="text-sm text-muted-foreground">{t(`marketing.security.${key}.body`)}</p>
            </div>
          ))}
        </div>

        <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-6 text-center">
          <p className="text-sm text-pretty text-muted-foreground">
            {t('marketing.security.limits')}
          </p>
          <Link
            route="docs.show"
            routeParams={{ slug: 'security' }}
            className="inline-flex items-center gap-2 text-sm font-medium text-primary-hover hover:underline"
          >
            {t('marketing.security.limitsLink')} <ArrowRight className="size-4" />
          </Link>
        </div>
      </Container>
    </section>
  )
}
