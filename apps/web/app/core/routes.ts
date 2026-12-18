import router from '@adonisjs/core/services/router'

import { middleware } from '#start/kernel'

router
  .post('/switch/:locale', () => {})
  .use(middleware.switchLocale())
  .as('locale.switch')
