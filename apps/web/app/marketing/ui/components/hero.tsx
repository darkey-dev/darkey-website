import { useEffect, useRef, useState } from 'react'
import { Link } from '@adonisjs/inertia/react'

import { LogoMark } from '#common/ui/components/app_logo'
import { KEY, PixelArt } from '#common/ui/components/pixel_art'
import { DESKTOP_DOWNLOAD_URL } from '#common/ui/config/navigation.config'
import usePageProps from '#common/ui/hooks/use_page_props'
import { useTranslation } from '#common/ui/hooks/use_translation'
import {
  eyebrowClass,
  outlineButtonClass,
  primaryButtonClass,
} from '#marketing/ui/components/section_heading'

const INSTALL_COMMAND = 'cargo install --git https://github.com/darkey-dev/darkey-cli.git'
const COPIED_RESET_MS = 1600

const POINTS = [
  { key: 'local', sub: '127.0.0.1 · Docker' },
  { key: 'pq', sub: 'X25519MLKEM768' },
  { key: 'audit', sub: 'GET /v1/audit' },
  { key: 'oss', sub: 'Rust · Tauri 2' },
] as const

export default function Hero() {
  const { t } = useTranslation()
  const { githubUrl } = usePageProps<{ githubUrl: string }>()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), COPIED_RESET_MS)
    } catch {
      // Clipboard unavailable: the command stays selectable on the page.
    }
  }

  return (
    <>
      <section className="grid grid-cols-1 gap-7 px-5 pt-16 pb-10 min-[901px]:px-12 min-[901px]:pt-24">
        <span className="inline-flex w-max max-w-full items-center gap-2.5 border border-border bg-card py-1.5 pr-3 pl-1.5 text-[13px]">
          <span className="grid size-[22px] shrink-0 place-items-center bg-soft">
            <LogoMark className="h-[13px] w-3" />
          </span>
          <b className={eyebrowClass}>{t('marketing.hero.badge')}</b>
          <span className="text-muted-foreground">{t('marketing.hero.release')}</span>
        </span>

        <h1 className="text-[clamp(40px,6.8vw,78px)] leading-[.98] font-medium tracking-[-.045em]">
          {t('marketing.hero.titleStart')}
          <em className="block text-accent-text not-italic">
            {t('marketing.hero.titleHighlight')}
            <PixelArt
              rows={KEY}
              className="ml-[.3em] inline-block h-[.5em] w-[1.5em] align-[.05em]"
            />
          </em>
        </h1>

        <div className="flex flex-wrap items-end justify-between gap-8">
          <p className="max-w-[33em] text-lg leading-[1.65] text-pretty text-muted-foreground">
            {t('marketing.hero.subtitle')}
          </p>
          <div className="grid min-w-0 gap-3">
            <div className="flex flex-wrap gap-2.5">
              <a
                href={DESKTOP_DOWNLOAD_URL}
                target="_blank"
                rel="noreferrer"
                className={primaryButtonClass}
              >
                {t('marketing.hero.ctaDownload')}
              </a>
              <Link route="docs.index" className={outlineButtonClass}>
                {t('marketing.hero.ctaDocs')}
              </Link>
              <a href={githubUrl} target="_blank" rel="noreferrer" className={outlineButtonClass}>
                {t('marketing.hero.ctaGithub')}
              </a>
            </div>
            <div className="mt-1 flex min-w-0 items-center gap-3.5 font-mono text-[13px] leading-none text-muted-foreground">
              <span aria-hidden="true">$</span>
              <code
                className="min-w-0 truncate text-foreground"
                title={INSTALL_COMMAND}
                aria-label={t('marketing.hero.installLabel')}
              >
                {INSTALL_COMMAND}
              </code>
              <button
                type="button"
                onClick={copy}
                aria-live="polite"
                className="shrink-0 cursor-pointer border border-border bg-card px-2 py-1.5 text-[11px] leading-none font-medium tracking-[.08em] uppercase transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {copied ? t('marketing.hero.copied') : t('marketing.hero.copy')}
              </button>
            </div>
          </div>
        </div>
      </section>

      <ul className="grid grid-cols-2 border-y border-border min-[901px]:grid-cols-4">
        {POINTS.map(({ key, sub }, index) => (
          <li
            key={key}
            className="flex min-w-0 flex-col gap-1.5 border-border px-5 py-[22px] max-[900px]:nth-[-n+2]:border-b max-[900px]:odd:border-r min-[901px]:border-r min-[901px]:px-6 min-[901px]:last:border-r-0"
          >
            <span className={eyebrowClass}>{String(index + 1).padStart(2, '0')}</span>
            <h3 className="text-[19px] font-medium tracking-[-.02em] min-[901px]:text-[21px]">
              {t(`marketing.hero.points.${key}`)}
            </h3>
            <span className="truncate font-mono text-xs leading-[1.4] text-muted-foreground">
              {sub}
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
