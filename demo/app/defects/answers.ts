/**
 * Answers to the questions about a new defect.
 *
 * @module
 */
import { TODAY } from '../dates/dates.ts'
import type { AnswerErrors } from '../forms/answer-errors.ts'
import { nameAddress } from '../forms/name-address.ts'
import type { Defect } from './defects.ts'

/**
 * What people have answered so far, exactly as it stands in the fields.
 */
export interface DefectAnswers {
  /** Address of the inspection that has found it, empty before anyone has chosen one. */
  inspection: string
  /** What is wrong in a few words. */
  name: string
  /** Number of the success criterion, empty before anyone has chosen one. */
  criterion: string
  /** How much it matters, empty before anyone has chosen it. */
  severity: string
  /** What is wrong, and for whom. */
  problem: string
  /** What helps, which is optional. */
  remedy: string
}

/**
 * Checks the answers.
 *
 * @param answers - All answers.
 * @returns The errors.
 */
export function findDefectErrors(answers: DefectAnswers): AnswerErrors {
  return {
    ...(!answers.inspection && { pruefung: 'Wähle aus, zu welcher Prüfung der Mangel gehört.' }),
    ...(!answers.name.trim() && { name: 'Nenne den Mangel in wenigen Worten.' }),
    ...(!answers.criterion && { kriterium: 'Wähle ein Erfolgskriterium aus.' }),
    ...(!answers.severity && { schwere: 'Wähle aus, wie schwer der Mangel ist.' }),
    ...(!answers.problem.trim() && { problem: 'Beschreib das Problem.' }),
  }
}

/**
 * Turns complete answers into a defect.
 *
 * @param answers - Answers without errors.
 * @param takenSlugs - Addresses that other defects have already.
 * @returns The new defect.
 */
export function toDefect(answers: DefectAnswers, takenSlugs: string[]): Defect {
  const name = answers.name.trim()
  return {
    ...answers,
    slug: nameAddress(name, takenSlugs),
    name,
    severity: answers.severity as Defect['severity'],
    found: TODAY,
    problem: answers.problem.trim(),
    remedy: answers.remedy.trim(),
  }
}
