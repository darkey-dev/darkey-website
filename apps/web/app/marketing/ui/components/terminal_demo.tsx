import { useTranslation } from '#common/ui/hooks/use_translation'

function Prompt({ children }: { children: React.ReactNode }) {
  return (
    <p>
      <span className="text-primary select-none">$ </span>
      {children}
    </p>
  )
}

export default function TerminalDemo() {
  const { t } = useTranslation()

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-[2rem] bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_35%,transparent),transparent)] blur-2xl"
      />
      <div className="relative overflow-hidden rounded-2xl border border-border bg-[#0f0b0c]/95 shadow-2xl shadow-black/60">
        <div className="flex items-center gap-2 border-b border-border bg-card px-4 py-3">
          <span className="size-3 rounded-full bg-primary-deep" />
          <span className="size-3 rounded-full bg-primary/70" />
          <span className="size-3 rounded-full bg-primary-hover/60" />
          <span className="ml-3 font-mono text-xs text-muted-foreground">
            {t('marketing.terminal.title')}
          </span>
        </div>
        <div className="flex flex-col gap-2 p-5 font-mono text-[13px] leading-relaxed sm:text-sm">
          <p className="text-muted-foreground">{t('marketing.terminal.comment')}</p>
          <Prompt>echo $OPENAI_API_KEY</Prompt>
          <p className="h-5" />
          <Prompt>
            darkey run --project mon-projet -- sh -c{' '}
            <span className="text-[#fda4af]">'echo $OPENAI_API_KEY'</span>
          </Prompt>
          <p>
            <span className="rounded bg-primary/15 px-1.5 py-0.5 text-primary-hover">
              [darkey:OPENAI_API_KEY]
            </span>
          </p>
          <Prompt>darkey proxy --project mon-projet</Prompt>
          <p className="text-muted-foreground">
            → localhost:7777/openai <span className="text-primary">⇢</span> api.openai.com
          </p>
        </div>
        <p className="border-t border-border bg-card/60 px-5 py-3 text-xs text-muted-foreground">
          {t('marketing.terminal.masked')}
        </p>
      </div>
    </div>
  )
}
