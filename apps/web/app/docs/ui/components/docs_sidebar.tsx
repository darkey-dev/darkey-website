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
    <nav className="flex flex-col gap-7">
      {navigation.map((section) => (
        <div key={section.key} className="flex flex-col">
          <p className="px-4 pb-2 font-mono text-[11px] tracking-[.14em] text-muted-foreground uppercase">
            {t(`docs.sections.${section.key}`)}
          </p>
          <ul className="flex flex-col">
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
                      'block px-4 py-[7px] text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
                      active
                        ? 'bg-soft font-medium text-foreground shadow-[inset_2px_0_0_var(--primary)]'
                        : 'text-muted-foreground hover:text-foreground'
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
