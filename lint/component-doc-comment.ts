/**
 * Lint rule that every component starts with its doc comment: whoever opens the file reads first
 * what the component is for.
 *
 * @module
 */
import type { AST, Rule } from 'eslint'
import { isDocComment } from './doc-comment.ts'

/**
 * Tells whether a script starts with a doc comment.
 *
 * @param program - Script of a component.
 * @returns Whether a doc comment stands before the first statement.
 */
function startsWithDocComment({ body, comments }: AST.Program): boolean {
  const [firstComment] = comments
  const [firstStatement] = body
  if (!firstComment || !isDocComment(firstComment)) return false
  return !firstStatement || firstComment.range![0] < firstStatement.range![0]
}

/**
 * Reports every component whose script does not start with a doc comment.
 */
export const componentDocComment: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: { description: 'require the doc comment of a component at the start of its script' },
    messages: {
      missing: 'Start the script of the component with a doc comment that says what it is for.',
    },
    schema: [],
  },
  create: (context) => ({
    Program(program) {
      if (startsWithDocComment(program)) return
      context.report({ loc: { line: 1, column: 0 }, messageId: 'missing' })
    },
  }),
}
