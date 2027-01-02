/**
 * What the pages of the demo say about themselves.
 *
 * @module
 */
declare module '#app' {
  /** Properties that a page can set. */
  interface PageMeta {
    /** Title of the page, unless it shows an entry with a name of its own. */
    title?: string
    /** Whether the page stands outside the app, before or after people are signed in. */
    isSignedOut?: boolean
    /** Whether the page is a step of a form, above which no breadcrumbs stand. */
    isStep?: boolean
  }
}

export {}
