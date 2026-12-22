/**
 * Choices that an app puts into a group, as far as the group has to know them.
 *
 * @module
 */
import type { VNode } from 'vue'
import { deriveHintId } from '../shared/control-ids.ts'
import { isPropOn, readTextProp } from '../shared/node-props.ts'
import { referTo } from '../shared/references.ts'
import { isComponent } from '../shared/slot-nodes.ts'

/**
 * Choice in a group, such as a checkbox or a segment.
 */
export interface Choice {
  /** Node that shows the choice. */
  node: VNode
  /** Id of its control. */
  id: string
  /** Whether people can choose it at the moment. */
  isAvailable: boolean
  /** Id of the hint that explains it, if it has one. */
  hintId: string | undefined
}

/**
 * Ids from which a group derives those of its choices.
 */
interface GroupIds {
  /** Id that no other group has. */
  groupId: string
  /** Id that the app gives to the first choice that people can choose. */
  firstAvailableId: string | undefined
}

/**
 * Tells whether people can choose a choice at the moment.
 *
 * @param node - Node of the choice.
 * @returns Whether the app has not disabled it.
 */
function isAvailable(node: VNode): boolean {
  return !isPropOn(node, 'disabled')
}

/**
 * Finds the hint of a choice.
 *
 * @param node - Node of the choice.
 * @param id - Id of its control.
 * @returns Id of the hint below the choice or elsewhere on the page, or `undefined` without a hint.
 */
function findHintId(node: VNode, id: string): string | undefined {
  return readTextProp(node, 'hintId') ?? (readTextProp(node, 'hint') && deriveHintId(id))
}

/**
 * Lists the choices of a group. Links of an error summary lead to the first one that is available,
 * because nothing else in the group can take the focus.
 *
 * @param nodes - Nodes in the slot of the group; every component among them is a choice.
 * @param ids - Ids from which those of the choices are derived.
 * @returns The choices with the ids of their controls.
 */
export function listChoices(nodes: VNode[], { groupId, firstAvailableId }: GroupIds): Choice[] {
  const choiceNodes = nodes.filter(isComponent)
  const firstAvailableNode = choiceNodes.find(isAvailable)
  return choiceNodes.map((node, position) => {
    const givenId = node === firstAvailableNode ? firstAvailableId : undefined
    const id = givenId ?? readTextProp(node, 'id') ?? `${groupId}-${position}`
    return { node, id, isAvailable: isAvailable(node), hintId: findHintId(node, id) }
  })
}

/**
 * Lists the hints that say why a choice is not available. The group names them in its own description,
 * because the keyboard passes over such a choice.
 *
 * @param choices - Choices of the group.
 * @returns Ids of the hints.
 */
export function listReasonIds(choices: Choice[]): (string | undefined)[] {
  return choices.filter((choice) => !choice.isAvailable).map((choice) => choice.hintId)
}

/**
 * Describes the control of a choice with what its group knows about it and with what the app has
 * written about it.
 *
 * @param choice - Choice of the group.
 * @param ids - Ids of the elements of the group that describe the choice; missing ones are left out.
 * @returns Value for the attribute `aria-describedby`, or `undefined` without any description.
 */
export function describeChoice(
  choice: Choice,
  ...ids: (string | false | undefined)[]
): string | undefined {
  return referTo(...ids, readTextProp(choice.node, 'ariaDescribedby'))
}
