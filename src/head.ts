/**
 * Script for the `<head>` of every page. It shows what people have chosen before the page is painted: light or dark mode,
 * more contrast, and the width of an app's column. Otherwise a dark page would flash white while it loads.
 *
 * The library builds it as a file of its own, without modules and without anything that it would have to load. The Nuxt
 * module adds the file to every page.
 *
 * @module
 */
import { beginColumn } from './app-frame/column.ts'
import { showStoredColors } from './colors/page-colors.ts'

showStoredColors()
beginColumn()
