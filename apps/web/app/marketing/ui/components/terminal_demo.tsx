import { useTranslation } from '#common/ui/hooks/use_translation'

function Prompt({ children }: { children: React.ReactNode }) {
  return (
    <p>
      <span className="text-term-muted select-none">$ </span>
      {children}
    </p>
  )
}

export default function TerminalDemo() {
  const { t } = useTranslation()

  return (
    <div className="flex min-w-0 flex-col bg-term">
      <div className="border-b border-border px-5 py-2 font-mono text-xs text-term-muted">
        {t('marketing.terminal.title')}
      </div>
      <div className="flex flex-1 flex-col gap-2 overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-term-foreground">
        <p className="text-term-muted">{t('marketing.terminal.comment')}</p>
        <Prompt>echo $OPENAI_API_KEY</Prompt>
        <p className="h-5" />
        <Prompt>
          darkey run --project mon-projet -- sh -c{' '}
          <span className="text-term-green">'echo $OPENAI_API_KEY'</span>
        </Prompt>
        <p className="text-term-yellow">[darkey:OPENAI_API_KEY]</p>
        <p className="h-5" />
        <Prompt>darkey proxy --project mon-projet</Prompt>
        <p className="text-term-muted">
          <span className="text-term-blue">localhost:7777/openai</span> → api.openai.com
        </p>
      </div>
      <p className="border-t border-border px-5 py-3 text-xs text-term-muted">
        {t('marketing.terminal.masked')}
      </p>
    </div>
  )
}
