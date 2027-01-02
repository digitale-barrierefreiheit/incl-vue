/**
 * Posts of the association in the test app, the newest one first.
 *
 * @module
 */

/**
 * Post that stands in a list.
 */
export interface Post {
  /** Title of the post. */
  title: string
  /** Its first sentence. */
  summary: string
  /** Day on which it appeared. */
  date: string
  /** Name of its picture. */
  picture: string
}

/**
 * Picture as a list shows it.
 */
interface ListPicture {
  /** Address of the file. */
  src: string
  /** Width of the picture. */
  width: number
  /** Height of the picture. */
  height: number
}

/**
 * All posts.
 */
export const POSTS: Post[] = [
  {
    title: 'Overlay-Tools sind keine Lösung',
    summary: 'Sie wirken auf den ersten Blick hilfreich, doch sie schaffen keine Barriere ab.',
    date: '2026-12-12',
    picture: 'house',
  },
  {
    title: 'Wer hilft beim Abbau von Barrieren?',
    summary: 'Wir haben nachgefragt und zeigen, welche Dienstleister wirklich helfen.',
    date: '2026-11-03',
    picture: 'boat',
  },
  {
    title: 'Was Barrierefreiheit bedeutet',
    summary: 'Fast alle stoßen auf Barrieren. Welche das sind und wie man sie vermeidet.',
    date: '2026-10-18',
    picture: 'tree',
  },
]

/**
 * Describes the picture of a post.
 *
 * @param post - The post.
 * @returns The picture for a list.
 */
export function showPicture(post: Post): ListPicture {
  return { src: `/pictures/${post.picture}.svg`, width: 1600, height: 900 }
}

/**
 * Writes a day in words.
 *
 * @param date - The day, such as `2026-12-12`.
 * @returns The day, such as „12. Dezember 2026“.
 */
export function writeDay(date: string): string {
  return new Date(date).toLocaleDateString('de', { dateStyle: 'long', timeZone: 'UTC' })
}
