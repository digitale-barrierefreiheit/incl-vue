/**
 * Recognizes doc comments, which the lint rules of this project ask for.
 *
 * @module
 */
import type { Comment } from 'estree'

/**
 * Tells whether a comment is a doc comment.
 *
 * @param comment - Comment of a script or a template.
 * @returns Whether the comment is a block that starts with two asterisks.
 */
export function isDocComment(comment: Comment): boolean {
  return comment.type === 'Block' && comment.value.startsWith('*')
}
