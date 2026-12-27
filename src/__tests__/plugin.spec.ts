/**
 * Checks the plugin for apps with Vue.
 *
 * @module
 */
import { globSync } from 'node:fs'
import { basename } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createApp } from 'vue'
import * as publicComponents from '../components.ts'
import { dbfComponents } from '../plugin.ts'

describe('dbfComponents', () => {
  it('registers every public component by its name', () => {
    const app = createApp({}).use(dbfComponents)
    const names = globSync('src/*/Dbf*.vue').map((path) => basename(path, '.vue'))
    expect(Object.keys(publicComponents).toSorted()).toEqual(names.toSorted())
    names.forEach((name) => {
      expect(app.component(name)).toBe(publicComponents[name as keyof typeof publicComponents])
    })
  })

  it('gives every public component the prefix of the association', () => {
    Object.keys(publicComponents).forEach((name) => {
      expect(name).toMatch(/^Dbf[A-Z]/)
    })
  })
})
