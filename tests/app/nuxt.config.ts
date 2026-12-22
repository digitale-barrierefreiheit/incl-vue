/**
 * Nuxt app for the end-to-end tests: it uses the built library in the same way as any other app.
 *
 * @module
 */
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@digitale-barrierefreiheit/vue/nuxt'],
  css: ['~/assets/main.css'],
  app: { head: { htmlAttrs: { lang: 'de' } } },
  compatibilityDate: '2026-12-22',
  telemetry: false,
  typescript: { tsConfig: { vueCompilerOptions: { strictTemplates: true } } },
  vite: { plugins: [tailwindcss()] },
})
