/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/
import router from '@adonisjs/core/services/router'

import { controllers } from '#generated/controllers'

const { CliInstall, Marketing, Robots, Sitemap } = controllers.marketing

router.get('/', [Marketing]).as('marketing.show')
router.get('/robots.txt', [Robots]).as('marketing.robots')
router.get('/sitemap.xml', [Sitemap]).as('marketing.sitemap')
router.get('/cli/install', [CliInstall]).as('marketing.cli_install')
