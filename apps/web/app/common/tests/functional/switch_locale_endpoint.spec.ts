import { test } from '@japa/runner'

test.group('Endpoint POST /switch/:locale', () => {
  test('sets the user-locale cookie for a supported locale', async ({ client, assert }) => {
    const response = await client
      .post('/switch/fr')
      .withCsrfToken()
      .header('referer', '/docs')
      .redirects(0)

    response.assertStatus(302)
    assert.equal(response.header('location'), '/docs')
    response.assertCookie('user-locale', 'fr')
  })

  test('ignores an unsupported locale', async ({ client }) => {
    const response = await client
      .post('/switch/xx')
      .withCsrfToken()
      .header('referer', '/')
      .redirects(0)

    response.assertStatus(302)
    response.assertCookie('user-locale', 'fr')
  })

  test('redirects to / without a referer', async ({ client, assert }) => {
    const response = await client.post('/switch/fr').withCsrfToken().redirects(0)

    response.assertStatus(302)
    assert.equal(response.header('location'), '/')
  })
})
