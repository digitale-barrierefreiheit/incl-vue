/**
 * Checks how the text of an app becomes paragraphs.
 *
 * @module
 */
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { Paragraphs } from '../Paragraphs.ts'

/**
 * Renders a text as paragraphs.
 *
 * @param text - Text as an app writes it into the slot of a component.
 * @returns The HTML of the text.
 */
function renderParagraphs(text: string): string {
  const example = mount({
    components: { Paragraphs },
    template: `<div><Paragraphs>${text}</Paragraphs></div>`,
  })
  return example.html({ raw: true })
}

describe('Paragraphs', () => {
  it('sets loose words with everything among them into one paragraph', () => {
    expect(renderParagraphs('Schreib uns <a href="/kontakt">eine E-Mail</a>.')).toBe(
      '<div><p>Schreib uns <a href="/kontakt">eine E-Mail</a>.</p></div>',
    )
  })

  it('leaves whole paragraphs and lists as they are', () => {
    expect(renderParagraphs('<p>Erstens.</p>\n<ul><li>Zweitens.</li></ul>')).toBe(
      '<div><p>Erstens.</p><ul><li>Zweitens.</li></ul></div>',
    )
  })

  it('adds no paragraph without words', () => {
    expect(renderParagraphs('')).toBe('<div></div>')
  })
})
