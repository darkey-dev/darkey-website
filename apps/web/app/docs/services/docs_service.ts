import { readFile } from 'node:fs/promises'

import app from '@adonisjs/core/services/app'
import i18nManager from '@adonisjs/i18n/services/main'
import { Marked } from 'marked'

import type { DocHeading, DocLink, DocPage, DocSection } from '#docs/types/docs_service'

/** Sidebar order. Each slug is a Markdown file under resources/content/<locale>/. */
export const DOC_SECTIONS = [
  { key: 'start', slugs: ['introduction', 'installation', 'quickstart'] },
  {
    key: 'guides',
    slugs: [
      'concepts',
      'desktop-app',
      'file-secrets',
      'access-requests',
      'ssh',
      'ai-agents',
      'cli',
      'remote-server',
    ],
  },
  { key: 'operations', slugs: ['security', 'self-hosting', 'api'] },
] as const

export const DEFAULT_DOC_SLUG = 'introduction'

const ALL_SLUGS: string[] = DOC_SECTIONS.flatMap((section) => [...section.slugs])

interface ParsedDoc {
  title: string
  description: string
  html: string
  headings: DocHeading[]
}

// Rendered pages are immutable once built, so production parses each file once.
const cache = new Map<string, ParsedDoc>()

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function stripTags(html: string) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

function slugify(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function parseFrontmatter(source: string) {
  const match = source.match(/^---\n([\s\S]*?)\n---\n?/)
  if (!match) return { meta: {} as Record<string, string>, body: source }

  const meta: Record<string, string> = {}
  for (const line of match[1].split('\n')) {
    const separator = line.indexOf(':')
    if (separator === -1) continue
    meta[line.slice(0, separator).trim()] = line.slice(separator + 1).trim()
  }

  return { meta, body: source.slice(match[0].length) }
}

function render(markdown: string) {
  const headings: DocHeading[] = []
  const usedIds = new Map<string, number>()

  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens)
        if (depth === 1) return `<h1>${inner}</h1>\n`

        const text = stripTags(inner)
        const base = slugify(text) || 'section'
        const seen = usedIds.get(base) ?? 0
        usedIds.set(base, seen + 1)
        const id = seen ? `${base}-${seen}` : base

        if (depth === 2 || depth === 3) headings.push({ id, text, depth })

        return `<h${depth} id="${id}"><a class="heading-anchor" href="#${id}" aria-hidden="true">#</a>${inner}</h${depth}>\n`
      },
      code({ text, lang }) {
        const language = (lang ?? '').trim().split(/\s+/)[0] || 'text'
        return (
          `<div class="code-block"><div class="code-block-header"><span>${escapeHtml(language)}</span>` +
          `<button type="button" class="code-copy" data-copy>Copier</button></div>` +
          `<pre><code class="language-${escapeHtml(language)}">${escapeHtml(text)}</code></pre></div>\n`
        )
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens)
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : ''
        const external = /^https?:\/\//.test(href)
        const target = external ? ' target="_blank" rel="noreferrer"' : ''
        return `<a href="${escapeHtml(href)}"${titleAttr}${target}>${inner}</a>`
      },
    },
  })

  const html = (marked.parse(markdown, { async: false }) as string)
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>')
    .replace(
      /<blockquote>\s*<p>\[!(NOTE|TIP|WARNING)\]\s*/g,
      (_match, kind: string) => `<blockquote class="callout callout-${kind.toLowerCase()}"><p>`
    )

  return { html, headings }
}

export default class DocsService {
  /** Every documented slug, in sidebar order. */
  slugs() {
    return ALL_SLUGS
  }

  async navigation(locale: string): Promise<DocSection[]> {
    return Promise.all(
      DOC_SECTIONS.map(async (section) => ({
        key: section.key,
        pages: await Promise.all(section.slugs.map((slug) => this.link(locale, slug))),
      }))
    )
  }

  async find(locale: string, slug: string): Promise<DocPage | null> {
    const index = ALL_SLUGS.indexOf(slug)
    if (index === -1) return null

    const doc = await this.load(locale, slug)
    const prevSlug = ALL_SLUGS[index - 1]
    const nextSlug = ALL_SLUGS[index + 1]

    return {
      slug,
      ...doc,
      prev: prevSlug ? await this.link(locale, prevSlug) : null,
      next: nextSlug ? await this.link(locale, nextSlug) : null,
    }
  }

  private async link(locale: string, slug: string): Promise<DocLink> {
    const { title } = await this.load(locale, slug)
    return { slug, title }
  }

  private async load(locale: string, slug: string): Promise<ParsedDoc> {
    const key = `${locale}:${slug}`
    const cached = cache.get(key)
    if (cached) return cached

    const source = await this.read(locale, slug)
    const { meta, body } = parseFrontmatter(source)
    const { html, headings } = render(body)
    const doc = { title: meta.title ?? slug, description: meta.description ?? '', html, headings }

    if (app.inProduction) cache.set(key, doc)
    return doc
  }

  /** Falls back to the default locale so a partially translated locale still serves every page. */
  private async read(locale: string, slug: string) {
    const path = (lang: string) => app.makePath('app/docs/resources/content', lang, `${slug}.md`)

    try {
      return await readFile(path(locale), 'utf-8')
    } catch (error) {
      if (locale === i18nManager.defaultLocale) throw error
      return readFile(path(i18nManager.defaultLocale), 'utf-8')
    }
  }
}
