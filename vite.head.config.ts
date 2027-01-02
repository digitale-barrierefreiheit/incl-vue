/**
 * Builds the script for the `<head>` of every page. It stands in a folder of its own, which the Nuxt module lets the server
 * of an app send.
 *
 * @module
 */
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    emptyOutDir: false,
    lib: { entry: 'src/head.ts', formats: ['iife'], name: 'dbfHead', fileName: () => 'head.js' },
    outDir: 'dist/public',
  },
})
