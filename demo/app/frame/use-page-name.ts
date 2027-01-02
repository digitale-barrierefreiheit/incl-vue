/**
 * Name of the page that people see.
 *
 * @module
 */
import type { ComputedRef } from 'vue'
import { useDefects } from '../defects/use-defects.ts'
import { useInspections } from '../inspections/use-inspections.ts'
import { useReports } from '../reports/use-reports.ts'

/**
 * Finds the name of the page, as its title, its breadcrumbs and the title in the browser show it.
 *
 * @returns Name of the entry that the page shows, else the title of the page itself.
 */
export function usePageName(): ComputedRef<string> {
  const route = useRoute()
  const { current: inspection } = useInspections()
  const { current: defect } = useDefects()
  const { current: report } = useReports()
  return computed(() => {
    const entry = inspection.value ?? defect.value ?? report.value
    return entry?.name ?? route.meta.title ?? ''
  })
}
