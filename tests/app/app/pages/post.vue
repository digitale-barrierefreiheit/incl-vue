<script setup lang="ts">
/**
 * Page on which people write a post and a note about it. With `?sent` in its address the server answers as if someone
 * had sent the empty form without JavaScript. With `?older` they change a post from another editor, which has a picture.
 */

/**
 * What the address of the page asks for.
 */
const { query } = useRoute()

/**
 * Text from another editor.
 */
const OLDER_TEXT =
  '<h1>Unser Garten</h1><p>Der <em>Apfelbaum</em> blüht.</p><p><img src="/pictures/tree.svg" alt="Ein Baum"></p><blockquote><p>Komm vorbei!</p></blockquote>'

/**
 * What people have written so far.
 */
const post = reactive({ title: '', text: 'older' in query ? OLDER_TEXT : '', note: '' })

/**
 * Errors in the answers when the form was last sent.
 */
const errors = ref<Record<string, string>>('sent' in query ? findErrors() : {})

useHead({
  title: () => (Object.keys(errors.value).length > 0 ? 'Fehler: Beitrag' : 'Beitrag schreiben'),
})

/**
 * Checks the answers.
 *
 * @returns An error message for every wrong answer by the id of its field.
 */
function findErrors(): Record<string, string> {
  return {
    ...(!post.title && { title: 'Gib deinem Beitrag einen Titel.' }),
    ...(!post.text && { text: 'Schreib den Text deines Beitrags.' }),
  }
}
</script>

<template>
  <h1>Beitrag schreiben</h1>
  <form class="form" action="/post" novalidate @submit.prevent="errors = findErrors()">
    <DbfErrorSummary title="Dein Beitrag wurde nicht gespeichert." :errors />
    <DbfTextField
      id="title"
      v-model="post.title"
      label="Titel"
      :error="errors.title"
      autocomplete="off"
      name="title"
    />
    <DbfRichTextEditor
      id="text"
      v-model="post.text"
      label="Text des Beitrags"
      hint="Gib jedem Abschnitt eine Überschrift."
      :error="errors.text"
      subheadings
      english
      name="text"
    />
    <DbfRichTextEditor
      v-model="post.note"
      label="Notiz für die Redaktion"
      optional
      look="in-frame"
      labels="symbols"
      name="note"
    />
    <div class="actions">
      <DbfButton type="submit">Beitrag speichern</DbfButton>
    </div>
  </form>
</template>
