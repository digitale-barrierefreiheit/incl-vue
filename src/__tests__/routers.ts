/**
 * Routers for the apps of the tests.
 *
 * @module
 */
import { createMemoryHistory, createRouter, type Router } from 'vue-router'

/**
 * Creates the router of an app that has already opened a page.
 *
 * @param address - Path of the page, with or without a query and a hash.
 * @returns The router.
 */
export async function openRouter(address: string): Promise<Router> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:page(.*)', component: { render: () => null } }],
  })
  await router.push(address)
  return router
}
