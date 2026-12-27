/**
 * Checks how the actions of a data table stand in groups.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { groupActions } from '../action-groups.ts'

/**
 * Creates an action.
 *
 * @param name - Name of the action.
 * @param startsGroup - Whether a group begins with it.
 * @returns The action.
 */
function createAction(name: string, startsGroup?: boolean) {
  return { name, label: name, startsGroup }
}

describe('groupActions', () => {
  it('begins a group with the first action and wherever the app says so', () => {
    const [save, print, remove] = [
      createAction('save'),
      createAction('print'),
      createAction('remove', true),
    ]
    expect(groupActions([save!, print!, remove!])).toEqual([[save, print], [remove]])
  })

  it('has no empty group if the first action begins one, too', () => {
    const save = createAction('save', true)
    expect(groupActions([save])).toEqual([[save]])
  })

  it('has no group without actions', () => {
    expect(groupActions([])).toEqual([])
  })
})
