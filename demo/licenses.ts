/**
 * The licenses of the programs of others that the demo brings along, such as Vue and Nuxt. They ask for it wherever
 * somebody gets a copy of them, and a browser does.
 *
 * @module
 */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import type { Plugin } from 'vite'
import { LICENSE_LIST } from './app/brand/license-list.ts'

/**
 * Describes Tailwind CSS as the list does with every program. Vite lists only what the scripts hold, and the style sheet
 * begins with the rules that Tailwind CSS brings along.
 *
 * @returns The chapter of the list.
 */
function describeTailwind(): string {
  const about = createRequire(import.meta.url).resolve('tailwindcss/package.json')
  const { name, version, license } = JSON.parse(readFileSync(about, 'utf8'))
  const text = readFileSync(join(dirname(about), 'LICENSE'), 'utf8').trim()
  return `\n## ${name} - ${version} (${license})\n\n${text}\n`
}

/**
 * Writes all licenses into one file, to which the help of the demo leads.
 *
 * @returns The plugin for Vite.
 */
export function licenseList(): Plugin {
  return {
    name: 'license-list',
    config: () => ({ build: { license: { fileName: LICENSE_LIST } } }),
    generateBundle: {
      order: 'post',
      handler(_options, files) {
        const list = files[LICENSE_LIST]
        if (list?.type === 'asset') list.source += describeTailwind()
      },
    },
  }
}
