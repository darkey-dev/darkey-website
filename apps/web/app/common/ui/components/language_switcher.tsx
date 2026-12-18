import { Globe } from 'lucide-react'
import { router } from '@inertiajs/react'

import { urlFor } from '~/app/client'
import usePageProps from '#common/ui/hooks/use_page_props'
import { useTranslation } from '#common/ui/hooks/use_translation'

import { Button } from '@workspace/ui/components/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu'

/** Must match `supportedLocales` in config/i18n.ts. */
const LOCALES = ['fr'] as const

/** Renders nothing while a single locale is supported. */
export function LanguageSwitcher() {
  const { locale } = usePageProps<{ locale: string }>()
  const { t, changeLanguage } = useTranslation()

  if (LOCALES.length < 2) return null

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
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Globe className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">{t('common.language.switch')}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {LOCALES.map((code) => (
          <DropdownMenuItem
            key={code}
            onClick={() => switchLocale(code)}
            className={locale === code ? 'font-semibold' : ''}
          >
            {t(`common.language.${code}`)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
