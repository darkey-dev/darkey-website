import { inject } from '@adonisjs/core'
import { errors, type HttpContext } from '@adonisjs/core/http'

import DocsService, { DEFAULT_DOC_SLUG } from '#docs/services/docs_service'

@inject()
export default class DocsController {
  constructor(protected docs: DocsService) {}

  async show({ inertia, params, request, i18n }: HttpContext) {
    const [page, navigation] = await Promise.all([
      this.docs.find(i18n.locale, params.slug ?? DEFAULT_DOC_SLUG),
      this.docs.navigation(i18n.locale),
    ])

    if (!page) throw new errors.E_ROUTE_NOT_FOUND([request.method(), request.url()])

    return inertia.render('docs/show', { page, navigation })
  }
}
