import { useTranslation } from '#common/ui/hooks/use_translation'
import { eyebrowClass } from '#marketing/ui/components/section_heading'
import TerminalDemo from '#marketing/ui/components/terminal_demo'

export default function ProblemSection() {
  const { t } = useTranslation()

  return (
    <section className="grid grid-cols-1 border-b border-border min-[901px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex flex-col gap-4 border-b border-border px-5 py-12 min-[901px]:border-r min-[901px]:border-b-0 min-[901px]:px-12 min-[901px]:py-16">
        <span className={eyebrowClass}>{t('marketing.problem.eyebrow')}</span>
        <h2 className="text-[clamp(26px,3vw,36px)] leading-[1.1] font-medium tracking-[-.03em] text-balance">
          {t('marketing.problem.title')}
        </h2>
        <p className="text-pretty text-muted-foreground">{t('marketing.problem.body')}</p>
      </div>
      <TerminalDemo />
    </section>
  )
}
