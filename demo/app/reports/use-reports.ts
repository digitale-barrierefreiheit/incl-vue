/**
 * Reports of the organisation in which people work.
 *
 * @module
 */
import type { ComputedRef } from 'vue'
import { useOrganisation } from '../organisations/use-organisation.ts'
import { REPORTS, type Report } from './reports.ts'

/**
 * Reports of an organisation and what people can do with them. All of it is gone after the page has loaded again.
 */
export interface OrganisationReports {
  /** All reports, the newest one first. */
  reports: ComputedRef<Report[]>
  /** The report that the address of the page names, if there is one. */
  current: ComputedRef<Report | undefined>
  /** Adds a report. */
  add: (report: Report) => void
  /** Saves the summary of a report. */
  saveSummary: (slug: string, summary: string) => void
}

/**
 * Gives access to the reports of the organisation in the address.
 *
 * @returns The reports and what people can do with them.
 */
export function useReports(): OrganisationReports {
  const organisation = useOrganisation()
  const route = useRoute()
  const allReports = useState<Record<string, Report[]>>('reports', () => ({ ...REPORTS }))
  const slug = computed(() => organisation.value?.slug ?? '')
  const reports = computed({
    get: () => allReports.value[slug.value] ?? [],
    set: (latest) => {
      allReports.value = { ...allReports.value, [slug.value]: latest }
    },
  })
  return {
    reports,
    current: computed(() => reports.value.find((one) => one.slug === route.params.report)),
    add: (report) => {
      reports.value = [report, ...reports.value]
    },
    saveSummary: (saved, summary) => {
      reports.value = reports.value.map((report) =>
        report.slug === saved ? { ...report, summary } : report,
      )
    },
  }
}
