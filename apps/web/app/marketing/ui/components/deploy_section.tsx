import { Link } from '@adonisjs/inertia/react'

import { useTranslation } from '#common/ui/hooks/use_translation'
import { mockRowClass } from '#marketing/ui/components/feature_card'
import SectionHeading, {
  eyebrowClass,
  outlineButtonClass,
} from '#marketing/ui/components/section_heading'

const TARGETS = [
  { key: 'local', monoFirst: false },
  { key: 'server', monoFirst: true },
] as const

const POINTS = ['one', 'two', 'three'] as const

export default function DeploySection() {
  const { t } = useTranslation()

  return (
    <section>
      <SectionHeading
        eyebrow={t('marketing.deploy.eyebrow')}
        title={t('marketing.deploy.title')}
        action={
          <Link
            route="docs.show"
            routeParams={{ slug: 'self-hosting' }}
            className={outlineButtonClass}
          >
            {t('marketing.deploy.link')}
          </Link>
        }
      />

      <div className="grid grid-cols-1 border-b border-border min-[901px]:grid-cols-2">
        {TARGETS.map(({ key, monoFirst }, index) => (
          <article
            key={key}
            className="flex flex-col gap-4 border-border px-5 pt-[26px] pb-7 max-[900px]:first:border-b min-[901px]:px-[26px] min-[901px]:first:border-r"
          >
            <span className={eyebrowClass}>{String(index + 1).padStart(2, '0')}</span>
            <h3 className="text-[22px] font-medium tracking-[-.02em]">
              {t(`marketing.deploy.${key}.title`)}
            </h3>
            <p className="text-muted-foreground">{t(`marketing.deploy.${key}.body`)}</p>
            <ul className="mt-auto font-mono text-xs">
              {POINTS.map((point, pointIndex) => (
                <li key={point} className={`${mockRowClass} grid-cols-[2ch_minmax(0,1fr)]`}>
                  <span className="text-accent-text">+</span>
                  <span className={monoFirst && pointIndex === 0 ? 'text-accent-text' : undefined}>
                    {t(`marketing.deploy.${key}.points.${point}`)}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
