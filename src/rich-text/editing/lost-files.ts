/**
 * Pictures and other files, which do not come along when people paste something. Whoever sees the text notices that;
 * everyone else has to hear it.
 *
 * @module
 */

/**
 * Says how many files do not come along.
 *
 * @param count - Number of files.
 * @param arePictures - Whether all of them are pictures.
 * @returns A sentence, or an empty text if there are none.
 */
function describeLoss(count: number, arePictures: boolean): string {
  if (count === 0) return ''
  if (count === 1) return `${arePictures ? 'Das Bild' : 'Die Datei'} ist nicht mitgekommen.`
  return `${count} ${arePictures ? 'Bilder' : 'Dateien'} sind nicht mitgekommen.`
}

/**
 * Says how many pictures of a pasted text do not come along.
 *
 * @param html - The text as HTML.
 * @returns A sentence, or an empty text if it has none.
 */
export function describeLostPictures(html: string): string {
  return describeLoss(html.match(/<img\b/gi)?.length ?? 0, true)
}

/**
 * Says how many files do not come along if people have copied nothing else.
 *
 * @param files - The files.
 * @returns A sentence, or an empty text if there are none.
 */
export function describeLostFiles(files: readonly File[]): string {
  const arePictures = files.every(({ type }) => type.startsWith('image/'))
  return describeLoss(files.length, arePictures)
}
