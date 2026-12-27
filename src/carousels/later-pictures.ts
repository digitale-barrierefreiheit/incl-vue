/**
 * Pictures of a carousel that the browser loads only just before people see them. That saves data for everyone who does
 * not go through all of them.
 *
 * @module
 */
import { inject, provide, type InjectionKey } from 'vue'

/**
 * Number of pictures that the browser loads at once: the one in view and the next one.
 */
const FIRST_PICTURES = 2

/**
 * Key of the function that counts the pictures of a carousel.
 */
const COUNT_PICTURE: InjectionKey<() => number> = Symbol('count picture')

/**
 * Counts the pictures inside the carousel that is being set up, in their order.
 */
export function countPictures(): void {
  let count = 0
  provide(COUNT_PICTURE, () => (count += 1))
}

/**
 * Counts the picture that is being set up.
 *
 * @returns Whether the browser may load it later than the first ones.
 */
export function isLaterPicture(): boolean {
  return inject(COUNT_PICTURE, () => 1)() > FIRST_PICTURES
}
