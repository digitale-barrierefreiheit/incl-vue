/**
 * Checks where the pages of an app find the script for their `<head>`.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { describeHeadScript } from '../head-script.ts'

describe('describeHeadScript', () => {
  it.each([
    ['at the root of a website', '/', '', '/_dbf/head.js'],
    ['below a path', '/demo/', '', '/demo/_dbf/head.js'],
    ['below a path without a slash at its end', '/demo', '', '/demo/_dbf/head.js'],
    [
      'on another server',
      '/demo/',
      'https://files.example.org',
      'https://files.example.org/_dbf/head.js',
    ],
  ])('finds it %s', (_, baseURL, cdnURL, address) => {
    expect(describeHeadScript({ baseURL, cdnURL }).src).toBe(address)
  })

  it('has one key, so that a page holds it only once', () => {
    const app = { baseURL: '/', cdnURL: '' }
    const moved = { baseURL: '/demo/', cdnURL: '' }
    expect(describeHeadScript(moved).key).toBe(describeHeadScript(app).key)
  })
})
