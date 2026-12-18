import React, { useState } from 'react'
import { PanelLeftIcon } from 'lucide-react'

import { Button } from '@workspace/ui/components/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@workspace/ui/components/sheet'

import SiteFooter from '#common/ui/components/site_footer'
import SiteHeader from '#common/ui/components/site_header'
import { useTranslation } from '#common/ui/hooks/use_translation'
import DocsSidebar from '#docs/ui/components/docs_sidebar'
import type { DocSection } from '#docs/types/docs_service'

export interface DocsLayoutProps extends React.PropsWithChildren {
  navigation: DocSection[]
  activeSlug: string
  /** Right rail (table of contents), shown on wide screens only. */
  aside?: React.ReactNode
}

export default function DocsLayout({ navigation, activeSlug, aside, children }: DocsLayoutProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader fluid />

      <div className="sticky top-16 z-30 border-b border-border bg-background/90 px-4 py-2 backdrop-blur lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm">
              <PanelLeftIcon /> {t('docs.sidebar.open')}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="overflow-y-auto p-6">
            <SheetHeader className="p-0">
              <SheetTitle>{t('docs.sidebar.title')}</SheetTitle>
            </SheetHeader>
            <DocsSidebar
              navigation={navigation}
              activeSlug={activeSlug}
              onNavigate={() => setOpen(false)}
            />
          </SheetContent>
        </Sheet>
      </div>

      <div className="mx-auto grid w-full max-w-[90rem] flex-1 grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:px-8 xl:grid-cols-[15rem_minmax(0,1fr)_13rem]">
        <aside className="hidden lg:block">
          <div className="sticky top-16 max-h-[calc(100svh-4rem)] overflow-y-auto py-10 pr-2">
            <DocsSidebar navigation={navigation} activeSlug={activeSlug} />
          </div>
        </aside>

        <main className="min-w-0 py-10">{children}</main>

        <aside className="hidden xl:block">
          <div className="sticky top-16 max-h-[calc(100svh-4rem)] overflow-y-auto py-10">
            {aside}
          </div>
        </aside>
      </div>

      <SiteFooter />
    </div>
  )
}
