import { Link } from '@adonisjs/inertia/react'

import usePageProps from '#common/ui/hooks/use_page_props'
import { useTranslation } from '#common/ui/hooks/use_translation'
import {
  eyebrowClass,
  outlineButtonClass,
  primaryButtonClass,
} from '#marketing/ui/components/section_heading'

export default function OpenSourceCta() {
  const { t } = useTranslation()
  const { githubUrl } = usePageProps<{ githubUrl: string }>()

  return (
    <section className="grid justify-items-center gap-[22px] px-5 py-[72px] text-center min-[901px]:px-12 min-[901px]:py-[110px]">
      <span className={eyebrowClass}>{t('marketing.openSource.eyebrow')}</span>
      <h2 className="text-[clamp(36px,5.4vw,68px)] leading-none font-medium tracking-[-.045em]">
        {t('marketing.openSource.titleA')}
        <br />
        <em className="text-accent-text not-italic">{t('marketing.openSource.titleB')}</em>
      </h2>
      <p className="max-w-[38em] text-pretty text-muted-foreground">
        {t('marketing.openSource.body')}
      </p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <a href={githubUrl} target="_blank" rel="noreferrer" className={primaryButtonClass}>
          {t('marketing.openSource.cta')}
        </a>
        <Link route="docs.show" routeParams={{ slug: 'quickstart' }} className={outlineButtonClass}>
          {t('marketing.openSource.docs')}
        </Link>
      </div>
    </section>
  )
}
