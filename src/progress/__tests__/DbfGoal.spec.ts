/**
 * Checks the goal: its HTML with a bar and with a ring, as the manual prescribes it.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'

describe('DbfGoal', () => {
  it('shows a number, a bar and what it is for', () => {
    expect(
      renderExample(`
        <DbfGoal :reached="4300" :target="5000">
          <template #value>4.300&#8239;€</template>
          von 5.000&#8239;€ für die Rampe am Nachbarschaftshaus
        </DbfGoal>`),
    ).toBe(
      canonicalize(`
        <div class="goal">
          <p class="goal-value">4.300&#8239;€</p>
          <progress class="progress-bar" max="5000" value="4300" aria-hidden="true"></progress>
          <p class="goal-label"> von 5.000&#8239;€ für die Rampe am Nachbarschaftshaus </p>
        </div>`),
    )
  })

  it('shows a ring instead of the bar', () => {
    expect(
      renderExample(`
        <DbfGoal :reached="4300" :target="5000" ring>
          <template #value>4.300&#8239;€</template>
          von 5.000&#8239;€ für die Rampe am Nachbarschaftshaus
        </DbfGoal>`),
    ).toBe(
      canonicalize(`
        <div class="goal goal-with-ring">
          <span class="goal-ring" data-filled="7" aria-hidden="true"></span>
          <div>
            <p class="goal-value">4.300&#8239;€</p>
            <p class="goal-label"> von 5.000&#8239;€ für die Rampe am Nachbarschaftshaus </p>
          </div>
        </div>`),
    )
  })

  it.each([
    [0, 5000, 0],
    [555, 5000, 0],
    [556, 5000, 1],
    [7, 9, 7],
    [4999, 5000, 8],
    [5000, 5000, 9],
    [5350, 5000, 9],
  ])('fills the ring for %i of %i with %i whole segments', (reached, target, filled) => {
    const goal = mountExample(
      '<DbfGoal :reached="reached" :target="target" ring><template #value>x</template>y</DbfGoal>',
      { reached, target },
    )
    expect(goal.get('.goal-ring').attributes('data-filled')).toBe(String(filled))
  })
})
