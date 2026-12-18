// Every page is public content meant to be indexed, so all of them render on the server.
export const SSR_ROUTES = ['marketing', 'docs', 'core']

export const isSSREnableForPage = (page: string) =>
  SSR_ROUTES.some((prefix) => page.startsWith(prefix))
