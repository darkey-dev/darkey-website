import React from 'react'

import SiteFooter from '#common/ui/components/site_footer'
import SiteHeader from '#common/ui/components/site_header'

export interface MarketingLayoutProps extends React.PropsWithChildren {}

export default function MarketingLayout({ children }: MarketingLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full flex-1">{children}</main>

      <SiteFooter />
    </div>
  )
}
