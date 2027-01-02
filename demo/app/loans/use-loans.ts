/**
 * Loans that every page of the small app shares.
 *
 * @module
 */
import type { ComputedRef, Ref } from 'vue'
import { LOANS, toLoan, type Loan, type LoanAnswers } from './loans.ts'

/**
 * All loans and the way to a new one.
 */
export interface Loans {
  /** All loans, with the new ones first. */
  loans: ComputedRef<Loan[]>
  /** What people have answered about the next loan so far. */
  answers: Ref<LoanAnswers>
  /** Enters a loan with the answers, which are empty again afterwards, and returns it. */
  enter: () => Loan
}

/**
 * Gives access to the loans.
 *
 * @returns The loans and the way to a new one.
 */
export function useLoans(): Loans {
  const added = useState<Loan[]>('added-loans', () => [])
  const answers = useState<LoanAnswers>('loan-answers', () => ({ device: '', card: '' }))
  const loans = computed(() => [...added.value, ...LOANS])
  return {
    loans,
    answers,
    enter: () => {
      const loan = toLoan(answers.value, String(loans.value.length + 1))
      added.value = [loan, ...added.value]
      answers.value = { device: '', card: '' }
      return loan
    },
  }
}
