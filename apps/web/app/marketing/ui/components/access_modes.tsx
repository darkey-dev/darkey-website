import { Link } from '@adonisjs/inertia/react'

import { useTranslation } from '#common/ui/hooks/use_translation'
import FeatureCard, { MockTag, mockRowClass } from '#marketing/ui/components/feature_card'
import SectionHeading, { outlineButtonClass } from '#marketing/ui/components/section_heading'

const MODES = ['run', 'proxy', 'mcp'] as const

export default function AccessModes() {
  const { t } = useTranslation()

  const mocks: Record<(typeof MODES)[number], React.ReactNode> = {
    run: (
      <div>
        <div className={`${mockRowClass} grid-cols-[1ch_minmax(0,1fr)]`}>
          <span className="text-muted-foreground">$</span>
          <span>darkey run --project mon-projet -- python agent.py</span>
        </div>
        <div className={`${mockRowClass} grid-cols-[minmax(0,1fr)_auto]`}>
          <span className="text-muted-foreground">print(OPENAI_API_KEY)</span>
          <span className="text-accent-text">[darkey:OPENAI_API_KEY]</span>
        </div>
        <div className={`${mockRowClass} grid-cols-[minmax(0,1fr)_auto]`}>
          <span className="text-muted-foreground">base64(OPENAI_API_KEY)</span>
          <span className="text-accent-text">[darkey:OPENAI_API_KEY]</span>
        </div>
      </div>
    ),
    proxy: (
      <div>
        <div className={`${mockRowClass} grid-cols-[minmax(0,1fr)_auto]`}>
          <span>localhost:7777/openai/v1</span>
          <MockTag tone="muted">HTTP</MockTag>
        </div>
        <div className={`${mockRowClass} grid-cols-[minmax(0,1fr)_auto]`}>
          <span className="text-muted-foreground">{t('marketing.modes.mock.adds')}</span>
          <span className="text-accent-text">Authorization</span>
        </div>
        <div className={`${mockRowClass} grid-cols-[minmax(0,1fr)_auto]`}>
          <span>→ api.openai.com</span>
          <MockTag tone="ok">HTTPS</MockTag>
        </div>
      </div>
    ),
    mcp: (
      <div>
        {(
          [
            ['list_secrets', 'names'],
            ['run_with_secrets', 'command'],
            ['http_request_with_secret', 'request'],
          ] as const
        ).map(([tool, role]) => (
          <div key={tool} className={`${mockRowClass} grid-cols-[minmax(0,1fr)_auto]`}>
            <span>{tool}</span>
            <span className="text-muted-foreground">{t(`marketing.modes.mock.${role}`)}</span>
          </div>
        ))}
      </div>
    ),
  }

  return (
    <section id="modes">
      <SectionHeading
        eyebrow={t('marketing.modes.eyebrow')}
        title={t('marketing.modes.title')}
        subtitle={t('marketing.modes.subtitle')}
        action={
          <Link route="docs.show" routeParams={{ slug: 'cli' }} className={outlineButtonClass}>
            {t('marketing.modes.learnMore')}
          </Link>
        }
      />

      <div className="grid grid-cols-1 min-[901px]:grid-cols-3">
        {MODES.map((key) => (
          <FeatureCard
            key={key}
            title={
              <span className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[15px]">{t(`marketing.modes.${key}.title`)}</span>
                <MockTag tone={key === 'proxy' ? 'accent' : 'muted'}>
                  {t(`marketing.modes.${key}.label`)}
                </MockTag>
              </span>
            }
            body={t(`marketing.modes.${key}.body`)}
            mock={mocks[key]}
          />
        ))}
      </div>
    </section>
  )
}
