/**
 * Checks which options keep their rows although people have given them up.
 *
 * @module
 */
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref, type Ref } from 'vue'
import { useKeptValues } from '../kept-values.ts'

/**
 * Follows the choices of a list.
 *
 * @param chosenValues - Values that are chosen.
 * @param change - What lets the other rows go as soon as it changes.
 * @returns Values whose rows stay.
 */
function follow(chosenValues: Ref<string[]>, change: Ref<unknown>): Readonly<Ref<string[]>> {
  let keptValues!: Readonly<Ref<string[]>>
  mount(
    defineComponent(() => {
      keptValues = useKeptValues(
        () => chosenValues.value,
        () => change.value,
      )
      return () => null
    }),
  )
  return keptValues
}

describe('useKeptValues', () => {
  it('begins with what is chosen', () => {
    expect(follow(ref(['da']), ref(false)).value).toEqual(['da'])
  })

  it('keeps what people take back, and adds what they choose', async () => {
    const chosenValues = ref(['da', 'fi'])
    const keptValues = follow(chosenValues, ref(false))
    chosenValues.value = ['fi']
    await nextTick()
    expect(keptValues.value).toEqual(['da', 'fi'])
    chosenValues.value = ['fi', 'hu']
    await nextTick()
    expect(keptValues.value).toEqual(['da', 'fi', 'hu'])
  })

  it('lets go of everything else as soon as the list changes', async () => {
    const chosenValues = ref(['da', 'fi'])
    const change = ref(false)
    const keptValues = follow(chosenValues, change)
    chosenValues.value = ['fi']
    await nextTick()
    change.value = true
    await nextTick()
    expect(keptValues.value).toEqual(['fi'])
  })

  it('keeps only the new choice if both change at once', async () => {
    const chosenValues = ref(['da'])
    const change = ref('')
    const keptValues = follow(chosenValues, change)
    chosenValues.value = ['hu']
    change.value = 'ung'
    await nextTick()
    expect(keptValues.value).toEqual(['hu'])
  })
})
