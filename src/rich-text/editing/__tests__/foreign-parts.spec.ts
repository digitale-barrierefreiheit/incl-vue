/**
 * Checks which texts of other editors this one can take over without a loss.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { fitsEditor } from '../foreign-parts.ts'

describe('fitsEditor', () => {
  it.each([
    ['nothing', ''],
    ['plain words', 'eins<br>zwei'],
    [
      'everything that the buttons can do',
      '<h2>A</h2><h3>B</h3><p><strong>C</strong> <a href="/">D</a></p>',
    ],
    ['lists', '<ul><li>eins</li></ul><ol><li><p>zwei</p></li></ol>'],
    ['bold words of another program', '<P>Ein <b>altes</b> Programm</P>'],
    ['words in another language', '<p><span lang="en">Tooltip</span></p>'],
    ['the language of the page', '<p lang="de">Ein <span lang="de-AT">Wort</span></p>'],
    ['comments of a program', '<!-- wp:paragraph --><p>Hallo</p>'],
  ])('takes over %s', (_what, html) => {
    expect(fitsEditor(html)).toBe(true)
  })

  it.each([
    ['a picture', '<p><img src="fest.jpg" alt="Fest"></p>'],
    ['a table', '<table><tbody><tr><td>Montag</td></tr></tbody></table>'],
    ['a quotation', '<blockquote><p>Bis bald</p></blockquote>'],
    ['a heading of the first level', '<h1>Titel</h1>'],
    ['a list in a list', '<ul><li>eins<ul><li>innen</li></ul></li></ul>'],
    ['a heading in a list', '<ul><li><h3>Titel</h3></li></ul>'],
    ['two paragraphs in an entry', '<ul><li><p>eins</p><p>zwei</p></li></ul>'],
    ['a place to which links lead', '<h2 id="anfahrt">Anfahrt</h2>'],
    ['a place with a name', '<p><a name="bus"></a>Mit dem Bus</p>'],
    ['a list that goes on', '<ol start="3"><li>drei</li></ol>'],
    ['letters in the place of numbers', '<ol type="a"><li>eins</li></ol>'],
    ['a number of its own', '<ol><li value="5">fünf</li></ol>'],
    ['a sign that a style sheet draws', '<p>Nutzer<span class="gender-colon"></span>innen</p>'],
    ['a paragraph in another language', '<p lang="en">Rich text</p>'],
  ])('would lose %s', (_what, html) => {
    expect(fitsEditor(html)).toBe(false)
  })
})
