/**
 * Checks what becomes of texts from other programs: of those that people paste, and of those that another editor has
 * stored.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { adoptText } from '../foreign-text.ts'

/**
 * Writes a list as the editor builds it from foreign lines.
 *
 * @param name - Kind of the list.
 * @param entries - Its entries.
 * @returns The HTML of the list.
 */
function writeList(name: 'ul' | 'ol', ...entries: string[]): string {
  return `<${name}>${entries.map((words) => `<li>${words}</li>`).join('')}</${name}>`
}

/**
 * Writes an entry of a list as Word does on a computer: a paragraph behind a sign, with the number of its list.
 *
 * @param list - Number of the list.
 * @param level - Level of the entry.
 * @param sign - Sign or number before the entry.
 * @param words - Words of the entry.
 * @returns The HTML of the entry.
 */
function writeWordEntry(list: number, level: number, sign: string, words: string): string {
  return `<p style="mso-list:l${list} level${level} lfo1"><span style="mso-list:Ignore">${sign}<span>&nbsp;&nbsp; </span></span>${words}<o:p></o:p></p>\n`
}

/**
 * Writes a paragraph as Word does in the browser.
 *
 * @param words - Words of the paragraph.
 * @param attributes - Attributes that make something else out of it.
 * @returns The HTML of the paragraph.
 */
function writeWebParagraph(words: string, attributes = ''): string {
  return `<p ${attributes}><span>${words}</span><span class="EOP">&nbsp;</span></p>`
}

/**
 * Writes an entry of a list as Word does in the browser: every one is a list of its own.
 *
 * @param name - Kind of the list.
 * @param start - Number with which the list begins.
 * @param level - Level of the entry.
 * @param words - Words of the entry.
 * @returns The HTML of the entry.
 */
function writeWebEntry(name: 'ul' | 'ol', start: number, level: number, words: string): string {
  return `<div><${name} start="${start}"><li data-aria-level="${level}">${writeWebParagraph(words)}</li></${name}></div>`
}

/**
 * Writes a line of a slide as PowerPoint does.
 *
 * @param sign - Sign or number before the line.
 * @param words - Words of the line.
 * @param attributes - Attributes that tell its level.
 * @returns The HTML of the line.
 */
function writeSlideLine(sign: string, words: string, attributes = ''): string {
  const kind = /\d/.test(sign) ? 'numbullet3' : 'bullet'
  return `<div ${attributes}><span style="mso-special-format:${kind}">${sign}</span><span>${words}</span></div>`
}

