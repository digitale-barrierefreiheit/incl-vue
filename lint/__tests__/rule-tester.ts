/**
 * Testers for the lint rules of this project, which run every example of a rule as a test of
 * Vitest.
 *
 * @module
 */
import { RuleTester } from 'eslint'
import typescript from 'typescript-eslint'
import { describe, it } from 'vitest'
import vueParser from 'vue-eslint-parser'

RuleTester.describe = describe
RuleTester.it = it

/**
 * Tests a rule with TypeScript modules.
 */
export const moduleTester = new RuleTester({
  languageOptions: { parser: typescript.parser },
})

/**
 * Tests a rule with Vue single-file components whose scripts are written in TypeScript.
 */
export const componentTester = new RuleTester({
  languageOptions: { parser: vueParser, parserOptions: { parser: typescript.parser } },
})
