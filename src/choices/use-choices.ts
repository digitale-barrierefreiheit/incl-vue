/**
 * Connects a group with the choices in its slot.
 *
 * @module
 */
import { computed, type ComputedRef, type VNode } from 'vue'
import { useControlIds, type ControlIds } from '../shared/control-ids.ts'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'
import { listChoices, listReasonIds, type Choice } from './choice.ts'

/**
 * Group with its choices.
 */
export interface GroupChoices {
  /** Ids of the hint and the error message of the group. */
  groupIds: ControlIds
  /** Everything in the slot of the group. */
  nodes: ComputedRef<VNode[]>
  /** Choices among the nodes. */
  choices: ComputedRef<Choice[]>
  /** Ids of the hints that say why a choice is not available. */
  reasonIds: ComputedRef<(string | undefined)[]>
  /** Finds the choice that a node shows. */
  findChoice: (node: VNode) => Choice | undefined
  /** Returns the id of a choice as an attribute, and nothing for any other node. */
  identifyChoice: (node: VNode) => { /** Id of the control. */ id?: string }
}

/**
 * Reads the choices of the group that is being set up.
 *
 * @param getSlot - Returns the slot with the choices.
 * @param getFirstAvailableId - Returns the id that the app gives to the first available choice.
 * @returns The group with its choices.
 */
export function useChoices(
  getSlot: () => (() => unknown) | undefined,
  getFirstAvailableId: () => string | undefined,
): GroupChoices {
  const groupIds = useControlIds(() => undefined)
  const nodes = useSlotNodes(getSlot)
  const choices = computed(() =>
    listChoices(nodes.value, {
      groupId: groupIds.controlId.value,
      firstAvailableId: getFirstAvailableId(),
    }),
  )

  /**
   * Finds the choice that a node shows.
   *
   * @param node - Node in the slot of the group.
   * @returns The choice, or `undefined` for any other node.
   */
  function findChoice(node: VNode): Choice | undefined {
    return choices.value.find((choice) => choice.node === node)
  }

  return {
    groupIds,
    nodes,
    choices,
    reasonIds: computed(() => listReasonIds(choices.value)),
    findChoice,
    identifyChoice: (node) => {
      const choice = findChoice(node)
      return choice ? { id: choice.id } : {}
    },
  }
}
