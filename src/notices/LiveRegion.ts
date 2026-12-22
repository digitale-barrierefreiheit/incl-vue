/**
 * Region whose content screen readers read out as soon as it appears.
 *
 * @module
 */
import { h, type FunctionalComponent } from 'vue'

/**
 * How screen readers learn about new content: not at all, after what they are reading, or at once.
 */
export type Liveness = 'off' | 'polite' | 'assertive'

/**
 * Role of a region for every kind of new content.
 */
const ROLES: Record<Exclude<Liveness, 'off'>, string> = {
  polite: 'status',
  assertive: 'alert',
}

/**
 * Puts its slot into a region that stays on the page without content, because screen readers only
 * notice changes in an element that they know.
 *
 * @param props - What the component needs to know.
 * @param props.live - How screen readers learn about new content.
 * @param context - Context of the component.
 * @param context.slots - The content, as its default slot: one element or nothing.
 * @returns The region with its content, or the content alone if nobody has to be told.
 */
export const LiveRegion: FunctionalComponent<{
  /** How screen readers learn about new content. */
  live: Liveness
}> = ({ live }, { slots }) => {
  const content = slots.default?.() ?? []
  return live === 'off' ? content[0] : h('div', { role: ROLES[live] }, content)
}

LiveRegion.props = ['live']
