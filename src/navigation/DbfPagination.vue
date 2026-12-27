<script setup lang="ts">
/**
 * Pagination: links that lead page by page through a long list, such as search results. It stands right
 * below the list and decides itself for which pages it has room.
 */
import { computed } from 'vue'
import DbfLink from '../links/DbfLink.vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { usePageTurns } from './page-turn.ts'
import { listShownPages } from './shown-pages.ts'

const {
  label,
  page,
  pages,
  to,
  currentInBox = false,
} = defineProps<
  ElementAttributes & {
    /** Name of the pagination for screen readers: what stands on the pages. */
    label: string
    /** Number of the current page. The first one is `1`. */
    page: number
    /** How many pages there are. With a single one the component shows nothing. */
    pages: number
    /** Returns the address of a page by its number. */
    to: (page: number) => string
    /**
     * Whether the number of the current page stands in a filled box instead of above a bar.
     *
     * @default false
     */
    currentInBox?: boolean
  }
>()

/**
 * Pages to which the numbers lead.
 */
const shownPages = computed(() => listShownPages(page, pages))

/**
 * Marks the link to the current page for screen readers. A router would mark all of them where the addresses
 * differ only in their query.
 *
 * @param number - Number of the page to which a link leads.
 * @returns The mark, or `undefined` for every other page.
 */
function markCurrent(number: number): 'page' | undefined {
  return number === page ? 'page' : undefined
}

/**
 * Lets the page that people choose begin like every other new page.
 */
const followTurn = usePageTurns(() => page)

warnWhen(
  () => !(page >= 1 && page <= Math.max(pages, 1)),
  'The `page` of a pagination lies between 1 and `pages`.',
)
</script>

<template>
  <nav
    v-if="pages > 1"
    class="pagination"
    :class="{ 'pagination-current-in-box': currentInBox }"
    :aria-label="label"
  >
    <DbfLink
      v-if="page > 1"
      class="pagination-previous"
      :to="to(page - 1)"
      :aria-current="markCurrent(page - 1)"
      @click="followTurn"
    >
      Vorige Seite
    </DbfLink>
    <ul class="pagination-list">
      <template v-for="{ number, followsGap } in shownPages" :key="number">
        <li v-if="followsGap" class="pagination-gap" aria-hidden="true">…</li>
        <li>
          <DbfLink :to="to(number)" :aria-current="markCurrent(number)" @click="followTurn">
            <span class="visually-hidden">Seite </span>{{ number }}
          </DbfLink>
        </li>
      </template>
    </ul>
    <DbfLink
      v-if="page < pages"
      class="pagination-next"
      :to="to(page + 1)"
      :aria-current="markCurrent(page + 1)"
      @click="followTurn"
    >
      Nächste Seite
    </DbfLink>
  </nav>
</template>
