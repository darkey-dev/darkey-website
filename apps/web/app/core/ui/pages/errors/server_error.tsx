import { Head, router } from '@inertiajs/react'

import { Button } from '@workspace/ui/components/button'

import { LogoMark } from '#common/ui/components/app_logo'
import { useTranslation } from '#common/ui/hooks/use_translation'

export default function ServerError() {
  const { t } = useTranslation()

  return (
    <>
      <Head title={t('core.errors.serverError.title')} />
      <div className="flex min-h-svh flex-col items-center justify-center gap-3 px-6 text-center">
        <LogoMark className="mb-4 size-12" />
        <h1 className="text-7xl font-bold tracking-tight text-primary">500</h1>
        <p className="text-xl font-semibold">{t('core.errors.serverError.title')}</p>
        <p className="max-w-md text-muted-foreground">{t('core.errors.serverError.description')}</p>
        <div className="mt-6 flex gap-3">
          <Button variant="outline" onClick={() => window.history.back()}>
            {t('core.errors.serverError.back')}
          </Button>
          <Button onClick={() => router.visit('/')}>{t('core.errors.serverError.home')}</Button>
        </div>
      </div>
    </>
  )
}
