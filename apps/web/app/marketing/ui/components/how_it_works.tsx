import { Bot, FolderLock, Vault } from 'lucide-react'

import Container from '#common/ui/components/container'
import { useTranslation } from '#common/ui/hooks/use_translation'
import SectionHeading from '#marketing/ui/components/section_heading'

const STEPS = [
  { key: 'vault', icon: Vault },
  { key: 'projects', icon: FolderLock },
  { key: 'agents', icon: Bot },
] as const

export default function HowItWorks() {
  const { t } = useTranslation()

  return (
    <section id="fonctionnement" className="py-24">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow={t('marketing.how.eyebrow')}
          title={t('marketing.how.title')}
          subtitle={t('marketing.how.subtitle')}
        />

        <ol className="grid gap-5 md:grid-cols-3">
          {STEPS.map(({ key, icon: Icon }, index) => (
            <li
              key={key}
              className="group relative flex flex-col gap-4 rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/50"
            >
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-5" />
                </div>
                <span className="font-mono text-sm text-muted-foreground">0{index + 1}</span>
              </div>
              <h3 className="text-xl font-semibold">{t(`marketing.how.${key}.title`)}</h3>
              <p className="text-muted-foreground">{t(`marketing.how.${key}.body`)}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
