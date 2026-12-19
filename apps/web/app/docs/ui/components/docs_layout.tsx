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

import Container from '#common/ui/components/container'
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
      <SiteHeader />

      <div className="sticky top-12 z-30 border-b border-border bg-background lg:hidden">
        <Container className="px-2 py-1.5">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="font-mono text-xs">
                <PanelLeftIcon /> {t('docs.sidebar.open')}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="overflow-y-auto py-6">
              <SheetHeader className="px-4 py-0">
                <SheetTitle>{t('docs.sidebar.title')}</SheetTitle>
              </SheetHeader>
              <DocsSidebar
                navigation={navigation}
                activeSlug={activeSlug}
                onNavigate={() => setOpen(false)}
              />
            </SheetContent>
          </Sheet>
        </Container>
      </div>

      <Container className="flex flex-1">
        <aside className="hidden w-60 shrink-0 border-r border-border lg:block">
          <div className="sticky top-12 max-h-[calc(100svh-3rem)] overflow-y-auto py-8">
            <DocsSidebar navigation={navigation} activeSlug={activeSlug} />
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-5 py-10 sm:px-10 lg:py-12">{children}</main>

        <aside className="hidden w-52 shrink-0 border-l border-border xl:block">
          <div className="sticky top-12 max-h-[calc(100svh-3rem)] overflow-y-auto px-5 py-8">
            {aside}
          </div>
        </aside>
      </Container>

      <SiteFooter />
    </div>
  )
}
