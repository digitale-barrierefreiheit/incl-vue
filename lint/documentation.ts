/**
 * Lint plugin with the rules of this project about comments.
 *
 * @module
 */
import type { ESLint } from 'eslint'
import { componentDocComment } from './component-doc-comment.ts'
import { onlyDocComments } from './only-doc-comments.ts'

/**
 * Rules about comments that no published plugin offers.
 */
export const documentation: ESLint.Plugin = {
  rules: {
    'component-doc-comment': componentDocComment,
    'only-doc-comments': onlyDocComments,
  },
}
