import { Link } from '@adonisjs/inertia/react'

import { useTranslation } from '#common/ui/hooks/use_translation'
import FeatureCard, { MockTag } from '#marketing/ui/components/feature_card'
import SectionHeading, { outlineButtonClass } from '#marketing/ui/components/section_heading'

const FEATURES = ['cipher', 'kdf', 'recovery', 'tls', 'tokens', 'audit'] as const

export default function SecuritySection() {
  const { t } = useTranslation()

  return (
    <section id="securite">
      <SectionHeading
        eyebrow={t('marketing.security.eyebrow')}
        title={t('marketing.security.title')}
        subtitle={t('marketing.security.subtitle')}
      />

      <div className="grid grid-cols-1 min-[901px]:grid-cols-3">
        {FEATURES.map((key) => (
          <FeatureCard
            key={key}
            title={t(`marketing.security.${key}.title`)}
            body={t(`marketing.security.${key}.body`)}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 items-center gap-6 border-b border-border px-5 py-8 min-[901px]:grid-cols-[auto_minmax(0,1fr)_auto] min-[901px]:px-[26px]">
        <span className="w-max">
          <MockTag tone="warn">{t('marketing.security.limitsTitle')}</MockTag>
        </span>
        <p className="max-w-[52em] text-sm text-pretty text-muted-foreground">
          {t('marketing.security.limits')}
        </p>
        <Link route="docs.show" routeParams={{ slug: 'security' }} className={outlineButtonClass}>
          {t('marketing.security.limitsLink')}
        </Link>
      </div>
    </section>
  )
}
