import { cn } from '@workspace/ui/lib/utils'

interface SectionHeadingProps {
  eyebrow: string
  title: string
  subtitle?: string
  /** Right-hand action, usually a link to the matching docs page. */
  action?: React.ReactNode
  className?: string
}

export const eyebrowClass =
  'font-mono text-[11px] leading-none font-medium tracking-[.14em] text-accent-text uppercase'

export const outlineButtonClass =
  'inline-flex w-max items-center gap-2.5 border border-border bg-card px-[18px] py-3.5 text-sm leading-none font-semibold transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export const primaryButtonClass =
  'inline-flex w-max items-center gap-2.5 border border-primary bg-primary px-[18px] py-3.5 text-sm leading-none font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground'

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 items-end gap-6 border-b border-border px-5 pt-16 pb-8 min-[901px]:grid-cols-[minmax(0,1fr)_auto] min-[901px]:px-12 min-[901px]:pt-[88px] min-[901px]:pb-12',
        className
      )}
    >
      <div>
        <span className={eyebrowClass}>{eyebrow}</span>
        <h2 className="mt-4 max-w-[15em] text-[clamp(32px,4.4vw,52px)] leading-[1.04] font-medium tracking-[-.035em] text-balance">
          {title}
        </h2>
        {subtitle && <p className="mt-4 max-w-[36em] text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
