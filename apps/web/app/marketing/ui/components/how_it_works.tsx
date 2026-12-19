import { useTranslation } from '#common/ui/hooks/use_translation'
import FeatureCard, { MockTag, mockRowClass } from '#marketing/ui/components/feature_card'
import SectionHeading from '#marketing/ui/components/section_heading'

const SECRETS = [
  ['OPENAI_API_KEY', 'mon-projet'],
  ['ANTHROPIC_API_KEY', 'mon-projet'],
  ['STRIPE_SECRET_KEY', 'client-a'],
] as const

const ACCESSES = [
  { at: '09:41:02', allowed: true, who: 'claude', secret: 'OPENAI_API_KEY' },
  { at: '09:41:07', allowed: true, who: 'ci', secret: 'STRIPE_SECRET_KEY' },
  { at: '09:42:15', allowed: false, who: 'cursor', secret: 'STRIPE_SECRET_KEY' },
] as const

export default function HowItWorks() {
  const { t } = useTranslation()

  const chain = [
    t('marketing.how.mock.password'),
    'Argon2id → KEK',
    t('marketing.how.mock.master'),
    t('marketing.how.mock.project'),
    t('marketing.how.mock.values'),
  ]

  return (
    <section id="fonctionnement">
      <SectionHeading
        eyebrow={t('marketing.how.eyebrow')}
        title={t('marketing.how.title')}
        subtitle={t('marketing.how.subtitle')}
      />

      <div className="grid grid-cols-1 min-[901px]:grid-cols-3">
        <FeatureCard
          title={t('marketing.how.vault.title')}
          body={t('marketing.how.vault.body')}
          mock={
            <div>
              {chain.map((step, index) => (
                <div key={step} className={`${mockRowClass} grid-cols-[2ch_minmax(0,1fr)]`}>
                  <span className="text-accent-text">{index === 0 ? '·' : '↓'}</span>
                  <span className={index === chain.length - 1 ? 'text-accent-text' : undefined}>
                    {step}
                  </span>
                </div>
              ))}
            </div>
          }
        />
        <FeatureCard
          title={t('marketing.how.projects.title')}
          body={t('marketing.how.projects.body')}
          mock={
            <div>
              <div className={`${mockRowClass} grid-cols-[minmax(0,1fr)_auto]`}>
                <span className="text-muted-foreground">{t('marketing.how.mock.secret')}</span>
                <span className="text-muted-foreground">{t('marketing.how.mock.projectCol')}</span>
              </div>
              {SECRETS.map(([name, project]) => (
                <div key={name} className={`${mockRowClass} grid-cols-[minmax(0,1fr)_auto]`}>
                  <span>{name}</span>
                  <span className="text-accent-text">{project}</span>
                </div>
              ))}
              <div className={`${mockRowClass} grid-cols-[minmax(0,1fr)_auto]`}>
                <span className="text-muted-foreground">POST /v1/projects/{'{id}'}/rotate</span>
                <MockTag tone="muted">DEK</MockTag>
              </div>
            </div>
          }
        />
        <FeatureCard
          title={t('marketing.how.agents.title')}
          body={t('marketing.how.agents.body')}
          mock={
            <div>
              {ACCESSES.map((line) => (
                <div
                  key={line.at}
                  className={`${mockRowClass} grid-cols-[auto_6.4em_minmax(0,1fr)]`}
                >
                  <span className="text-muted-foreground">{line.at}</span>
                  <MockTag tone={line.allowed ? 'ok' : 'bad'}>
                    {line.allowed
                      ? t('marketing.how.mock.allowed')
                      : t('marketing.how.mock.denied')}
                  </MockTag>
                  <span>
                    {line.who} <span className="text-muted-foreground">·</span> {line.secret}
                  </span>
                </div>
              ))}
            </div>
          }
        />
      </div>
    </section>
  )
}
