/**
 * Answers to the questions about a new inspection.
 *
 * @module
 */
import { readDate, TODAY, writeDate } from '../dates/dates.ts'
import type { AnswerErrors } from '../forms/answer-errors.ts'
import { nameAddress } from '../forms/name-address.ts'
import type { Inspection } from './inspections.ts'

/**
 * What people have answered so far, exactly as it stands in the fields.
 */
export interface InspectionAnswers {
  /** Name of the inspection. */
  name: string
  /** What is tested, empty before anyone has chosen it. */
  kind: string
  /** Address on the internet, which is optional. */
  address: string
  /** Level of WCAG, empty before anyone has chosen it. */
  level: string
  /** Pages and tasks, one on each line. */
  scope: string
  /** Who tests it, `offen` if nobody knows yet. */
  person: string
  /** Last day for the test. */
  deadline: string
}

/**
 * Value of the answer that nobody knows yet who tests.
 */
export const NOBODY_YET = 'offen'

/**
 * Nobody has answered anything yet.
 */
export const NO_ANSWERS: InspectionAnswers = {
  name: '',
  kind: '',
  address: '',
  level: '',
  scope: '',
  person: '',
  deadline: '',
}

/**
 * Checks the answers about what is tested.
 *
 * @param answers - All answers.
 * @returns The errors of this page.
 */
export function findSubjectErrors({ name, kind }: InspectionAnswers): AnswerErrors {
  return {
    ...(!name.trim() && { name: 'Gib der Prüfung einen Namen.' }),
    ...(!kind && { art: 'Wähle aus, was geprüft wird.' }),
  }
}

/**
 * Checks the answers about how much is tested.
 *
 * @param answers - All answers.
 * @returns The errors of this page.
 */
export function findScopeErrors({ level, scope }: InspectionAnswers): AnswerErrors {
  return {
    ...(!level && { anforderungen: 'Wähle aus, welche Anforderungen gelten.' }),
    ...(!scope.trim() && { umfang: 'Nenne mindestens eine Seite oder einen Ablauf.' }),
  }
}

/**
 * Checks the last day for the test.
 *
 * @param deadline - What people have typed.
 * @returns The error, if there is one.
 */
function findDateError(deadline: string): string | undefined {
  const date = readDate(deadline)
  if (!date) return 'Gib die Frist als Datum ein, etwa 30.4.2027.'
  if (date < TODAY)
    return `Diese Frist ist schon vorbei. In der Demo ist heute der ${writeDate(TODAY)}.`
  return undefined
}

/**
 * Checks the answers about who tests until when.
 *
 * @param answers - All answers.
 * @returns The errors of this page.
 */
export function findDeadlineErrors({ person, deadline }: InspectionAnswers): AnswerErrors {
  const dateError = findDateError(deadline)
  return {
    ...(!person && { person: 'Wähle aus, wer prüft.' }),
    ...(dateError && { frist: dateError }),
  }
}

/**
 * Turns complete answers into an inspection.
 *
 * @param answers - Answers without errors.
 * @param takenSlugs - Addresses that other inspections have already.
 * @returns The new inspection.
 */
export function toInspection(answers: InspectionAnswers, takenSlugs: string[]): Inspection {
  const name = answers.name.trim()
  return {
    slug: nameAddress(name, takenSlugs),
    name,
    kind: answers.kind as Inspection['kind'],
    address: answers.address.trim() || undefined,
    level: answers.level as Inspection['level'],
    scope: answers.scope
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
    person: answers.person === NOBODY_YET ? undefined : answers.person,
    deadline: readDate(answers.deadline)!,
    state: 'Geplant',
  }
}
