/**
 * Pages that show all components, each with those that serve a similar purpose.
 *
 * @module
 */

/**
 * Page with components.
 */
export interface Topic {
  /** Name in the address. */
  path: string
  /** Title of the page. */
  title: string
  /** Names of its components in the manual. */
  components: string[]
}

/**
 * All pages in their order.
 */
export const TOPICS: Topic[] = [
  {
    path: 'buttons-und-links',
    title: 'Buttons und Links',
    components: ['Button', 'Icon Button', 'Call to Action', 'Link', 'Link List'],
  },
  {
    path: 'felder',
    title: 'Felder',
    components: [
      'Text Field',
      'Text Area',
      'Dropdown',
      'Password Field',
      'Code Field',
      'Error Summary',
    ],
  },
  {
    path: 'auswahl',
    title: 'Auswahl',
    components: [
      'Checkbox',
      'Radio Button',
      'Toggle Button',
      'Segmented Button',
      'Switch',
      'Selection List',
    ],
  },
  {
    path: 'navigation',
    title: 'Navigation',
    components: ['Navigation', 'Breadcrumbs', 'Pagination', 'App Frame', 'Header', 'Footer'],
  },
  {
    path: 'meldungen',
    title: 'Meldungen und Stände',
    components: ['Notice', 'Badge', 'Progress'],
  },
  {
    path: 'ueber-der-seite',
    title: 'Über der Seite',
    components: ['Dialog', 'Popover', 'Tooltip', 'Callout'],
  },
  {
    path: 'inhalte',
    title: 'Inhalte',
    components: ['Card', 'Collection', 'Carousel', 'Description List'],
  },
  {
    path: 'zum-aufklappen',
    title: 'Zum Aufklappen',
    components: ['Disclosure', 'Accordion', 'Tabs', 'Tree'],
  },
  { path: 'tabellen', title: 'Tabellen', components: ['Data Table'] },
  {
    path: 'texte-bearbeiten',
    title: 'Texte bearbeiten',
    components: ['Toolbar', 'Ribbon', 'Rich Text Editor'],
  },
]
