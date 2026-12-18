import app from '@adonisjs/core/services/app'
import { test } from '@japa/runner'

import DocsService from '#docs/services/docs_service'

test.group('DocsService', () => {
  test('renders Markdown with heading anchors and a table of contents', async ({ assert }) => {
    const docs = await app.container.make(DocsService)
    const page = await docs.find('fr', 'security')

    assert.exists(page)
    assert.equal(page!.title, 'Sécurité')
    assert.include(page!.html, '<h2 id="modele-de-menaces">')
    assert.deepInclude(page!.headings, {
      id: 'modele-de-menaces',
      text: 'Modèle de menaces',
      depth: 2,
    })
  })

  test('links each page to its neighbours in sidebar order', async ({ assert }) => {
    const docs = await app.container.make(DocsService)
    const page = await docs.find('fr', 'installation')

    assert.equal(page!.prev?.slug, 'introduction')
    assert.equal(page!.next?.slug, 'quickstart')
  })

  test('falls back to the default locale for an untranslated page', async ({ assert }) => {
    const docs = await app.container.make(DocsService)
    const page = await docs.find('xx', 'cli')

    assert.equal(page!.title, 'CLI')
  })

  test('returns null for an unknown slug', async ({ assert }) => {
    const docs = await app.container.make(DocsService)

    assert.isNull(await docs.find('fr', 'nope'))
  })
})
