<script setup lang="ts" generic="Single extends boolean = false">
/**
 * Selection list: a long list of options with a search, from which people choose one or several. The most
 * frequent options stand first and the others behind a title, or all of them in a box that scrolls.
 */
import { computed, toRef, useTemplateRef, watch } from 'vue'
import { useClearedForm } from '../shared/cleared-form.ts'
import { useControlIds } from '../shared/control-ids.ts'
import { warnWhen } from '../shared/developer-warnings.ts'
import { isInFilter } from '../shared/filter-fields.ts'
import LabeledGroup from '../shared/LabeledGroup.vue'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import type { DbfNouns } from '../shared/nouns.ts'
import { referTo } from '../shared/references.ts'
import { useSpokenLine } from '../shared/spoken-line.ts'
import { readFirstAnswer, useAnswer } from './answer.ts'
import ChosenNames from './ChosenNames.vue'
import FrequentOptions from './FrequentOptions.vue'
import { CHOSEN_BESIDES_LABEL, CHOSEN_LABEL, nameSearch, nameSkipLink } from './list-words.ts'
import { useOptionCount } from './option-count.ts'
import { useOptionSearch } from './option-search.ts'
import type { DbfSelectionOption } from './option.ts'
import OptionBox from './OptionBox.vue'
import OptionSearch from './OptionSearch.vue'
import { useHeldPageEnd } from './page-end.ts'
import { shareRows } from './shared-rows.ts'
import SkipLink from './SkipLink.vue'

/**
 * Time in milliseconds after the last letter after which screen readers read out how many options fit.
 * Sooner, they would do so with every letter.
 */
const PAUSE = 1500

const {
  id,
  ariaDescribedby,
  legend,
  options,
  nouns,
  first = 8,
  firstTitle,
  scrolls = false,
  single = false,
  hint,
  error,
  optional = false,
  asPageTitle = false,
  name,
} = defineProps<
  ElementAttributes & {
    /** Id for the first option, to which the error summary leads. */
    id?: string
    /** Ids of further descriptions that the app has written. */
    ariaDescribedby?: string
    /** Question that the options answer. */
    legend: string
    /** All options in the order of the list. */
    options: DbfSelectionOption[]
    /** What the options are called, such as „Sprache“ and „Sprachen“. */
    nouns: DbfNouns
    /**
     * How many options stand first. All others open behind a title.
     *
     * @default 8
     */
    first?: number
    /** Title of the first options. „Häufige“ and the noun without one, and none with an empty text. */
    firstTitle?: string
    /**
     * Whether all options stand in a box that scrolls, instead of the first ones before the others.
     *
     * @default false
     */
    scrolls?: boolean
    /**
     * Whether people can give only one answer, with radio buttons instead of checkboxes.
     *
     * @default false
     */
    single?: Single & boolean
    /** Sentence that helps to answer. */
    hint?: string
    /** What is wrong with the answer and how to correct it, without the word “Fehler:”. */
    error?: string
    /**
     * Whether people may leave the question unanswered. The legend says so.
     *
     * @default false
     */
    optional?: boolean
    /**
     * Whether the legend is the title of the page. Only on a page that asks nothing else.
     *
     * @default false
     */
    asPageTitle?: boolean
    /** Name under which a form sends the answer. */
    name?: string
  }
>()

/**
 * What an app gets as the answer: one value with `single`, otherwise a list of values.
 */
type Answer = Single extends true ? string : string[]

/**
 * Values of the chosen options, or the one value with `single`.
 */
const model = defineModel<Answer>({ default: (props) => (props.single ? '' : []) as Answer })

/**
 * Ids of the group, from which those of its parts come.
 */
const { controlId: groupId, hintId, errorId } = useControlIds(() => undefined)

/**
 * Frame around everything that belongs to the list.
 */
const frame = useTemplateRef<HTMLElement>('frame')

/**
 * What people have chosen.
 */
const { chosenValues, chosenOptions } = useAnswer(model, () => options)

/**
 * What a search leaves of the options. A chosen radio button stays, because without it the Tab key would
 * miss all others in some browsers.
 */
const { words, isSearching, foundOptions, stayingOptions, shownOptions } = useOptionSearch(
  () => options,
  () => (single ? chosenValues.value : []),
)

/**
 * Words of the line above the options, and the longest that it has to keep room for.
 */
const { count, longestCount } = useOptionCount(() => ({
  nouns,
  isSingle: single,
  isSearching: isSearching.value,
  options,
  chosenOptions: chosenOptions.value,
  foundOptions: foundOptions.value,
  stayingOptions: stayingOptions.value,
}))

