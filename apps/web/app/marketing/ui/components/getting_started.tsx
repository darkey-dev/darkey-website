import { Link } from '@adonisjs/inertia/react'

import { LOCK, PixelArt } from '#common/ui/components/pixel_art'
import { useTranslation } from '#common/ui/hooks/use_translation'
import { eyebrowClass } from '#marketing/ui/components/section_heading'

const CHIPS = ['Rust 2024', 'MIT', 'v0.1']

const RELEASES_URL = 'https://github.com/darkey-dev/darkey-desktop/releases/latest'

const STEPS: { key: 'app' | 'cli' | 'run'; code: readonly string[]; href?: string }[] = [
  {
    key: 'app',
    code: ['github.com/darkey-dev/darkey-desktop/releases'],
    href: RELEASES_URL,
  },
  {
    key: 'cli',
    code: [
      'curl -fsSL https://darkey.juleslofficial.fr/cli/install | bash',
      'npx skills add darkey-dev/darkey-skills --global --all -y',
    ],
  },
  {
    key: 'run',
    code: [
      'darkey login --server https://127.0.0.1:7700 --fingerprint <empreinte>',
      'darkey run --project <id-du-projet> -- python agent.py',
    ],
  },
]

export default function GettingStarted() {
  const { t } = useTranslation()

  return (
    <section
      id="demarrer"
      className="grid grid-cols-1 border-b border-border min-[901px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <div className="flex min-h-[420px] flex-col gap-[18px] overflow-hidden bg-deep px-5 pt-8 min-[901px]:min-h-[560px] min-[901px]:px-10 min-[901px]:pt-10">
        <span className="font-mono text-[11px] leading-none font-medium tracking-[.14em] text-deep-muted uppercase">
          {t('marketing.start.eyebrow')}
        </span>
        <h2 className="text-[clamp(40px,5vw,64px)] leading-[.95] font-medium tracking-[-.045em] text-balance text-deep-foreground">
          {t('marketing.start.title')}
        </h2>
        <p className="max-w-[26em] text-deep-muted">{t('marketing.start.lead')}</p>
        <ul className="flex flex-wrap gap-1.5">
          {CHIPS.map((chip) => (
            <li
              key={chip}
              className="border border-deep-border px-2 py-1.5 font-mono text-[10.5px] leading-none font-medium tracking-[.1em] text-deep-foreground uppercase"
            >
              {chip}
            </li>
          ))}
        </ul>
        <Link
          route="docs.show"
          routeParams={{ slug: 'quickstart' }}
          className="w-max text-sm font-semibold text-deep-foreground underline decoration-deep-border underline-offset-4 hover:decoration-deep-foreground"
        >
          {t('marketing.start.link')} →
        </Link>
        <PixelArt rows={LOCK} className="mx-auto mt-auto -mb-6 block h-auto w-[min(180px,45%)]" />
      </div>

      <ol className="grid min-w-0 grid-rows-[repeat(3,auto)]">
        {STEPS.map(({ key, code, href }, index) => (
          <li key={key} className="grid min-w-0 grid-cols-1 border-b border-border last:border-b-0">
            <div className="flex flex-col gap-2 border-b border-border p-6 max-[900px]:px-5">
              <span className={eyebrowClass}>{String(index + 1).padStart(2, '0')}</span>
              <h3 className="text-[19px] font-medium tracking-[-.01em]">
                {t(`marketing.start.${key}.title`)}
              </h3>
              <p className="text-sm text-muted-foreground">{t(`marketing.start.${key}.body`)}</p>
            </div>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="flex min-w-0 items-center justify-between gap-4 bg-term p-[14px_16px] font-mono text-[12.5px] leading-relaxed text-term-foreground hover:text-accent-text"
              >
                <span className="truncate">{code[0]}</span>
                <span className="shrink-0 text-term-muted">{t('marketing.start.app.cta')} ↗</span>
              </a>
            ) : (
              <pre className="min-w-0 overflow-x-auto bg-term p-[14px_16px] font-mono text-[12.5px] leading-relaxed text-term-foreground">
                {code.map((line) => (
                  <code key={line} className="block">
                    <span className="text-term-muted select-none">$ </span>
                    {line}
                  </code>
                ))}
              </pre>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
