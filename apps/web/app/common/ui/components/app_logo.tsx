import { Link } from '@adonisjs/inertia/react'

import { cn } from '@workspace/ui/lib/utils'

import { useTranslation } from '#common/ui/hooks/use_translation'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8', className)}>
      <defs>
        <linearGradient id="darkey-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F43F5E" />
          <stop offset="1" stopColor="#9F1239" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#darkey-mark)" />
      <circle cx="16" cy="13" r="4.5" fill="#0B0809" />
      <path d="M13.6 15.5h4.8l1.4 9h-7.6z" fill="#0B0809" />
    </svg>
  )
}

export function AppLogo({ className }: { className?: string }) {
  const { t } = useTranslation()

  return (
    <Link
      route="marketing.show"
      prefetch
      className={cn('flex items-center gap-2.5 font-semibold tracking-tight', className)}
    >
      <LogoMark />
      <span className="text-lg">{t('common.brand.name')}</span>
    </Link>
  )
}
