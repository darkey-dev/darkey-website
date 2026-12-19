import { readFile } from 'node:fs/promises'

import app from '@adonisjs/core/services/app'
import type { HttpContext } from '@adonisjs/core/http'

export default class CliInstallController {
  public async handle({ response }: HttpContext) {
    const script = await readFile(app.makePath('app/marketing/resources/install/cli.sh'), 'utf-8')

    response.header('content-type', 'text/x-shellscript; charset=utf-8')
    response.header('cache-control', 'public, max-age=300')
    return response.send(script)
  }
}
