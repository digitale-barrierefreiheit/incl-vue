/**
 * Accessible components of the design system of Digitale Barrierefreiheit e.V. for apps with Vue.
 *
 * @module
 */
export * from './components.ts'
export type {
  DbfDataTableAction,
  DbfDataTableColumn,
  DbfDataTableRecord,
} from './data-tables/contents.ts'
export type { DbfOption } from './fields/option.ts'
export { LINK_COMPONENT } from './links/link-component.ts'
export type { LinkedFile } from './links/linked-file.ts'
export { goToField } from './notices/field-navigation.ts'
export type { DbfPasswordRule } from './passwords/password-rules.ts'
export { dbfComponents } from './plugin.ts'
export type { DbfSelectionOption } from './selection/option.ts'
export type { DbfNouns } from './shared/nouns.ts'
export { useTooltips } from './tooltips/use-tooltips.ts'
