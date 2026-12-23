/**
 * Parts of Tabs on the page.
 *
 * @module
 */

/**
 * Elements of which Tabs consist.
 */
export interface TabsParts {
  /** Element around everything else. */
  frame: HTMLElement
  /** List of the names. */
  list: HTMLElement
  /** Names of the sections, in their order. */
  names: HTMLElement[]
  /** The sections. */
  sections: HTMLElement[]
}

/**
 * Finds the parts of Tabs.
 *
 * @param frame - Element around everything else.
 * @returns The parts as they stand on the page now.
 */
export function findParts(frame: HTMLElement): TabsParts {
  return {
    frame,
    list: frame.querySelector<HTMLElement>('.tabs-list')!,
    names: [...frame.querySelectorAll<HTMLElement>('.tab')],
    sections: [...frame.querySelectorAll<HTMLElement>('.tab-panel')],
  }
}

/**
 * Tells whether the names have room beside each other. The CSS of the design system decides that, by the
 * number of the names and the width of their column.
 *
 * @param parts - Parts of the Tabs.
 * @param parts.list - List of the names.
 * @returns Whether the CSS draws the names as tabs.
 */
export function hasRoomForTabs({ list }: TabsParts): boolean {
  return getComputedStyle(list).getPropertyValue('--dbf-tabs') !== ''
}

/**
 * Tells whether the HTML has followed the CSS: with tabs above one section, or with links above all of them.
 * It does so a moment after the column has got narrow or wide.
 *
 * @param parts - Parts of the Tabs.
 * @returns Whether both agree, so that everything on the page stands where it is going to stay.
 */
export function isSettled(parts: TabsParts): boolean {
  return hasRoomForTabs(parts) === (parts.list.getAttribute('role') === 'tablist')
}
