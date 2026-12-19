import { cn } from '@workspace/ui/lib/utils'

interface ContainerProps {
  className?: string
  children: React.ReactNode
}

/** The page column: centered, framed by 1px borders on both sides. */
export default function Container({ className, children }: ContainerProps) {
  return (
    <div className={cn('mx-auto w-full max-w-[1160px] border-x border-border', className)}>
      {children}
    </div>
  )
}
