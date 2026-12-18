import { test } from '@japa/runner'

import { DOC_SECTIONS } from '#docs/services/docs_service'

test.group('Docs pages', () => {
  test('GET /docs renders the introduction', async ({ client }) => {
    const response = await client.get('/docs').withInertia()

    response.assertStatus(200)
    response.assertInertiaComponent('docs/show')
    response.assertInertiaPropsContains({ page: { slug: 'introduction' } })
  })

  for (const slug of DOC_SECTIONS.flatMap((section) => section.slugs)) {
    test(`GET /docs/${slug} renders`, async ({ client }) => {
      const response = await client.get(`/docs/${slug}`).withInertia()

      response.assertStatus(200)
      response.assertInertiaPropsContains({ page: { slug } })
    })
  }

  test('GET /docs/<unknown> answers 404', async ({ client }) => {
    const response = await client.get('/docs/nope')

    response.assertStatus(404)
  })
})
