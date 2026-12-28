/**
 * Toolbars above a text for the tests of how both share the window. jsdom draws nothing, so their places are given.
 *
 * @module
 */
import { onTestFinished } from 'vitest'

/**
 * Parts of an editor on a page.
 */
export interface DrawnBar {
  /** Part of the page around everything. */
  part: HTMLElement
  /** Element around toolbar and text. */
  box: HTMLElement
  /** The toolbar. */
  bar: HTMLElement
}

/**
 * Puts a toolbar on the page and takes it away after the test.
 *
 * @param height - Its height in pixels.
 * @param style - Its style, such as the distance at which it stays at the upper edge of the window.
 * @returns The toolbar with what stands around it.
 */
export function drawBar(height: number, style = ''): DrawnBar {
  const part = document.createElement('main')
  part.innerHTML = `<div class="rich-text-editor"><div class="toolbar" style="${style}"><button>Fett</button></div></div>`
  document.body.append(part)
  onTestFinished(() => part.remove())
  const box = part.querySelector<HTMLElement>('.rich-text-editor')!
  const bar = part.querySelector<HTMLElement>('.toolbar')!
  Object.defineProperty(bar, 'offsetHeight', { value: height, configurable: true })
  return { part, box, bar }
}
