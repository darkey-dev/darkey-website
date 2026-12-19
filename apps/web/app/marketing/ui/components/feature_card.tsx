import { cn } from '@workspace/ui/lib/utils'

interface FeatureCardProps {
  title: React.ReactNode
  body?: React.ReactNode
  /** A small mono table or log that shows the feature at work. */
  mock?: React.ReactNode
  className?: string
}

/** One cell of a 3-column feature row; the grid draws the borders between cells. */
export default function FeatureCard({ title, body, mock, className }: FeatureCardProps) {
  return (
    <article
      className={cn(
        'flex min-w-0 flex-col gap-[22px] border-b border-border px-5 pt-[26px] pb-7 min-[901px]:border-r min-[901px]:px-[26px] min-[901px]:nth-[3n]:border-r-0',
        className
      )}
    >
      <div className="flex flex-col gap-2">
        <h3 className="text-[15.5px] leading-[1.55] font-semibold text-foreground">{title}</h3>
        {body && <p className="text-[15px] leading-[1.6] text-muted-foreground">{body}</p>}
      </div>
      {mock && (
        <div
          aria-hidden="true"
          className="mt-auto min-w-0 font-mono text-xs leading-normal text-foreground"
        >
          {mock}
        </div>
      )}
    </article>
  )
}

/** A row of the mono mocks: cells separated by a hairline. */
export const mockRowClass =
  'grid items-center gap-3 border-b border-border py-[5px] whitespace-nowrap last:border-b-0 [&>span]:truncate'

const TAGS = {
  ok: 'text-ok',
  accent: 'text-accent-text',
  warn: 'text-warn',
  bad: 'text-bad',
  muted: 'text-muted-foreground',
} as const

export function MockTag({
  tone,
  children,
}: {
  tone: keyof typeof TAGS
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        'border border-current px-1.5 py-1 text-center text-[10px] leading-none font-semibold tracking-[.1em] uppercase',
        TAGS[tone]
      )}
    >
      {children}
    </span>
  )
}
