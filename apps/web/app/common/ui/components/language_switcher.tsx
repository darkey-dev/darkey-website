import { router } from '@inertiajs/react'

import { cn } from '@workspace/ui/lib/utils'

import { urlFor } from '~/app/client'
import usePageProps from '#common/ui/hooks/use_page_props'
import { useTranslation } from '#common/ui/hooks/use_translation'

/** Must match `supportedLocales` in config/i18n.ts. */
const LOCALES = ['fr'] as const

/** The EN | FR cell of the top bar: the current locale is highlighted, the others switch to it. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale } = usePageProps<{ locale: string }>()
  const { t, changeLanguage } = useTranslation()

  function switchLocale(code: string) {
    router.post(
      urlFor('locale.switch', { locale: code }),
      {},
      {
        onSuccess: () => changeLanguage(code),
      }
    )
  }

  return (
    <div
      role="group"
      aria-label={t('common.language.switch')}
      className={cn(
        'flex items-center border-l border-border px-4 font-mono text-[13px] text-muted-foreground',
        className
      )}
    >
      {LOCALES.map((code, index) => (
        <span key={code} className="flex items-center">
          {index > 0 && <span className="px-1 text-border">/</span>}
          {code === locale ? (
            <span className="font-semibold text-foreground" aria-current="true">
              {code.toUpperCase()}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => switchLocale(code)}
              aria-label={t(`common.language.${code}`)}
              className="cursor-pointer transition-colors hover:text-foreground"
            >
              {code.toUpperCase()}
            </button>
          )}
        </span>
      ))}
    </div>
  )
}
