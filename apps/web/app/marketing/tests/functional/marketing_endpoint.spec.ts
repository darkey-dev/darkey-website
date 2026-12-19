import { test } from '@japa/runner'

test.group('Marketing pages', () => {
  test('GET / renders the landing page', async ({ client }) => {
    const response = await client.get('/').withInertia()

    response.assertStatus(200)
    response.assertInertiaComponent('marketing/show')
  })

  test('GET / is server-rendered in French', async ({ client, assert }) => {
    const response = await client.get('/')

    response.assertStatus(200)
    assert.include(response.text(), 'lang="fr"')
    assert.include(response.text(), 'jamais affichés en clair.')
  })

  test('GET /robots.txt points to the sitemap', async ({ client, assert }) => {
    const response = await client.get('/robots.txt')

    response.assertStatus(200)
    assert.match(response.text(), /Sitemap: .*\/sitemap\.xml/)
  })

  test('GET /sitemap.xml lists the landing and every docs page', async ({ client, assert }) => {
    const response = await client.get('/sitemap.xml')

    response.assertStatus(200)
    assert.include(response.text(), '/docs/installation</loc>')
    assert.include(response.text(), '/docs/self-hosting</loc>')
  })

  test('GET /cli/install serves the CLI install script', async ({ client, assert }) => {
    const response = await client.get('/cli/install')

    response.assertStatus(200)
    assert.include(response.header('content-type'), 'text/x-shellscript')
    assert.match(response.text(), /^#!\/bin\/sh/)
    assert.include(response.text(), 'darkey-dev/darkey-cli')
  })
})
