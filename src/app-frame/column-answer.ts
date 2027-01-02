/**
 * Answer to the button above the areas in apps that leave the script out of the head of their pages.
 *
 * @module
 */
import { createPageService } from '../shared/page-service.ts'
import { beginColumn } from './column.ts'

/**
 * Lets the button of the component that is being set up shrink and widen the column, as long as it is on the page.
 */
export const useColumnAnswer = createPageService(beginColumn)
