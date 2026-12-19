import { Link } from '@adonisjs/inertia/react'

import { cn } from '@workspace/ui/lib/utils'

import { LOCK, PixelArt } from '#common/ui/components/pixel_art'
import { useTranslation } from '#common/ui/hooks/use_translation'

export function LogoMark({ className }: { className?: string }) {
  return <PixelArt rows={LOCK} className={cn('h-[19.5px] w-[18px]', className)} />
}

export function AppLogo({ className }: { className?: string }) {
  const { t } = useTranslation()

  return (
    <Link
      route="marketing.show"
      prefetch
      className={cn('flex items-center gap-2 text-[15px] font-semibold text-foreground', className)}
    >
      <LogoMark />
      {t('common.brand.name')}
    </Link>
  )
}
