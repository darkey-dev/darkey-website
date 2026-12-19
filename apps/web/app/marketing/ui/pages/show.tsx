import Seo from '#common/ui/components/seo'
import { useTranslation } from '#common/ui/hooks/use_translation'
import AccessModes from '#marketing/ui/components/access_modes'
import DeploySection from '#marketing/ui/components/deploy_section'
import GettingStarted from '#marketing/ui/components/getting_started'
import Hero from '#marketing/ui/components/hero'
import HowItWorks from '#marketing/ui/components/how_it_works'
import MarketingLayout from '#marketing/ui/components/marketing_layout'
import OpenSourceCta from '#marketing/ui/components/open_source_cta'
import ProblemSection from '#marketing/ui/components/problem_section'
import SecuritySection from '#marketing/ui/components/security_section'

export default function MarketingShow() {
  const { t } = useTranslation()

  return (
    <MarketingLayout>
      <Seo title={t('marketing.seo.title')} description={t('marketing.seo.description')} />
      <Hero />
      <ProblemSection />
      <HowItWorks />
      <AccessModes />
      <SecuritySection />
      <DeploySection />
      <GettingStarted />
      <OpenSourceCta />
    </MarketingLayout>
  )
}
