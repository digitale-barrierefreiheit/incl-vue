/**
 * Pages that a server sends, before and after their scripts have taken them over.
 *
 * @module
 */
import { onTestFinished } from 'vitest'
import { createSSRApp, type App, type Plugin } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { dbfComponents } from '../plugin.ts'
import { defineExample } from './examples.ts'

/**
 * Page as it stands in the browser.
 */
export interface ServerPage {
  /** Element around the page. */
  container: HTMLElement
  /** Lets the scripts take over the page, as soon as they have arrived. */
  start: () => void
}

/**
 * Renders a page as a server does, which has no window.
 *
 * @param app - App that shows the page.
 * @returns The HTML.
 */
async function renderOnServer(app: App): Promise<string> {
  const { window: browserWindow } = globalThis
  Object.assign(globalThis, { window: undefined })
  try {
    return await renderToString(app)
  } finally {
    Object.assign(globalThis, { window: browserWindow })
  }
}

/**
 * Opens a page with the HTML of the server, before its scripts have arrived. The page leaves the
 * browser after its test.
 *
 * @param template - Template of the page.
 * @param state - Values and functions that the template uses on the server and in the browser.
 * @param plugins - Other plugins of the app, such as a router.
 * @returns The page.
 */
export async function openServerPage(
  template: string,
  state?: Record<string, unknown>,
  plugins: Plugin[] = [],
): Promise<ServerPage> {
  const page = defineExample(template, state)
  /**
   * Creates the app, the same on the server and in the browser.
   *
   * @returns The app with its plugins.
   */
  const createPage = (): App =>
    [dbfComponents, ...plugins].reduce((app, plugin) => app.use(plugin), createSSRApp(page))
  const container = document.createElement('div')
  container.innerHTML = await renderOnServer(createPage())
  document.body.append(container)
  const app = createPage()
  onTestFinished(() => {
    app.unmount()
    container.remove()
  })
  return { container, start: () => app.mount(container) }
}
