import { TriangleAlert } from 'lucide-react'

import Container from '#common/ui/components/container'
import { useTranslation } from '#common/ui/hooks/use_translation'

export default function ProblemSection() {
  const { t } = useTranslation()

  return (
    <section className="border-y border-border bg-card/40">
      <Container className="grid gap-8 py-16 md:grid-cols-[auto_1fr] md:items-start md:gap-12">
        <div className="flex size-12 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
          <TriangleAlert className="size-6" />
        </div>
        <div className="flex max-w-3xl flex-col gap-3">
          <span className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            {t('marketing.problem.eyebrow')}
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
            {t('marketing.problem.title')}
          </h2>
          <p className="text-pretty text-muted-foreground">{t('marketing.problem.body')}</p>
        </div>
      </Container>
    </section>
  )
}
