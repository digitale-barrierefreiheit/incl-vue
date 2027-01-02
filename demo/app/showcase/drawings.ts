/**
 * Drawings that the demo shows where an app has its photos.
 *
 * @module
 */
import balloon from '#pictures/balloon.svg'
import boat from '#pictures/boat.svg'
import flower from '#pictures/flower.svg'
import house from '#pictures/house.svg'
import mountains from '#pictures/mountains.svg'
import sun from '#pictures/sun.svg'
import tower from '#pictures/tower.svg'
import tree from '#pictures/tree.svg'

/**
 * Drawing with everything that an image element needs.
 */
export interface Drawing {
  /** Address of the file. */
  src: string
  /** What the drawing shows. */
  alt: string
  /** Width in pixels. */
  width: number
  /** Height in pixels. */
  height: number
}

/**
 * Drawing with a sentence below it.
 */
export interface CaptionedDrawing extends Drawing {
  /** What the drawing does not show. */
  caption: string
}

/**
 * Size of the wide drawings.
 */
const WIDE = { width: 1600, height: 900 }

/**
 * Size of the upright drawings.
 */
const UPRIGHT = { width: 900, height: 1200 }

/**
 * Wide drawings, which tell a journey.
 */
export const JOURNEY: [
  sun: CaptionedDrawing,
  mountains: CaptionedDrawing,
  house: CaptionedDrawing,
  ...others: CaptionedDrawing[],
] = [
  { src: sun, alt: 'Die Sonne geht über dem Meer auf', caption: 'Tag 1: Um sechs los', ...WIDE },
  { src: mountains, alt: 'Zwei Berge', caption: 'Tag 2: Wir nehmen den linken', ...WIDE },
  { src: house, alt: 'Ein Haus mit rotem Dach', caption: 'Tag 3: Hier schlafen wir', ...WIDE },
  { src: boat, alt: 'Ein Boot mit rotem Segel', caption: 'Tag 4: Ohne Handy', ...WIDE },
  { src: tree, alt: 'Ein großer Baum', caption: 'Tag 5: Pause im Schatten', ...WIDE },
]

/**
 * Upright drawings.
 */
export const HEIGHTS: Drawing[] = [
  { src: balloon, alt: 'Ein roter Ballon mit einem Korb', ...UPRIGHT },
  { src: tower, alt: 'Ein Turm mit spitzem Dach', ...UPRIGHT },
  { src: flower, alt: 'Eine gelbe Blume', ...UPRIGHT },
]
