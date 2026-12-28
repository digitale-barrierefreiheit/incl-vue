/**
 * Connects the text of the editor with the dialog that asks for its links.
 *
 * @module
 */
import { nextTick, shallowRef, type Ref, type ShallowRef } from 'vue'
import type { RichText } from './editing/rich-text.ts'
import type { PlacedLink, TextLink } from './editing/text-links.ts'

/**
 * What the dialog needs. Whatever changes the text waits until the dialog has closed and the focus is back.
 */
export interface TextLinks {
  /** Link that the dialog is about, or the place for one. The dialog is open as long as there is one. */
  linkPlace: ShallowRef<PlacedLink | undefined>
  /** Opens the dialog for the link in which people are, or for a new one. */
  askForLink: () => void
  /** Puts a link into the text and says so. */
  putLink: (place: PlacedLink, link: TextLink) => Promise<void>
  /** Takes a link out of the text and says so. */
  removeLink: (place: PlacedLink) => Promise<void>
  /** Lets people go on where they were, after they have changed nothing. */
  goBack: () => Promise<void>
}

/**
 * Connects a text with the dialog for its links.
 *
 * @param richText - The text, once it is there.
 * @param status - Sentence for screen readers about what has changed.
 * @returns What the dialog needs.
 */
export function useTextLinks(
  richText: Readonly<ShallowRef<RichText | undefined>>,
  status: Ref<string>,
): TextLinks {
  const linkPlace = shallowRef<PlacedLink>()

  return {
    linkPlace,
    askForLink: () => {
      linkPlace.value = richText.value?.findLink()
    },
    putLink: async (place, link) => {
      await nextTick()
      richText.value?.putLink(place, link)
      status.value = place.address ? 'Link geändert.' : 'Link eingefügt.'
    },
    removeLink: async (place) => {
      await nextTick()
      richText.value?.removeLink(place)
      status.value = 'Link entfernt.'
    },
    goBack: async () => {
      await nextTick()
      richText.value?.restoreCaret()
    },
  }
}
