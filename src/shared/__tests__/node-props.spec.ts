/**
 * Checks how the props of a component are read before it is set up.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { hasProp, isPropMixed, isPropOn, readTextProp } from '../node-props.ts'

/**
 * Component with props that an app may give.
 */
const Choice = { props: ['disabled', 'hintId', 'modelValue'], render: () => null }

describe('hasProp', () => {
  it('finds a prop whose value is still undefined', () => {
    expect(hasProp(h(Choice, { modelValue: undefined }), 'modelValue')).toBe(true)
  })

  it('misses a prop that the app does not give', () => {
    expect(hasProp(h(Choice, { disabled: true }), 'modelValue')).toBe(false)
    expect(hasProp(h(Choice), 'modelValue')).toBe(false)
  })
})

describe('readTextProp', () => {
  it.each(['hintId', 'hint-id'])('reads a prop written as %s', (name) => {
    expect(readTextProp(h(Choice, { [name]: 'reason' }), 'hintId')).toBe('reason')
  })

  it('reads nothing without a text', () => {
    expect(readTextProp(h(Choice), 'hintId')).toBeUndefined()
  })
})

describe('isPropOn', () => {
  it.each([
    [{ disabled: '' }, true],
    [{ disabled: true }, true],
    [{ disabled: false }, false],
    [{ disabled: undefined }, false],
    [{}, false],
  ])('reads %o', (props, isOn) => {
    expect(isPropOn(h(Choice, props), 'disabled')).toBe(isOn)
  })
})

describe('isPropMixed', () => {
  it('notices components that differ', () => {
    expect(isPropMixed([h(Choice, { disabled: true }), h(Choice)], 'disabled')).toBe(true)
  })

  it.each([
    [[h(Choice, { disabled: true }), h(Choice, { disabled: '' })]],
    [[h(Choice), h(Choice, { disabled: false })]],
    [[h(Choice, { disabled: true }), h('hr')]],
    [[]],
  ])('accepts components that agree, whatever else is in the slot (%#)', (nodes) => {
    expect(isPropMixed(nodes, 'disabled')).toBe(false)
  })
})