describe('adoptText', () => {
  describe('for what people paste', () => {
    it.each([
      [
        'keeps headings, bold words and links, and leaves out how they look',
        '<h2 style="color:red">Titel</h2><p align="center"><b>Fett</b> <a href="/x">Link</a></p>',
        '<h2>Titel</h2><p><b>Fett</b> <a href="/x">Link</a></p>',
      ],
      [
        'leaves out what shows no words or runs',
        '<p>Ein<script>alert(1)</script><style>p{}</style><svg><text>Logo</text></svg> Bild</p><video><p>Kein Video</p></video>',
        '<p>Ein Bild</p>',
      ],
      [
        'leaves out what somebody has struck out',
        '<p>Am <s>Montag</s><del>Dienstag</del><span style="text-decoration:line-through">Mittwoch</span> Freitag</p>',
        '<p>Am Freitag</p>',
      ],
      [
        'leaves out empty lines',
        'Eins<div></div>Zwei<p>&nbsp;</p>Drei<h2></h2>Vier<hr>Fünf',
        '<p>Eins</p><p>Zwei</p><p>Drei</p><p>Vier</p><p>Fünf</p>',
      ],
      [
        'begins a paragraph after an empty line, and keeps a single line break',
        'Gruß<br>Tom<br><br>Museum<br>&nbsp;<br>Ende',
        '<p>Gruß<br>Tom</p><p>Museum</p><p>Ende</p>',
      ],
      [
        'joins spaces with which somebody has moved words',
        '<p>Saal:&nbsp;&nbsp;&nbsp; oben</p>',
        '<p>Saal: oben</p>',
      ],
      [
        'keeps words apart that have stood below each other',
        '<p>1<span style="display: block">Titel</span>2</p>',
        '<p>1 <span style="display: block">Titel</span> 2</p>',
      ],
      ['keeps the lines of code', '<pre>eins\n  zwei</pre>', '<p>eins<br> zwei</p>'],
      [
        'writes the signs that our pages draw',
        '<p>10<span class="thousands-separator"></span>670 Nutzer<span class="gender-colon"></span>innen<span class="visually-hidden"> (neu)</span></p>',
        '<p>10.670 Nutzer:innen</p>',
      ],
      [
        'leaves out links to a place that stays behind, and languages',
        '<p><a href="#ort">Ort</a> <a href="/x#y">mehr</a> <span lang="en">Tooltip</span></p>',
        '<p>Ort <a href="/x#y">mehr</a> <span>Tooltip</span></p>',
      ],
      [
        'puts a link around every line that it has held',
        '<a href="/x"><h2>Titel</h2><div>Text</div></a>',
        '<h2><a href="/x">Titel</a></h2><p><a href="/x">Text</a></p>',
      ],
    ])('%s', (_rule, html, text) => {
      expect(adoptText(html, true)).toBe(text)
    })
  })

  describe('for headings', () => {
    it.each([
      [
        'gives the highest level of a text the second one, and every other the third',
        '<h3>Eins</h3><h4>Tiefer</h4><h6>Noch tiefer</h6><h3>Zwei</h3>',
        '<h2>Eins</h2><h3>Tiefer</h3><h3>Noch tiefer</h3><h2>Zwei</h2>',
      ],
      [
        'knows those that are none of HTML',
        '<div role="heading" aria-level="1">Eins</div><div role="heading">Zwei</div>',
        '<h2>Eins</h2><h3>Zwei</h3>',
      ],
      [
        'knows those from Word in the browser',
        `${writeWebParagraph('Titel', 'role="heading" aria-level="1"')}${writeWebParagraph('<span data-ccp-parastyle="heading 2">Teil</span>')}`,
        '<h2><span>Titel</span></h2><h3><span><span data-ccp-parastyle="heading 2">Teil</span></span></h3>',
      ],
    ])('%s', (_rule, html, text) => {
      expect(adoptText(html, true)).toBe(text)
    })
  })

  describe('for lists', () => {
    it.each([
      [
        'makes one list out of a list in a list',
        '<ul><li>eins<ul><li>innen</li></ul><ol><li>noch eins</li></ol></li><li>zwei</li></ul>',
        writeList('ul', 'eins', 'innen', 'noch eins', 'zwei'),
      ],
      [
        'keeps words behind an inner list as an entry',
        '<ol><li>Nimm den Bus:<ul><li>Linie 36</li></ul>Steig aus.</li></ol>',
        writeList('ol', 'Nimm den Bus:', 'Linie 36', 'Steig aus.'),
      ],
      [
        'takes cards for headings and paragraphs',
        '<ul><li><h3>Museum</h3><p>Mit Führung</p></li></ul>',
        '<h2>Museum</h2><p>Mit Führung</p>',
      ],
      [
        'makes a list out of lone entries',
        '<li>eins</li><li>zwei</li>',
        writeList('ul', 'eins', 'zwei'),
      ],
      [
        'keeps two lists with numbers apart',
        '<ol><li>eins</li></ol><ol><li>noch eins</li></ol>',
        writeList('ol', 'eins') + writeList('ol', 'noch eins'),
      ],
      [
        'keeps what stands between two lists',
        '<ul><li>eins</li></ul>dazwischen<ul><li>zwei</li></ul>',
        `${writeList('ul', 'eins')}<p>dazwischen</p>${writeList('ul', 'zwei')}`,
      ],
    ])('%s', (_rule, html, text) => {
      expect(adoptText(html)).toBe(text)
    })

    it('knows those from Word, also entries of a deeper level', () => {
      const html =
        writeWordEntry(0, 1, '·', 'eins') +
        writeWordEntry(0, 2, 'o', 'innen') +
        writeWordEntry(1, 1, '1.', 'zwei') +
        writeWordEntry(2, 1, 'a)', 'drei')
      const lists = [
        writeList('ul', 'eins<o:p></o:p>', 'innen<o:p></o:p>'),
        writeList('ol', 'zwei<o:p></o:p>'),
        writeList('ol', 'drei<o:p></o:p>'),
      ]
      expect(adoptText(html, true)).toBe(lists.join(''))
    })

    it('takes a paragraph from Word whose sign is missing for an entry', () => {
      const html = '<p style="mso-list:l0 level1 lfo1">eins</p>'
      expect(adoptText(html, true)).toBe(writeList('ul', 'eins'))
    })

    it('knows those from Word in the browser, which go on with their numbers', () => {
      const html =
        writeWebEntry('ol', 1, 1, 'eins') +
        writeWebEntry('ul', 1, 2, 'innen') +
        writeWebEntry('ol', 2, 1, 'zwei') +
        writeWebEntry('ol', 1, 1, 'neu')
      const lists = [['eins', 'innen', 'zwei'], ['neu']].map((entries) =>
        writeList('ol', ...entries.map((words) => `<span>${words}</span>`)),
      )
      expect(adoptText(html, true)).toBe(lists.join(''))
    })

    it('knows those from PowerPoint', () => {
      const html =
        writeSlideLine('•', 'eins') +
        writeSlideLine('Ø', 'innen', 'class="O1"') +
        writeSlideLine('1.', 'zwei')
      const lists = [
        writeList('ul', '<span>eins</span>', '<span>innen</span>'),
        writeList('ol', '<span>zwei</span>'),
      ]
      expect(adoptText(html, true)).toBe(lists.join(''))
    })
  })

  describe('for tables', () => {
    it.each([
      [
        'makes a paragraph out of every row, and none out of an empty one',
        '<table><caption>Führungen</caption><tr><th>Tag</th><td><b>Uhrzeit</b></td></tr><tr><td></td><td></td></tr></table>',
        '<p>Führungen</p><p>Tag; <b>Uhrzeit</b></p>',
      ],
      [
        'joins the lines of a cell',
        '<table><tr><td>Montag<br>früh</td><td><p>18 Uhr</p><p>20 Uhr</p></td></tr></table>',
        '<p>Montag früh; 18 Uhr 20 Uhr</p>',
      ],
      [
        'takes a single cell for a frame',
        '<table><tr><td><h2>Titel</h2><p>Text</p></td></tr></table>',
        '<h2>Titel</h2><p>Text</p>',
      ],
    ])('%s', (_rule, html, text) => {
      expect(adoptText(html)).toBe(text)
    })
  })

  describe('for what another editor has stored', () => {
    it('keeps links to places in the same text', () => {
      const text = '<p><a href="#ort">Ort</a></p>'
      expect(adoptText(text)).toBe(text)
    })

    it('keeps other languages, at the words themselves', () => {
      const html = '<p lang="en">Rich <span lang="fr">mot</span></p><ul lang="en"><li>one</li></ul>'
      const words = '<p><span lang="en">Rich <span lang="fr">mot</span></span></p>'
      expect(adoptText(html)).toBe(words + writeList('ul', '<span lang="en">one</span>'))
    })
  })

  it('lets no picture load and no script run while it reads a text', () => {
    const html = '<p>Ein <img src="x.png" onerror="throw new Error(\'runs\')"> Bild</p>'
    expect(adoptText(html, true)).toContain('Ein')
    expect(document.images).toHaveLength(0)
  })
})
