/**
 * The demo: an invented app that shows what an app with this library looks like, and every component in its variants and
 * states. It is built as static pages, which work without a server.
 *
 * @module
 */
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { mayWrite, ORGANISATIONS } from './app/organisations/organisations.ts'
import { licenseList } from './licenses.ts'

/**
 * Address of the demo below that of the manual.
 */
const BASE_URL = '/demo/'

/**
 * Folder with the logo of the association. It belongs to the design system and is under no license, so this repository
 * holds no copy of it.
 */
const LOGO_FOLDER = fileURLToPath(new URL('../../design-system/brand/logo', import.meta.url))

/**
 * Folder with the drawings, which the test app shows too.
 */
const PICTURE_FOLDER = fileURLToPath(new URL('../tests/app/public/pictures', import.meta.url))

/**
 * Overviews of all organisations, from which links lead to nearly every page.
 */
const OVERVIEWS = ORGANISATIONS.map(({ slug }) => `/${slug}`)

/**
 * Later pages of the form about a new inspection. No link leads to them, only the buttons of the form.
 */
const LATER_STEPS = ORGANISATIONS.filter(mayWrite).flatMap(({ slug }) =>
  ['umfang', 'frist'].map((step) => `/${slug}/pruefungen/neu/${step}`),
)

export default defineNuxtConfig({
  modules: ['@digitale-barrierefreiheit/vue/nuxt'],
  alias: { '#logo': LOGO_FOLDER, '#pictures': PICTURE_FOLDER },
  css: ['~/assets/main.css'],
  app: {
    baseURL: BASE_URL,
    head: {
      htmlAttrs: { lang: 'de' },
      meta: [{ name: 'robots', content: 'noindex' }],
    },
  },
  nitro: { prerender: { routes: [...OVERVIEWS, ...LATER_STEPS] } },
  compatibilityDate: '2026-12-22',
  telemetry: false,
  typescript: {
    tsConfig: { vueCompilerOptions: { strictTemplates: true, dataAttributes: ['data-*'] } },
  },
  vite: {
    plugins: [tailwindcss(), licenseList()],
    server: { fs: { allow: [LOGO_FOLDER, PICTURE_FOLDER] } },
  },
})
