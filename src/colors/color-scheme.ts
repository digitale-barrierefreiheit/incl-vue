/**
 * Light or dark mode of the page, as people choose it with one of its switches. All of them share the choice. The colors
 * follow it at once, but never so fast that the page flashes.
 *
 * @module
 */
import { shallowReadonly, shallowRef, type ShallowRef } from 'vue'
import { createPageService } from '../shared/page-service.ts'
import {
  readShownScheme,
  readStoredScheme,
  showScheme,
  storeScheme,
  type ColorScheme,
} from './page-colors.ts'

/**
 * Shortest time between two changes of the colors in milliseconds.
 */
const PAUSE_BETWEEN_CHANGES = 500

/**
 * Time in milliseconds for which the arrow keys have to rest before the colors follow. They choose everything that they
 * pass, and a dark page would flash light on the way.
 */
const REST_OF_KEYS = 300

/**
 * What people have chosen.
 */
const choice = shallowRef<ColorScheme>('auto')

/**
 * Arrow keys that people hold.
 */
const heldKeys = new Set<string>()

/**
 * Time of the last change of the colors.
 */
let changedAt = -Infinity

/**
 * Time until the next one.
 */
let wait: ReturnType<typeof setTimeout> | undefined

/**
 * Shows the choice and lets the browser keep it.
 */
function showChoice(): void {
  if (choice.value === readShownScheme()) return
  showScheme(choice.value)
  storeScheme(choice.value)
  changedAt = performance.now()
}

/**
 * Shows the choice as soon as the last change is long enough ago.
 *
 * @param rest - Time in milliseconds that passes in any case.
 */
function showChoiceAfter(rest: number): void {
  const pause = changedAt + PAUSE_BETWEEN_CHANGES - performance.now()
  clearTimeout(wait)
  wait = setTimeout(showChoice, Math.max(rest, pause))
}

/**
 * Takes over what people have chosen before, on another page or in another tab.
 */
function followStoredChoice(): void {
  choice.value = readStoredScheme()
  showChoiceAfter(0)
}

/**
 * Chooses light or dark mode, or that of the device.
 *
 * @param scheme - The mode.
 */
function choose(scheme: ColorScheme): void {
  choice.value = scheme
  if (heldKeys.size === 0) showChoiceAfter(0)
}

/**
 * Waits as long as people hold an arrow key on a switch.
 *
 * @param press - Key that they press.
 */
function holdKey({ key, code }: KeyboardEvent): void {
  if (!key.startsWith('Arrow')) return
  heldKeys.add(code)
  clearTimeout(wait)
}

/**
 * Shows the choice a moment after people have released all arrow keys.
 *
 * @param release - Key that they release.
 */
function releaseKey({ code }: KeyboardEvent): void {
  if (heldKeys.delete(code) && heldKeys.size === 0) showChoiceAfter(REST_OF_KEYS)
}

/**
 * Releases the arrow keys when the focus leaves a switch: nobody tells the switch any more when people really do so.
 *
 * @param event - Focus that leaves a choice.
 */
function releaseKeysOnLeaving({ currentTarget, relatedTarget }: FocusEvent): void {
  const staysInSwitch = (currentTarget as Element).contains(relatedTarget as Node | null)
  if (heldKeys.size === 0 || staysInSwitch) return
  heldKeys.clear()
  showChoiceAfter(REST_OF_KEYS)
}

/**
 * Follows what people do on other pages, and keeps a choice that they make right before they leave this one. With the last
 * switch every key goes that people held there: nobody would tell when they release it.
 */
const followPages = createPageService(() => {
  const end = new AbortController()
  const options = { signal: end.signal }
  window.addEventListener('pageshow', followStoredChoice, options)
  window.addEventListener('storage', followStoredChoice, options)
  window.addEventListener('pagehide', showChoice, options)
  return () => {
    end.abort()
    heldKeys.clear()
    changedAt = -Infinity
  }
})

/**
 * What a switch for light and dark mode shows, and what it tells about what people do.
 */
export interface ColorSchemeChoice {
  /** What people have chosen with any of the switches. */
  choice: Readonly<ShallowRef<ColorScheme>>
  /** Chooses light or dark mode, or that of the device. */
  choose: (scheme: ColorScheme) => void
  /** Takes over what people have chosen before. */
  followStoredChoice: () => void
  /** Tells that people press a key on the switch. */
  holdKey: (press: KeyboardEvent) => void
  /** Tells that they release a key. */
  releaseKey: (release: KeyboardEvent) => void
  /** Tells that the focus leaves a choice. */
  releaseKeysOnLeaving: (event: FocusEvent) => void
}

/**
 * Light or dark mode, for the switch that is being set up.
 *
 * @returns What the switch shows and tells.
 */
export function useColorScheme(): ColorSchemeChoice {
  followPages()
  return {
    choice: shallowReadonly(choice),
    choose,
    followStoredChoice,
    holdKey,
    releaseKey,
    releaseKeysOnLeaving,
  }
}
