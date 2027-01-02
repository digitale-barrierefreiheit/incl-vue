/**
 * Renders examples as an app would write them and compares them with the HTML that the manual of the
 * design system prescribes.
 *
 * @module
 */
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, type Component, type Plugin } from 'vue'
import { dbfComponents } from '../plugin.ts'

/**
 * Values and functions that the template of an example uses.
 */
type ExampleState = Record<string, unknown>

/**
 * Creates an app component from the template of an example.
 *
 * @param template - Template of the example.
 * @param state - Values and functions that the template uses.
 * @returns The component of the example.
 */
export function defineExample(template: string, state: ExampleState = {}): Component {
  return defineComponent({ setup: () => state, template })
}

/**
 * Shows an example on the page of an app that uses the plugin of the library.
 *
 * @param template - Template of the example.
 * @param state - Values and functions that the template uses.
 * @param plugins - Other plugins of the app, such as a router.
 * @returns The mounted example.
 */
export function mountExample(
  template: string,
  state?: ExampleState,
  plugins: Plugin[] = [],
): VueWrapper {
  return mount(() => h(defineExample(template, state)), {
    attachTo: document.body,
    global: { plugins: [dbfComponents, ...plugins] },
  })
}

/**
 * Orders the classes of an element, and drops the attribute if it holds none.
 *
 * @param element - Element whose classes to order.
 */
function sortClasses(element: Element): void {
  element.className = [...element.classList].toSorted().join(' ')
  if (!element.className) element.removeAttribute('class')
}

/**
 * Orders the attributes of an element by their names.
 *
 * @param element - Element whose attributes to order.
 */
function sortAttributes(element: Element): void {
  const attributes = [...element.attributes].toSorted((one, other) =>
    one.name.localeCompare(other.name),
  )
  attributes.forEach(({ name }) => element.removeAttribute(name))
  attributes.forEach(({ name, value }) => element.setAttribute(name, value))
}

/**
 * Lists the comments inside an element, which Vue leaves there as placeholders.
 *
 * @param element - Element to search.
 * @returns The comments at any depth.
 */
function listComments(element: Element): Node[] {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_COMMENT)
  const comments: Node[] = []
  while (walker.nextNode()) comments.push(walker.currentNode)
  return comments
}

/**
 * Removes the space around the words in a label, beside its input, and in the name of an app, behind its signet. Both are
 * flex containers, which show none.
 *
 * @param container - Element around the HTML.
 */
function trimFlexContainers(container: Element): void {
  container.querySelectorAll('label:has(> input), .app-name').forEach(({ childNodes }) => {
    childNodes.forEach((node) => {
      if (node instanceof Text) node.data = node.data.trim()
    })
  })
}

/**
 * Removes the space at both ends of the words in a button, which is a flex container, too, of a term in a list and of a
 * paragraph. Browsers show none there.
 *
 * @param container - Element around the HTML.
 */
function trimWords(container: Element): void {
  container.querySelectorAll('button > span, dt, p').forEach(({ firstChild, lastChild }) => {
    if (firstChild instanceof Text) firstChild.data = firstChild.data.trimStart()
    if (lastChild instanceof Text) lastChild.data = lastChild.data.trimEnd()
  })
}

/**
 * Removes the space between the parts of a day, because the manual writes each of them on a line of its own. People see
 * this space, so a test of the collection makes sure that it is there.
 *
 * @param container - Element around the HTML.
 */
function joinPartsOfDays(container: Element): void {
  container.querySelectorAll('.calendar-day').forEach((day) => day.replaceChildren(...day.children))
}

/**
 * Attributes with which an element refers to others.
 */
const REFERENCES = ['for', 'aria-labelledby', 'aria-describedby', 'popovertarget', 'aria-controls']

/**
 * Gives new ids to the elements that others refer to, in the order of the references, and removes
 * every other id.
 *
 * @param container - Element around the HTML.
 */
function unifyIds(container: Element): void {
  const newIds = new Map<string, string>()
  for (const attribute of REFERENCES) {
    container.querySelectorAll(`[${attribute}]`).forEach((element) => {
      const ids = element.getAttribute(attribute)!.split(' ')
      ids.filter((id) => !newIds.has(id)).forEach((id) => newIds.set(id, `id-${newIds.size + 1}`))
      element.setAttribute(attribute, ids.map((id) => newIds.get(id)).join(' '))
    })
  }
  container.querySelectorAll('[id]').forEach((element) => {
    if (newIds.has(element.id)) element.id = newIds.get(element.id)!
    else element.removeAttribute('id')
  })
}

/**
 * Writes HTML in one canonical form, so that two pieces with the same meaning look the same: without
 * comments, with sorted attributes and classes, with the same ids for the same references, without the
 * line breaks and indentation between elements, beside an input or a signet, in a button, a term or a
 * paragraph, without the space between the parts of a day, and with every other run of space as a single one.
 *
 * @param html - HTML as rendered or as written in the manual.
 * @returns The canonical form of the HTML.
 */
export function canonicalize(html: string): string {
  const container = document.createElement('div')
  container.innerHTML = html
    .trim()
    .replace(/>\s*\n\s*</g, '><')
    .replace(/[ \n]+/g, ' ')
  listComments(container).forEach((comment) => comment.parentNode?.removeChild(comment))
  trimFlexContainers(container)
  trimWords(container)
  joinPartsOfDays(container)
  unifyIds(container)
  container.querySelectorAll('*').forEach((element) => {
    sortClasses(element)
    sortAttributes(element)
  })
  return container.innerHTML.replace(/></g, '>\n<')
}

/**
 * Renders an example and returns its HTML in canonical form.
 *
 * @param template - Template of the example.
 * @param state - Values and functions that the template uses.
 * @returns The HTML of the example.
 */
export function renderExample(template: string, state?: ExampleState): string {
  return canonicalize(mountExample(template, state).html({ raw: true }))
}
