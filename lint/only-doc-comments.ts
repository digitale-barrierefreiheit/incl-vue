/**
 * Lint rule that allows no comments besides doc comments: names explain the code, and what a name
 * cannot say belongs in the doc comment of a declaration.
 *
 * @module
 */
import type { AST, Rule } from 'eslint'
import type { Comment } from 'estree'
import { isDocComment } from './doc-comment.ts'

/**
 * Script of a module or a component with its comments; that of a component also knows the template.
 */
interface CommentedProgram extends AST.Program {
  /** Template of a component. */
  templateBody?: {
    /** Comments between the elements of the template. */
    comments: Comment[]
  }
}

/**
 * Beginning of a comment that a tool reads and that has no other form, such as
 * `eslint-disable-next-line`, `@ts-expect-error` or `@vue-ignore`.
 */
const TOOL_DIRECTIVE = /^\s*(?:eslint-|@ts-|@vue-)/

/**
 * Lists the comments of a file.
 *
 * @param program - Script of the file.
 * @returns The comments of the script, followed by those of the template.
 */
function listComments(program: CommentedProgram): Comment[] {
  return [...program.comments, ...(program.templateBody?.comments ?? [])]
}

/**
 * Tells whether a comment may stay.
 *
 * @param comment - Comment of a script or a template.
 * @returns Whether it is a doc comment or a directive of a tool.
 */
function isAllowed(comment: Comment): boolean {
  return isDocComment(comment) || TOOL_DIRECTIVE.test(comment.value)
}

/**
 * Reports every comment that is neither a doc comment nor a directive of a tool.
 */
export const onlyDocComments: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: { description: 'allow no comments besides doc comments and directives of tools' },
    messages: {
      notADocComment: 'Say it with a name or in the doc comment of a declaration.',
    },
    schema: [],
  },
  create: (context) => ({
    Program(program) {
      listComments(program as CommentedProgram)
        .filter((comment) => !isAllowed(comment))
        .forEach(({ loc }) => context.report({ loc: loc!, messageId: 'notADocComment' }))
    },
  }),
}
