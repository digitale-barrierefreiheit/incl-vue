/**
 * Loans of the small app, with which a library lends devices.
 *
 * @module
 */
import { TODAY } from '../dates/dates.ts'

/**
 * Device that somebody has borrowed.
 */
export interface Loan {
  /** Name by which the list tells the loan from all others. */
  slug: string
  /** The device. */
  device: string
  /** Number of the library card. */
  card: string
  /** Day until which the device comes back. */
  deadline: string
}

/**
 * Kind of device that people can borrow.
 */
export interface Device {
  /** Name that people read, by which the loans call it too. */
  name: string
  /** How many of them the library has. */
  count: number
}

/**
 * What people answer before they lend something.
 */
export interface LoanAnswers {
  /** The device. */
  device: string
  /** Number of the library card. */
  card: string
}

/**
 * How long people keep a device, in days.
 */
const LOAN_TIME = 28

/**
 * Milliseconds of a day.
 */
const DAY = 86_400_000

/**
 * Number of a library card.
 */
const CARD_NUMBER = /^\d{3,4}$/

/**
 * Devices of the library.
 */
export const DEVICES: Device[] = [
  { name: 'Abspielgerät für Hörbücher', count: 4 },
  { name: 'Beamer', count: 2 },
  { name: 'Bohrmaschine', count: 1 },
  { name: 'Mikroskop', count: 3 },
  { name: 'Nähmaschine', count: 2 },
]

/**
 * Loans that are there from the beginning, with the next deadline first.
 */
export const LOANS: Loan[] = [
  { slug: '1', device: 'Bohrmaschine', card: '1042', deadline: '2027-04-02' },
  { slug: '2', device: 'Nähmaschine', card: '877', deadline: '2027-04-09' },
  { slug: '3', device: 'Mikroskop', card: '1310', deadline: '2027-04-12' },
  { slug: '4', device: 'Abspielgerät für Hörbücher', card: '402', deadline: '2027-04-16' },
  { slug: '5', device: 'Beamer', card: '1188', deadline: '2027-04-19' },
]

/**
 * Tells whether a device should be back already.
 *
 * @param loan - The loan.
 * @returns Whether its deadline is over.
 */
export function isLate({ deadline }: Loan): boolean {
  return deadline < TODAY
}

/**
 * Counts the devices of a kind that nobody has borrowed.
 *
 * @param device - The kind of device.
 * @param loans - All loans.
 * @returns How many of them are in the library.
 */
export function countThere({ name, count }: Device, loans: Loan[]): number {
  return count - loans.filter(({ device }) => device === name).length
}

/**
 * Finds what is wrong with the number of a library card.
 *
 * @param card - What somebody has typed.
 * @returns The error message, empty if the number is right.
 */
export function findCardError(card: string): string {
  if (!card.trim()) return 'Gib die Nummer ein.'
  return CARD_NUMBER.test(card.trim()) ? '' : 'Die Nummer hat drei oder vier Ziffern.'
}

/**
 * Makes a loan of the answers, beginning today.
 *
 * @param answers - The answers, which are right.
 * @param slug - Name of the loan.
 * @returns The loan.
 */
export function toLoan({ device, card }: LoanAnswers, slug: string): Loan {
  const deadline = new Date(Date.parse(TODAY) + LOAN_TIME * DAY).toISOString().slice(0, 10)
  return { slug, device, card: card.trim(), deadline }
}
