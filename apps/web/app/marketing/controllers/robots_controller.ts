import type { HttpContext } from '@adonisjs/core/http'
import { urlFor } from '@adonisjs/core/services/url_builder'

import { appUrl } from '#config/app'

export default class RobotsController {
  public async handle({ response }: HttpContext) {
    const lines = [
      'User-agent: *',
      'Allow: /',
      '',
      `Sitemap: ${urlFor('marketing.sitemap', {}, { prefixUrl: appUrl })}`,
    ]

    response.header('content-type', 'text/plain; charset=utf-8')
    return response.send(`${lines.join('\n')}\n`)
  }
}