/**
 * Chosen options that people do not see in the list: in a box all of them, because it shows only a part of
 * the options, otherwise those that do not fit the search.
 */
const namedOptions = computed(() =>
  chosenOptions.value.filter((option) => scrolls || !shownOptions.value.includes(option)),
)

/**
 * Whether the list belongs to a filter, in which nobody has to choose anything.
 */
const isFilter = isInFilter()

/**
 * What the group says about itself. It leaves the error message to its checkboxes, because screen readers
 * often leave out the description of a group.
 */
const groupAttributes = computed(() => {
  const groupHintId = hint && hintId.value
  if (!single) return { 'aria-describedby': referTo(ariaDescribedby, groupHintId) }
  return {
    role: 'radiogroup',
    'aria-required': !(optional || isFilter) || undefined,
    'aria-invalid': Boolean(error),
    'aria-describedby': referTo(ariaDescribedby, groupHintId, error && errorId.value),
  }
})

/**
 * What screen readers read out while people search.
 */
const { words: spokenWords, say, clear: fallSilent } = useSpokenLine(PAUSE)

/**
 * How often a button has cleared the form around the list.
 */
const clearings = useClearedForm(() => frame.value!, beginAnew)

/**
 * Connects the input of an option with the list. The first one that shows has the id of the list, because
 * the error summary leads there.
 *
 * @param optionValue - Value of the option.
 * @returns Attributes for the input.
 */
function connectInput(optionValue: string): Record<string, unknown> {
  const isFirst = optionValue === shownOptions.value[0]?.value
  return {
    id: isFirst ? id : undefined,
    'aria-describedby': (!single && error && errorId.value) || undefined,
    'aria-invalid': single ? undefined : Boolean(error),
  }
}

/**
 * Lets screen readers read out the line above the options, as it is when people stop writing.
 */
function sayCountLater(): void {
  say(count)
}

/**
 * Ends the search, so that all options show again.
 */
function endSearch(): void {
  words.value = ''
  fallSilent()
}

/**
 * Begins anew when a button has cleared the form, with the answer that the browser shows then.
 *
 * @param event - Event of the form. An app that prevents it sets the answer itself.
 */
function beginAnew({ defaultPrevented }: Event): void {
  const firstAnswer = readFirstAnswer(frame.value!)
  if (!defaultPrevented) model.value = (single ? (firstAnswer[0] ?? '') : firstAnswer) as Answer
  endSearch()
}

shareRows({
  answer: model,
  isSingle: toRef(() => single),
  name: toRef(() => name ?? groupId.value),
  shownValues: computed(() => new Set(shownOptions.value.map((option) => option.value))),
  connectInput,
})

watch(
  () => error,
  () => error && endSearch(),
)
watch(chosenOptions, () => spokenWords.value && fallSilent())
useHeldPageEnd(
  () => frame.value!,
  () => chosenOptions.value,
)

warnWhen(
  () => new Set(options.map((option) => option.value)).size < options.length,
  'Every option of a selection list needs a value of its own and stands there only once.',
)
</script>

<template>
  <LabeledGroup
    v-bind="groupAttributes"
    :legend
    :hint
    :hint-id
    :error
    :error-id
    :optional
    :as-page-title
  >
    <div
      ref="frame"
      class="selection-list"
      :class="{ 'selection-list-scrolling': scrolls }"
      :data-one="nouns.one"
      :data-many="nouns.many"
      :data-searching="isSearching || undefined"
    >
      <SkipLink v-if="scrolls" :end-id="`${groupId}-end`" :label="nameSkipLink(nouns)" />
      <OptionSearch
        :id="shownOptions.length === 0 && id ? id : `${groupId}-search`"
        v-model="words"
        :label="nameSearch(nouns)"
        @input="sayCountLater"
      />
      <p class="selection-list-count" :data-words="longestCount">{{ count }}</p>
      <OptionBox v-if="scrolls" :options :words :clearings />
      <FrequentOptions
        v-else
        :options
        :number="first"
        :title="firstTitle"
        :chosen-values
        :nouns
        :is-searching
        :clearings
      />
      <ChosenNames
        v-if="scrolls || !single"
        :label="scrolls ? CHOSEN_LABEL : CHOSEN_BESIDES_LABEL"
        :options="namedOptions"
      />
      <p :id="scrolls ? `${groupId}-end` : undefined" class="visually-hidden" role="status">
        {{ spokenWords }}
      </p>
    </div>
  </LabeledGroup>
</template>
