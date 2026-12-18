import app from '@adonisjs/core/services/app'
import { defineConfig, formatters, loaders } from '@adonisjs/i18n'

const i18nConfig = defineConfig({
  defaultLocale: 'fr',
  supportedLocales: ['fr'],
  formatter: formatters.icu(),

  /**
   * One fs loader per module: each reads "app/<mod>/resources/lang/<locale>/<mod>.json".
   * Adding a locale = add it to "supportedLocales" and a "<locale>/" folder in every module.
   */
  loaders: [
    loaders.fs({
      location: app.makePath('app/core/resources/lang'),
    }),
    loaders.fs({
      location: app.makePath('app/common/resources/lang'),
    }),
    loaders.fs({
      location: app.makePath('app/marketing/resources/lang'),
    }),
    loaders.fs({
      location: app.makePath('app/docs/resources/lang'),
    }),
  ],
})

export default i18nConfig
