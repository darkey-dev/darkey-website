import { cn } from '@workspace/ui/lib/utils'

interface SectionHeadingProps {
  eyebrow: string
  title: string
  subtitle?: string
  className?: string
}

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn('mx-auto flex max-w-2xl flex-col items-center gap-4 text-center', className)}
    >
      <span className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
        {eyebrow}
      </span>
      <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {subtitle && <p className="text-lg text-pretty text-muted-foreground">{subtitle}</p>}
    </div>
  )
}
