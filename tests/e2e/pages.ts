/**
 * Opens the pages of the test app and makes sure that they start without a problem.
 *
 * @module
 */
import { test as base, expect, type Page } from '@playwright/test'

/**
 * Paths of all pages of the test app; with `?sent` a form comes from the server with its errors.
 */
export const PATHS = [
  '/',
  '/actions',
  '/application',
  '/articles?page=5',
  '/carousel',
  '/criteria?suche=Fokus&stufe=AA',
  '/documents?page=2',
  '/drafts',
  '/drafts?idle',
  '/editor',
  '/evening',
  '/events',
  '/form',
  '/form?sent',
  '/guide',
  '/guide/zahlen',
  '/instructions',
  '/news',
  '/notifications',
  '/password',
  '/password?sent',
  '/post',
  '/post?older',
  '/post?sent',
  '/progress',
  '/questions',
  '/selection',
  '/selection?sent',
  '/settings',
  '/sign-in',
  '/files',
  '/files?paper=impact',
]

/**
 * Test that fails if the page writes a warning or an error to the console, such as one about HTML
 * from the server that differs from that in the browser.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const problems: string[] = []
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (message) => {
      if (['warning', 'error'].includes(message.type())) problems.push(message.text())
    })
    await use(page)
    expect(problems).toEqual([])
  },
})

/**
 * Window of the test app, through which Nuxt lets tests reach the running app.
 */
interface AppWindow {
  /** Finds the app. The function itself comes with the scripts of the page. */
  useNuxtApp?(): RunningApp
}

/**
 * App that runs in the browser.
 */
interface RunningApp {
  /** Whether the scripts are still taking over the page from the server. */
  isHydrating?: boolean
  /** Router of the app. */
  $router: AppRouter
}

/**
 * Router of the app, as far as the tests use it.
 */
interface AppRouter {
  /** Opens a page. */
  push(path: string): Promise<unknown>
}

/**
 * Waits until the scripts have arrived and the app has taken over the page from the server.
 *
 * @param page - Tab of the browser with the test app.
 */
export async function waitForApp(page: Page): Promise<void> {
  await page.waitForFunction(
    () => (window as unknown as AppWindow).useNuxtApp?.().isHydrating === false,
  )
}

/**
 * Opens a page and waits until its scripts have arrived, as people do who read before they click.
 *
 * @param page - Tab of the browser.
 * @param path - Path of the page.
 */
export async function openPage(page: Page, path: string): Promise<void> {
  await page.goto(path)
  await waitForApp(page)
}

/**
 * Waits until the browser has drawn what has just changed on the page.
 *
 * @param page - Tab of the browser with the test app.
 */
export async function waitForDrawing(page: Page): Promise<void> {
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve))),
  )
}

/**
 * Lets the app itself open a page, as after sending a form, so that nobody follows a link.
 *
 * @param page - Tab of the browser with the running app.
 * @param path - Path of the page.
 */
export async function openByApp(page: Page, path: string): Promise<void> {
  await page.evaluate(async (target) => {
    await (window as unknown as AppWindow).useNuxtApp!().$router.push(target)
  }, path)
}

/**
 * Opens a page whose scripts take their time, as over a slow connection, and waits until people can see it.
 *
 * @param page - Tab of the browser.
 * @param path - Path of the page.
 * @returns A function that lets the scripts arrive and waits until they have taken over the page.
 */
export async function openBeforeScripts(page: Page, path: string): Promise<() => Promise<void>> {
  let deliverScripts: () => void = () => undefined
  const areDelivered = new Promise<void>((resolve) => {
    deliverScripts = resolve
  })
  await page.route('**/_nuxt/*.js', async (route) => {
    await areDelivered
    await route.continue()
  })
  await page.goto(path, { waitUntil: 'commit' })
  await page.locator('footer').waitFor()
  await page.waitForFunction(() =>
    [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].every(
      ({ sheet }) => sheet,
    ),
  )
  return async () => {
    deliverScripts()
    await waitForApp(page)
  }
}
