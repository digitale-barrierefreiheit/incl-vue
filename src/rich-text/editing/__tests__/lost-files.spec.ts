/**
 * Checks what people hear about files that do not come along when they paste something.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { describeLostFiles, describeLostPictures } from '../lost-files.ts'

/**
 * Makes files.
 *
 * @param types - Type of each file.
 * @returns The files.
 */
function makeFiles(...types: string[]): File[] {
  return types.map((type) => new File([], 'datei', { type }))
}

describe('describeLostPictures', () => {
  it.each([
    ['<p>Eins</p>', ''],
    ['<p>Eins<img src="bild.png"></p>', 'Das Bild ist nicht mitgekommen.'],
    ['<IMG src="a.png"><img src="b.png">', '2 Bilder sind nicht mitgekommen.'],
  ])('counts the pictures in %s', (html, sentence) => {
    expect(describeLostPictures(html)).toBe(sentence)
  })
})

describe('describeLostFiles', () => {
  it.each([
    [[], ''],
    [['image/png'], 'Das Bild ist nicht mitgekommen.'],
    [['image/png', 'image/jpeg', 'image/webp'], '3 Bilder sind nicht mitgekommen.'],
    [['application/pdf'], 'Die Datei ist nicht mitgekommen.'],
    [['application/pdf', 'image/png'], '2 Dateien sind nicht mitgekommen.'],
  ])('counts files of the types %s', (types, sentence) => {
    expect(describeLostFiles(makeFiles(...types))).toBe(sentence)
  })
})
