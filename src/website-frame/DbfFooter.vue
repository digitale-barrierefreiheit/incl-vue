<script setup lang="ts">
/**
 * Footer: the end of every page of a website. It says who is responsible for the website and how to reach them, and leads
 * to what the law asks for.
 */
import { useTemplateRef } from 'vue'
import { limitAreas } from '../navigation/marked-area.ts'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import type { PictureVersions } from '../shared/picture.ts'
import HomeLink from './HomeLink.vue'

const {
  logo,
  name = 'Digitale Barrierefreiheit e.V.',
  motto = 'Inklusion beginnt online',
} = defineProps<
  ElementAttributes & {
    /** Addresses of the logo, for light and for dark surfaces. */
    logo: PictureVersions
    /**
     * Name in the logo, for people who do not see it.
     *
     * @default 'Digitale Barrierefreiheit e.V.'
     */
    name?: string
    /**
     * Motto below the logo.
     *
     * @default 'Inklusion beginnt online'
     */
    motto?: string
  }
>()

defineSlots<{
  /** Address, phone and mail, as text that people can copy. */
  contact(): unknown
  /** One or two groups of links, each a navigation with one list that has a title. */
  default?(): unknown
  /** Rows of links below, the last one with what the law asks for. */
  rows(): unknown
}>()

/**
 * The footer on the page.
 */
const footer = useTemplateRef('footer')

limitAreas(() => false)
warnWhen(
  () => !footer.value!.querySelector('.footer-parts ~ * a'),
  'The slot `rows` needs links, the last ones to what the law asks for.',
)
</script>

<template>
  <footer ref="footer" class="footer">
    <div class="footer-content">
      <div class="footer-parts">
        <div class="footer-contact">
          <HomeLink :logo :name :width="240" :height="54" />
          <p class="footer-motto">{{ motto }}</p>
          <slot name="contact" />
        </div>
        <slot />
      </div>
      <slot name="rows" />
    </div>
  </footer>
</template>
