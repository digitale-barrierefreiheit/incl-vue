/**
 * Files of the pictures that an app gives to a component.
 *
 * @module
 */

/**
 * File of a picture with its size, for which the browser keeps the room free until the picture is there. It stands beside
 * words and adds nothing to them, so that it needs no alternative text.
 */
export interface Picture {
  /** Address of the file. */
  src: string
  /** Width of the picture in pixels. */
  width: number
  /** Height of the picture in pixels. */
  height: number
}

/**
 * Addresses of a picture in two versions, such as a logo.
 */
export interface PictureVersions {
  /** Version for light surfaces. */
  light: string
  /** Version for dark surfaces. */
  dark: string
}
