import { Link } from '@adonisjs/inertia/react'

import { cn } from '@workspace/ui/lib/utils'

import { useTranslation } from '#common/ui/hooks/use_translation'
import type { DocSection } from '#docs/types/docs_service'

interface DocsSidebarProps {
  navigation: DocSection[]
  activeSlug: string
  onNavigate?: () => void
}

export default function DocsSidebar({ navigation, activeSlug, onNavigate }: DocsSidebarProps) {
  const { t } = useTranslation()

  return (
    <nav className="flex flex-col gap-7 text-sm">
      {navigation.map((section) => (
        <div key={section.key} className="flex flex-col gap-2">
          <p className="px-3 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            {t(`docs.sections.${section.key}`)}
          </p>
          <ul className="flex flex-col gap-0.5">
            {section.pages.map((page) => {
              const active = page.slug === activeSlug
              return (
                <li key={page.slug}>
                  <Link
                    route="docs.show"
                    routeParams={{ slug: page.slug }}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'block rounded-lg border-l-2 border-transparent px-3 py-1.5 transition-colors hover:bg-accent hover:text-foreground',
                      active
                        ? 'border-primary bg-primary/10 font-medium text-foreground'
                        : 'text-muted-foreground'
                    )}
                  >
                    {page.title}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
