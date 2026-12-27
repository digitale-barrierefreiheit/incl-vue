/**
 * Checks the link past the options of a selection list with a box.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { createRouter, createWebHashHistory, type Router } from 'vue-router'
import { mountExample } from '../../__tests__/examples.ts'
import { openRouter } from '../../__tests__/routers.ts'
import { describeLanguages, find, writeLanguages } from './shown-list.ts'

describe('the link past a selection list', () => {
  /**
   * Follows the link in an app with a router.
   *
   * @param router - Router of the app.
   * @returns Whether the browser itself goes to the end of the list.
   */
  function followLink(router: Router): boolean {
    mountExample(writeLanguages('scrolls'), describeLanguages(), [router])
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    return find('.selection-list-skip').dispatchEvent(click)
  }

  it('leaves the way to the browser', async () => {
    expect(followLink(await openRouter('/'))).toBe(true)
  })

  it('moves the focus itself where the router needs the address behind the `#`', () => {
    const router = createRouter({
      history: createWebHashHistory(),
      routes: [{ path: '/:page(.*)', component: { render: () => null } }],
    })
    expect(followLink(router)).toBe(false)
    expect(document.activeElement).toBe(find('[role="status"]'))
  })
})
