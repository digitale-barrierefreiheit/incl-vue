<script setup lang="ts">
/**
 * Frame of an app in the browser. It always shows people where they are and for whom they work: the name of the app, the
 * organisation, the areas, their account and how the page looks. In a wide window the areas stand in a column, which people
 * can shrink to symbols, in a narrow one under „Menü“. It also holds the link that leads past all of that to the content.
 */
import { computed, useTemplateRef } from 'vue'
import DbfNavigation from '../navigation/DbfNavigation.vue'
import DbfNavigationList from '../navigation/DbfNavigationList.vue'
import DbfSkipLink from '../navigation/DbfSkipLink.vue'
import { limitAreas } from '../navigation/marked-area.ts'
import { leadsToPage } from '../shared/destination.ts'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import type { AppIdentity } from './app-identity.ts'
import AppHeader from './AppHeader.vue'
import SmallAppHeader from './SmallAppHeader.vue'

defineOptions({ inheritAttrs: false })

const {
  name,
  to,
  logo,
  tenant,
  account,
  testEnvironment = false,
  variant = 'plain',
  tenantInColumn = false,
  owner = 'Digitale Barrierefreiheit e.V.',
} = defineProps<
  ElementAttributes &
    AppIdentity & {
      /**
       * How the frame looks: a plain bar and a pale column, a dark blue bar with a pale or a plain column, everything in
       * one column, or the header of a website for a small app with up to five areas.
       *
       * @default 'plain'
       */
      variant?: 'plain' | 'emphasis' | 'emphasis-plain-column' | 'one-column' | 'small'
      /**
       * Whether the organisation stands at the top of the column, where its name stays in view.
       *
       * @default false
       */
      tenantInColumn?: boolean
      /**
       * Who is responsible for the app, at the end of every page.
       *
       * @default 'Digitale Barrierefreiheit e.V.'
       */
      owner?: string
    }
>()

const emit = defineEmits<{
  /** Someone wants to sign out. The form then goes to `signOutAction`, unless the app prevents it and does it itself. */
  signOut: [event: SubmitEvent]
}>()

defineSlots<{
  /** The areas, each a `DbfAppArea`, also in groups. A page that belongs to no organisation has none. */
  areas?(): unknown
  /** Breadcrumbs, on deeper pages. */
  breadcrumbs?(): unknown
  /** Content of the page, which begins with its title. */
  default(): unknown
  /** Links to help, accessibility, imprint and privacy, the same ones on every page. */
  footer(): unknown
}>()

/**
 * Classes of every variant.
 */
const VARIANT_CLASSES = {
  plain: undefined,
  emphasis: 'app-frame-emphasis',
  'emphasis-plain-column': 'app-frame-emphasis app-frame-plain-column',
  'one-column': 'app-frame-in-one-column',
  small: undefined,
}

/**
 * Number of areas for which a small app has room.
 */
const AREAS_OF_SMALL_APP = 5

/**
 * The frame on the page.
 */
const frame = useTemplateRef('frame')

/**
 * What the header says.
 */
const identity = computed(() => ({
  name,
  to,
  logo,
  tenant,
  account,
  testEnvironment,
}))

/**
 * Counts what stands in the frame.
 *
 * @param selector - Selector of the elements.
 * @returns The number of elements on the page.
 */
function count(selector: string): number {
  return frame.value!.querySelectorAll(selector).length
}

limitAreas((link) => !leadsToPage(link, to))
warnWhen(
  () => count('.app-footer a') === 0,
  'The slot `footer` needs links to help, accessibility, imprint and privacy.',
)
warnWhen(
  () =>
    variant === 'small' && count('.header-areas .navigation-menu > ul > li') > AREAS_OF_SMALL_APP,
  'A small app has room for five areas. With more of them it needs another `variant`.',
)
warnWhen(
  () => count('.app-areas .navigation-menu > ul a:not(:has(> .app-area-name))') > 0,
  'Every area in the column needs a symbol. Use `DbfAppArea` for it.',
)
</script>

<template>
  <DbfSkipLink to="#inhalt" />
  <div v-bind="$attrs" ref="frame" class="app-frame" :class="VARIANT_CLASSES[variant]">
    <SmallAppHeader v-if="variant === 'small'" :identity @sign-out="emit('signOut', $event)">
      <template v-if="$slots.areas" #areas><slot name="areas" /></template>
    </SmallAppHeader>
    <AppHeader
      v-else
      :key="variant"
      :identity
      :in-one-column="variant === 'one-column'"
      :tenant-in-column
      @sign-out="emit('signOut', $event)"
    >
      <template v-if="$slots.areas" #areas><slot name="areas" /></template>
    </AppHeader>
    <slot name="breadcrumbs" />
    <main id="inhalt" class="app-content" tabindex="-1"><slot /></main>
    <footer class="app-footer">
      <DbfNavigation label="Über diese App" row secondary>
        <DbfNavigationList><slot name="footer" /></DbfNavigationList>
      </DbfNavigation>
      <p>{{ owner }}</p>
    </footer>
  </div>
</template>
