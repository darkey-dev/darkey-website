import { useEffect, useRef } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { router } from '@inertiajs/react'
import { ArrowLeft, ArrowRight, Info } from 'lucide-react'

import { cn } from '@workspace/ui/lib/utils'

import Seo from '#common/ui/components/seo'
import usePageProps from '#common/ui/hooks/use_page_props'
import { useTranslation } from '#common/ui/hooks/use_translation'
import DocsLayout from '#docs/ui/components/docs_layout'
import type { DocPage, DocSection } from '#docs/types/docs_service'

interface DocsShowProps {
  page: DocPage
  navigation: DocSection[]
}

export default function DocsShow({ page, navigation }: DocsShowProps) {
  const { t } = useTranslation()
  const { githubUrl, locale } = usePageProps<{ githubUrl: string; locale: string }>()
  const contentRef = useRef<HTMLDivElement>(null)

  // Copy buttons come from the server-rendered Markdown; they are labelled once React runs.
  useEffect(() => {
    contentRef.current?.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
      button.textContent = t('docs.code.copy')
    })
  }, [page.slug, t])

  function onContentClick(event: React.MouseEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement

    const copyButton = target.closest<HTMLButtonElement>('[data-copy]')
    if (copyButton) {
      const code = copyButton.closest('.code-block')?.querySelector('code')?.textContent ?? ''
      void navigator.clipboard?.writeText(code).then(() => {
        copyButton.textContent = t('docs.code.copied')
        setTimeout(() => (copyButton.textContent = t('docs.code.copy')), 1500)
      })
      return
    }

    // Links inside the Markdown are plain anchors; same-site ones go through Inertia.
    const anchor = target.closest('a')
    const href = anchor?.getAttribute('href')
    if (
      anchor &&
      href?.startsWith('/') &&
      !anchor.target &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey
    ) {
      event.preventDefault()
      router.visit(href)
    }
  }

  const toc = page.headings.length > 0 && (
    <div className="flex flex-col gap-3 text-[13px]">
      <p className="font-mono text-[11px] tracking-[.14em] text-muted-foreground uppercase">
        {t('docs.toc.title')}
      </p>
      <ul className="flex flex-col gap-2 border-l border-border">
        {page.headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className={cn(
                '-ml-px block border-l border-transparent text-muted-foreground transition-colors hover:border-primary hover:text-foreground',
                heading.depth === 2 ? 'pl-3' : 'pl-6'
              )}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )

  return (
    <DocsLayout navigation={navigation} activeSlug={page.slug} aside={toc}>
      <Seo title={`${page.title} · ${t('docs.meta.titleSuffix')}`} description={page.description} />

      <article className="mx-auto max-w-3xl">
        <header className="mb-8 border-b border-border pb-8">
          <h1 className="text-[clamp(32px,4vw,44px)] leading-[1.05] font-medium tracking-[-.035em]">
            {page.title}
          </h1>
          {page.description && (
            <p className="mt-3 text-lg text-muted-foreground">{page.description}</p>
          )}
        </header>

        {page.slug === 'introduction' && (
          <p className="mb-8 flex gap-3 border border-border bg-card p-4 text-sm text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-accent-text" />
            {t('docs.status')}
          </p>
        )}

        <div
          ref={contentRef}
          className="docs-prose"
          onClick={onContentClick}
          dangerouslySetInnerHTML={{ __html: page.html }}
        />

        <div className="mt-12 flex flex-col gap-6 border-t border-border pt-8">
          <a
            href={`${githubUrl}/darkey-website/blob/main/apps/web/app/docs/resources/content/${locale}/${page.slug}.md`}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            {t('docs.editOnGithub')}
          </a>

          <nav className="grid gap-px border border-border bg-border sm:grid-cols-2">
            {page.prev ? (
              <Link
                route="docs.show"
                routeParams={{ slug: page.prev.slug }}
                className="group flex flex-col gap-1 bg-background p-4 transition-colors hover:bg-soft"
              >
                <span className="flex items-center gap-1 font-mono text-[11px] tracking-[.1em] text-muted-foreground uppercase">
                  <ArrowLeft className="size-3" /> {t('docs.pager.previous')}
                </span>
                <span className="font-medium group-hover:text-accent-text">{page.prev.title}</span>
              </Link>
            ) : (
              <span className="bg-background max-sm:hidden" />
            )}
            {page.next ? (
              <Link
                route="docs.show"
                routeParams={{ slug: page.next.slug }}
                className="group flex flex-col items-end gap-1 bg-background p-4 text-right transition-colors hover:bg-soft sm:col-start-2"
              >
                <span className="flex items-center gap-1 font-mono text-[11px] tracking-[.1em] text-muted-foreground uppercase">
                  {t('docs.pager.next')} <ArrowRight className="size-3" />
                </span>
                <span className="font-medium group-hover:text-accent-text">{page.next.title}</span>
              </Link>
            ) : (
              <span className="bg-background max-sm:hidden" />
            )}
          </nav>
        </div>
      </article>
    </DocsLayout>
  )
}
