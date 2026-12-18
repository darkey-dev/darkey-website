import router from '@adonisjs/core/services/router'

import { controllers } from '#generated/controllers'

const { Docs } = controllers.docs

router.get('/docs', [Docs, 'show']).as('docs.index')
router
  .get('/docs/:slug', [Docs, 'show'])
  .where('slug', /^[a-z0-9-]+$/)
  .as('docs.show')
