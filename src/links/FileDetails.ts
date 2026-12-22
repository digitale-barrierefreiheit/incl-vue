/**
 * Format and size of a file behind the words of the link that leads to it.
 *
 * @module
 */
import { h, type FunctionalComponent } from 'vue'
import { describeFile, type LinkedFile } from './linked-file.ts'

/**
 * Shows format and size of a file, apart from the words of the link by a space.
 *
 * @param props - What the component shows.
 * @param props.file - File that the link leads to.
 * @returns The space and the details.
 */
export const FileDetails: FunctionalComponent<{
  /** File that the link leads to. */
  file: LinkedFile
}> = ({ file }) => [' ', h('span', { class: 'file-link-details' }, describeFile(file))]

FileDetails.props = ['file']
