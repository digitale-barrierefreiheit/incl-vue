/**
 * Choice of a section with its name or a link. It tells what someone is going to read for as long as they stay
 * with it.
 *
 * @module
 */

/**
 * Distance in pixels by which Tabs move down in the window before that means that people have gone back up.
 */
const SMALLEST_WAY_BACK = 24

/**
 * Latest choice of a section.
 */
export interface LatestChoice {
  /** Tells whether people still stay with the section that they have chosen. */
  counts: () => boolean
  /** Notes that people have just chosen a section. */
  renew: () => void
  /** Notes where the Tabs stand in the window, because they may have moved. */
  follow: (top: number) => void
  /** Notes that the Tabs have moved without people having gone anywhere. */
  forgetPlace: () => void
}

/**
 * Follows the latest choice. It ends when people go back up to the text above the Tabs, or when something
 * unfolds there and moves the Tabs down.
 *
 * @returns The choice, which counts from the start, because the page may have opened with a section.
 */
export function followLatestChoice(): LatestChoice {
  let isValid = true
  let highestPlace = Infinity
  return {
    counts: () => isValid,
    renew() {
      isValid = true
      highestPlace = Infinity
    },
    follow(top) {
      if (top > highestPlace + SMALLEST_WAY_BACK) isValid = false
      highestPlace = Math.min(highestPlace, top)
    },
    forgetPlace() {
      highestPlace = Infinity
    },
  }
}
