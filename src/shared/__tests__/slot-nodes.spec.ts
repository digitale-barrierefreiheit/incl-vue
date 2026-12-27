/**
 * Checks how the content of a slot is read.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { createCommentVNode, createTextVNode, Fragment, h, type VNodeArrayChildren } from 'vue'
import { isComponent, isText, listInnerNodes, listSlotNodes } from '../slot-nodes.ts'

/**
 * Component that an app may put into a slot.
 */
const Greeting = { render: () => 'Hallo' }

/**
 * Creates the wrapper that Vue puts around the content of a loop.
 *
 * @param children - Content of the loop.
 * @returns The wrapper.
 */
function loop(children: VNodeArrayChildren) {
  return h(Fragment, null, children)
}

describe('listSlotNodes', () => {
  it('lists elements, components and texts in their order', () => {
    const nodes = listSlotNodes([h('p'), h(Greeting), createTextVNode('Text')])
    expect(nodes.map((node) => node.type)).toEqual(['p', Greeting, createTextVNode('Text').type])
  })

  it('takes the content of loops and conditions out of its wrappers', () => {
    const nodes = listSlotNodes([
      loop([h('li', { key: 'a' }), loop([h('li', { key: 'b' })])]),
      [h('li', { key: 'c' })],
    ])
    expect(nodes).toHaveLength(3)
  })

  it('leaves out the placeholders of conditions that do not hold', () => {
    expect(listSlotNodes([createCommentVNode('v-if'), null, h('p')])).toHaveLength(1)
  })

  it('finds nothing in a missing slot', () => {
    expect(listSlotNodes(undefined)).toEqual([])
  })

  it('gives every node a key of its own, also if two loops use the same keys', () => {
    const nodes = listSlotNodes([
      h('li', { key: 0 }),
      loop([h('li', { key: 0 }), h('li', { key: 1 })]),
      loop([h('li', { key: 0 }), h('li', { key: 1 })]),
      h('li'),
    ])
    expect(new Set(nodes.map((node) => node.key)).size).toBe(6)
  })

  it('keeps the key of a node when the nodes before it leave', () => {
    const [node] = listSlotNodes([h('li', { key: 'last' })])
    const nodes = listSlotNodes([h('li', { key: 'first' }), h('li', { key: 'last' })])
    expect(nodes.at(-1)?.key).toBe(node?.key)
  })
})

describe('listInnerNodes', () => {
  it('lists what stands in an element', () => {
    const list = h('ul', [loop([h('li'), h('li')]), createCommentVNode('v-if')])
    expect(listInnerNodes(list).map((node) => node.type)).toEqual(['li', 'li'])
  })

  it('lists what an app has put into a slot of a component, also a single node', () => {
    const greeting = h(Greeting, null, {
      default: () => h('p'),
      children: () => [h('li'), h('li')],
    })
    expect(listInnerNodes(greeting).map((node) => node.type)).toEqual(['p'])
    expect(listInnerNodes(greeting, 'children').map((node) => node.type)).toEqual(['li', 'li'])
  })

  it('finds nothing in a text, in an empty element and in a missing slot', () => {
    const nodes = [createTextVNode('Text'), h('p'), h('p', 'Text'), h(Greeting)]
    expect(nodes.flatMap((node) => listInnerNodes(node))).toEqual([])
  })
})

describe('isText', () => {
  it('tells text from elements and components', () => {
    expect([createTextVNode('Text'), h('p'), h(Greeting)].map(isText)).toEqual([true, false, false])
  })
})

describe('isComponent', () => {
  it('tells components from elements and text', () => {
    const nodes = [h(Greeting), h(() => 'Hallo'), h('p'), createTextVNode('Text')]
    expect(nodes.map(isComponent)).toEqual([true, true, false, false])
  })
})
