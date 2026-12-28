/**
 * Builds the library: plain JavaScript modules in the structure of the sources, from which the
 * bundler of an app takes only what the app uses.
 *
 * @module
 */
import vue, { type Api } from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'

/**
 * Keeps the types of all props and which of them are required. Vue then warns developers without
 * TypeScript while they build their app, for example about a field without a label.
 */
const keepPropChecks: Plugin = {
  name: 'keep-prop-checks',
  configResolved: ({ plugins }) => {
    const { api } = plugins.find(({ name }) => name === 'vite:vue') as Plugin<Api>
    api!.options = { ...api!.options, isProduction: false }
  },
}

export default defineConfig({
  plugins: [vue(), keepPropChecks],
  build: {
    target: 'esnext',
    minify: false,
    lib: {
      entry: ['src/index.ts', 'src/nuxt/module.ts', 'src/nuxt/plugin.ts'],
      formats: ['es'],
    },
    rolldownOptions: {
      external: ['vue', /^nuxt\//, '#components', /^@tiptap\//],
      output: { preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].js' },
    },
  },
})
