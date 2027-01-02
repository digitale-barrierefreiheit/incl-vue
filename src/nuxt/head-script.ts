/**
 * Script for the `<head>` of every page of a Nuxt app, which shows what people have chosen before the page is painted.
 *
 * @module
 */

/**
 * Folder from which the server of an app sends the script.
 */
export const HEAD_SCRIPT_FOLDER = '_dbf'

/**
 * Where an app lies and where its public files do.
 */
interface AppPlace {
  /** Path below which the app lies. */
  baseURL: string
  /** Address of another server with its public files, or nothing. */
  cdnURL: string
}

/**
 * Describes the tag of the script.
 *
 * @param place - Where the app lies.
 * @param place.baseURL - Path below which the app lies.
 * @param place.cdnURL - Address of another server with its public files, or nothing.
 * @returns The address of the script, and a key by which the head of a page knows the tag and holds only one of them.
 */
export function describeHeadScript({ baseURL, cdnURL }: AppPlace): Record<'key' | 'src', string> {
  const files = (cdnURL || baseURL).replace(/\/?$/, '/')
  return { key: 'dbf-head', src: `${files}${HEAD_SCRIPT_FOLDER}/head.js` }
}
