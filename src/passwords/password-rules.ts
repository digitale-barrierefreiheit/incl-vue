/**
 * Rules for a new password, and how far a password meets them.
 *
 * @module
 */

/**
 * Something that a system asks of a new password.
 */
export interface DbfPasswordRule {
  /** What the password needs, such as „mindestens 15 Zeichen“. The words go on where the hint ends. */
  text: string
  /** How much of it has to be there. Without a number one is enough, and screen readers name none. */
  least?: number
  /** Counts how much of it a password has, such as its characters. */
  count: (password: string) => number
}

/**
 * Rule and how far a password meets it.
 */
export interface CheckedRule extends DbfPasswordRule {
  /** How much of what the rule asks for the password has. */
  amount: number
  /** Whether that is enough. */
  isMet: boolean
}

/**
 * Checks a password.
 *
 * @param rules - Rules of the system.
 * @param password - What people have written so far.
 * @returns The rules and how far the password meets each of them.
 */
export function checkRules(rules: DbfPasswordRule[], password: string): CheckedRule[] {
  return rules.map((rule) => {
    const amount = rule.count(password)
    return { ...rule, amount, isMet: amount >= (rule.least ?? 1) }
  })
}

/**
 * Says in one sentence what a password still needs.
 *
 * @param rules - Rules and how far the password meets them.
 * @returns The sentence for everyone who does not see the check marks.
 */
export function describeProgress(rules: CheckedRule[]): string {
  const missing = rules
    .filter(({ isMet }) => !isMet)
    .map(({ text, least, amount }) => (least ? `bisher ${amount}, nötig ${text}` : text))
  return missing.length > 0
    ? `Noch nicht erfüllt: ${missing.join('; ')}.`
    : 'Dein Passwort erfüllt alle Regeln.'
}
