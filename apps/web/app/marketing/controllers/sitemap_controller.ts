import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import { urlFor } from '@adonisjs/core/services/url_builder'

import { appUrl } from '#config/app'
import DocsService from '#docs/services/docs_service'

@inject()
export default class SitemapController {
  constructor(protected docs: DocsService) {}

  public async handle({ response }: HttpContext) {
    const entry = (loc: string, priority: string) =>
      `  <url><loc>${loc}</loc><changefreq>weekly</changefreq><priority>${priority}</priority></url>`

    const urls = [
      entry(urlFor('marketing.show', {}, { prefixUrl: appUrl }), '1.0'),
      ...this.docs
        .slugs()
        .map((slug) => entry(urlFor('docs.show', { slug }, { prefixUrl: appUrl }), '0.8')),
    ]

    response.header('content-type', 'application/xml; charset=utf-8')
    return response.send(
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls,
        '</urlset>',
        '',
      ].join('\n')
    )
  }
}
