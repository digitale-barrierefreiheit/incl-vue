/**
 * Types of notices.
 *
 * @module
 */

/**
 * What a notice is about. It decides on its color, its symbol and its word.
 */
export type NoticeType = 'error' | 'warning' | 'info' | 'success' | 'important'

/**
 * Word that names every type for people who do not see color and symbol.
 */
export const TYPE_LABELS: Record<NoticeType, string> = {
  error: 'Fehler',
  warning: 'Achtung',
  info: 'Hinweis',
  success: 'Erledigt',
  important: 'Wichtig',
}
