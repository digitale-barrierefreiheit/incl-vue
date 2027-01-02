/**
 * Pages of the demo that the tests open. Of several that look the same, such as all defects, it is one.
 *
 * @module
 */
import { TOPICS } from '../../demo/app/showcase/topics.ts'

/**
 * Pages of the demo inside the organisation in which Kim Beispiel works most.
 */
const PAGES_OF_ORGANISATION = [
  '',
  'pruefungen/',
  'pruefungen/website/',
  'pruefungen/neu/',
  'maengel/',
  'maengel/?suche=Button&schwere=Hoch',
  'maengel/suchfeld/',
  'maengel/neu/',
  'berichte/',
  'berichte/ausleihe-maerz/',
  'vorlagen/',
  'vorlagen/?vorlage=formular',
  'einstellungen/',
]

/**
 * Addresses of all pages below that of the demo.
 */
export const PATHS = [
  ...PAGES_OF_ORGANISATION.map((page) => `buecherei/${page}`),
  'buecherei/komponenten/',
  ...TOPICS.map(({ path }) => `buecherei/komponenten/${path}/`),
  'musikschule/',
  'musikschule/pruefungen/',
  'musikschule/maengel/',
  'musikschule/berichte/',
  'organisationen/',
  'konto/',
  'konto/passwort/',
  'anmelden/',
  'anmelden/code/',
  'abgemeldet/',
  'hilfe/',
  'leihregal/',
  'leihregal/geraete/',
  'leihregal/konto/',
  'leihregal/neu/',
  'website/',
  'website/termine/',
]
