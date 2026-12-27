/**
 * Tree that several tests open, and what people see of it.
 *
 * @module
 */

/**
 * Tree with pages on three levels, which begins with an entry and not with a branch.
 */
export const PAPERS = `
  <DbfTree>
    <DbfTreeLink to="/papiere">Alle Papiere</DbfTreeLink>
    <DbfTreeBranch title="Verein">
      <DbfTreeLink to="/papiere/satzung">Satzung</DbfTreeLink>
      <DbfTreeBranch title="Protokolle">
        <DbfTreeLink to="/papiere/protokoll-2025">Protokoll 2025</DbfTreeLink>
        <DbfTreeLink to="/papiere/protokoll-2026">Protokoll 2026</DbfTreeLink>
      </DbfTreeBranch>
    </DbfTreeBranch>
    <DbfTreeBranch title="Presse">
      <DbfTreeLink to="/papiere/logo">Logo</DbfTreeLink>
      <DbfTreeBranch title="Fotos">
        <DbfTreeLink to="/papiere/team">Foto vom Team</DbfTreeLink>
      </DbfTreeBranch>
    </DbfTreeBranch>
  </DbfTree>`

/**
 * Lists the open branches of a page.
 *
 * @param page - Element around the tree.
 * @returns Their titles in the order of the page.
 */
export function listOpenBranches(page: Element): (string | null)[] {
  return [...page.querySelectorAll('details[open] > summary')].map((title) => title.textContent)
}

/**
 * Lists the marked entries and titles of a page.
 *
 * @param page - Element around the tree.
 * @returns The words of each with its `aria-current`.
 */
export function listMarks(page: Element): string[] {
  return [...page.querySelectorAll('[aria-current]')].map(
    (element) => `${element.textContent}: ${element.getAttribute('aria-current')}`,
  )
}
