# InCL Vue

**Inclusive Component Library for Vue** – the components of the [design system](https://design.digitale-barrierefreiheit.org/) of [Digitale Barrierefreiheit e.V.](https://digitale-barrierefreiheit.org/) for apps with Vue 3.5 or Nuxt 4.

Forms, navigations and notices that everyone can use need many details that are easily forgotten: labels, hints and error messages that belong to their fields, keys that work, a focus in the right place, words for screen readers. These components bring them along. You add one plugin or one module, and write:

```vue-html
<DbfTextField
  v-model="email"
  label="E-Mail-Adresse"
  hint="An sie schicken wir die Bestätigung."
  :error="errors.email"
/>
```

In the [demo](https://design.digitale-barrierefreiheit.org/demo/) you see all components at work, in an app that you can try out.

> [!NOTE]
> Neither this library nor the CSS of the design system is published on npm yet. [Until then](#until-the-first-release), you install both from their repositories.

## Set up

You need three packages: the components, the CSS of the design system and [Tailwind CSS 4](https://tailwindcss.com/), on which the CSS builds.

```bash
npm install @digitale-barrierefreiheit/vue @digitale-barrierefreiheit/css tailwindcss @tailwindcss/vite
```

Import the CSS once in the style sheet of your app, after Tailwind CSS (`main.css` in the examples below):

```css
@import 'tailwindcss';
@import '@digitale-barrierefreiheit/css';
```

### Nuxt

Add the module to `nuxt.config.ts`:

```ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@digitale-barrierefreiheit/vue/nuxt'],
  css: ['~/assets/main.css'],
  app: { head: { htmlAttrs: { lang: 'de' } } },
  vite: { plugins: [tailwindcss()] },
})
```

All components are now known in your templates. Your app bundles only those that it uses, and `<NuxtLink>` renders their links. The module also adds [the script for the head](#the-script-for-the-head) to every page.

### Vue

Add Tailwind CSS to `vite.config.ts`:

```ts
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [vue(), tailwindcss()] })
```

Add the plugin where you create your app:

```ts
import { dbfComponents } from '@digitale-barrierefreiheit/vue'
import { createApp } from 'vue'
import App from './App.vue'
import './main.css'

createApp(App).use(dbfComponents).mount('#app')
```

The plugin registers all components. If your app needs only a few, leave the plugin out and import them where you use them:

```ts
import { DbfButton, DbfTextField } from '@digitale-barrierefreiheit/vue'
```

### The script for the head

People can choose dark mode or more contrast, and let the column of an app show only symbols. The browser remembers that, and a small script shows it before the page is painted. Otherwise a dark page would flash white every time it loads. Nuxt apps get the script from the module. If a Vue app has a `DbfHeader`, a `DbfAppFrame` or one of the two switches, copy the script into its folder for public files, again with every update:

```bash
cp node_modules/@digitale-barrierefreiheit/vue/dist/public/head.js public/dbf-head.js
```

Load it in the `<head>` of `index.html`, without `defer` and without `type="module"`:

```html
<script src="/dbf-head.js"></script>
```

### Until the first release

Clone both repositories side by side and pack this library. Pack it again whenever something has changed.

```bash
git clone https://github.com/digitale-barrierefreiheit/design-system.git
git clone https://github.com/digitale-barrierefreiheit/incl-vue.git
cd incl-vue
npm ci
npm pack
```

Then install the packed file and the CSS in your app, here with all three folders side by side:

```bash
npm install ../incl-vue/digitale-barrierefreiheit-vue-0.1.0.tgz ../design-system/packages/css tailwindcss @tailwindcss/vite
```

## Use the components

A page with a form that says what is wrong, at its top and at the field:

```vue
<script setup lang="ts">
import { ref } from 'vue'

const email = ref('')
const errors = ref<Record<string, string>>({})

function send(): void {
  errors.value = email.value ? {} : { email: 'Gib deine E-Mail-Adresse ein.' }
}
</script>

<template>
  <main class="section page-content stack">
    <h1>Anmeldung</h1>
    <form class="form" action="/anmeldung" novalidate @submit.prevent="send">
      <DbfErrorSummary title="Deine Anmeldung wurde nicht gesendet." :errors />
      <DbfTextField
        id="email"
        v-model="email"
        label="E-Mail-Adresse"
        hint="An sie schicken wir die Bestätigung."
        :error="errors.email"
        inputmode="email"
        autocomplete="email"
      />
      <div class="actions">
        <DbfButton type="submit">Anmelden</DbfButton>
      </div>
    </form>
  </main>
</template>
```

If someone sends the form without an address, the error summary takes the focus, screen readers read it out, and its link leads to the field. The field shows the same message, marks itself as invalid and names hint and message as its description.

The [manual](https://design.digitale-barrierefreiheit.org/komponenten/) (in German) shows when to use which component, how it looks and behaves, and all its props, models, events and slots. Your editor shows them, too, while you type.

| Component                                   | Use it for                                                                                         | Manual                                                                                        |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `DbfButton`                                 | an action; says when it is still going on and why it is not available                              | [Button](https://design.digitale-barrierefreiheit.org/komponenten/button)                     |
| `DbfLoading`                                | a part of a page that loads by itself                                                              | [Progress](https://design.digitale-barrierefreiheit.org/komponenten/progress)                 |
| `DbfProgress`                               | something that takes its time and whose progress is known, such as an upload                       | [Progress](https://design.digitale-barrierefreiheit.org/komponenten/progress)                 |
| `DbfGoal`                                   | how much of something has come together, such as donations                                         | [Progress](https://design.digitale-barrierefreiheit.org/komponenten/progress)                 |
| `DbfIconButton`                             | closing, searching or printing, shown as a symbol                                                  | [Button](https://design.digitale-barrierefreiheit.org/komponenten/button)                     |
| `DbfToggleButton`                           | something beside a content that is on or off, such as captions                                     | [Toggle Button](https://design.digitale-barrierefreiheit.org/komponenten/toggle-button)       |
| `DbfSegmentedButton`, `DbfSegment`          | one of two to four short choices, such as a view                                                   | [Segmented Button](https://design.digitale-barrierefreiheit.org/komponenten/segmented-button) |
| `DbfToolbar`, `DbfToolbarGroup`             | at least three buttons for the content right below them, such as those of a text editor            | [Toolbar](https://design.digitale-barrierefreiheit.org/komponenten/toolbar)                   |
| `DbfToolbarButton`                          | an action in a toolbar; says why if it can do nothing for now                                      | [Toolbar](https://design.digitale-barrierefreiheit.org/komponenten/toolbar)                   |
| `DbfRibbon`, `DbfRibbonTab`                 | more buttons than a toolbar has room for, on two to four tabs, for people who use them often       | [Ribbon](https://design.digitale-barrierefreiheit.org/komponenten/ribbon)                     |
| `DbfLink`                                   | a way to a page, a file, another website or a protected area                                       | [Link](https://design.digitale-barrierefreiheit.org/komponenten/link)                         |
| `DbfLinkList`                               | links that stand on their own                                                                      | [Link](https://design.digitale-barrierefreiheit.org/komponenten/link)                         |
| `DbfCallToAction`                           | the most important way to go on from a page                                                        | [Button](https://design.digitale-barrierefreiheit.org/komponenten/button)                     |
| `DbfAppFrame`, `DbfAppArea`                 | the frame of an app: its name, the organization, the areas in a column, the account and the colors | [App Frame](https://design.digitale-barrierefreiheit.org/komponenten/app-frame)               |
| `DbfHeader`                                 | the top of every page of a website: logo, areas, search, languages and the colors                  | [Header](https://design.digitale-barrierefreiheit.org/komponenten/header)                     |
| `DbfFooter`                                 | the end of every page of a website: how people reach you, and links that the law asks for          | [Footer](https://design.digitale-barrierefreiheit.org/komponenten/footer)                     |
| `DbfColorSchemeSwitch`, `DbfContrastSwitch` | dark mode and more contrast in another place, such as the settings; both frames above hold them    | [Header](https://design.digitale-barrierefreiheit.org/komponenten/header)                     |
| `DbfNavigation`, `DbfNavigationLink`        | the ways through an app: its areas, the pages of an area or the sections of a page                 | [Navigation](https://design.digitale-barrierefreiheit.org/komponenten/navigation)             |
| `DbfNavigationList`, `DbfNavigationGroup`   | the links of a navigation that belong together, always visible or behind a title that opens them   | [Navigation](https://design.digitale-barrierefreiheit.org/komponenten/navigation)             |
| `DbfSkipLink`                               | the first link of every page, which leads past the navigation to the content                       | [Navigation](https://design.digitale-barrierefreiheit.org/komponenten/navigation)             |
| `DbfBreadcrumbs`                            | the way from the start page to the current one, on websites with three levels or more              | [Breadcrumbs](https://design.digitale-barrierefreiheit.org/komponenten/breadcrumbs)           |
| `DbfPagination`                             | the pages of a long list, such as search results                                                   | [Pagination](https://design.digitale-barrierefreiheit.org/komponenten/pagination)             |
| `DbfBadge`, `DbfBadgeCount`                 | one word or a number behind a name, such as „Ausgebucht“ or how many messages are unread           | [Badge](https://design.digitale-barrierefreiheit.org/komponenten/badge)                       |
| `DbfCardList`, `DbfCard`                    | two to six topics, each in a few sentences                                                         | [Card](https://design.digitale-barrierefreiheit.org/komponenten/card)                         |
| `DbfCollection`, `DbfCollectionItem`        | posts, events and everything else that grows: pages to look through, the newest first              | [Collection](https://design.digitale-barrierefreiheit.org/komponenten/collection)             |
| `DbfDescriptionList`, `DbfDescription`      | facts about one thing, such as time, place and price of an event                                   | [Description List](https://design.digitale-barrierefreiheit.org/komponenten/description-list) |
| `DbfCarousel`, `DbfCarouselItem`            | three to seven pictures or cards that people look at one after the other in the same place         | [Carousel](https://design.digitale-barrierefreiheit.org/komponenten/carousel)                 |
| `DbfDisclosure`                             | something that only some people need, behind a title that opens it                                 | [Disclosure](https://design.digitale-barrierefreiheit.org/komponenten/disclosure)             |
| `DbfAccordion`                              | several disclosures below one another, such as frequent questions                                  | [Accordion](https://design.digitale-barrierefreiheit.org/komponenten/accordion)               |
| `DbfTree`, `DbfTreeBranch`                  | entries on two or three levels between which people often change, such as files in folders         | [Tree](https://design.digitale-barrierefreiheit.org/komponenten/tree)                         |
| `DbfTreeLink`                               | an entry of a tree, which leads to a file or to a page                                             | [Tree](https://design.digitale-barrierefreiheit.org/komponenten/tree)                         |
| `DbfDataTable`                              | many entries of one kind, such as files: people sort and filter them, and act on several at once   | [Data Table](https://design.digitale-barrierefreiheit.org/komponenten/data-table)             |
| `DbfTabs`, `DbfTab`                         | two to four sections of which most people need only one, such as instructions for their device     | [Tabs](https://design.digitale-barrierefreiheit.org/komponenten/tabs)                         |
| `DbfDialog`                                 | a question before something that nobody can undo, or a task with one to three fields               | [Dialog](https://design.digitale-barrierefreiheit.org/komponenten/dialog)                     |
| `DbfPopover`                                | a few settings or a short explanation, in a small surface that a button opens beside itself        | [Popover](https://design.digitale-barrierefreiheit.org/komponenten/popover)                   |
| `DbfCallout`                                | a speech bubble that explains something new on a page, until people close it                       | [Callout](https://design.digitale-barrierefreiheit.org/komponenten/callout)                   |
| `DbfNotice`                                 | what people need to know now, such as the result of an action                                      | [Notice](https://design.digitale-barrierefreiheit.org/komponenten/notice)                     |
| `DbfErrorSummary`                           | all errors of a form at its top, with links to the fields                                          | [Error Summary](https://design.digitale-barrierefreiheit.org/komponenten/error-summary)       |
| `DbfTextField`                              | an answer on one line                                                                              | [Text Field](https://design.digitale-barrierefreiheit.org/komponenten/text-field)             |
| `DbfTextArea`                               | an answer on several lines; counts the characters if there is a limit                              | [Text Area](https://design.digitale-barrierefreiheit.org/komponenten/text-area)               |
| `DbfPasswordField`                          | a password, which people can see; says which rules it meets and suggests a good one                | [Password Field](https://design.digitale-barrierefreiheit.org/komponenten/password-field)     |
| `DbfCodeField`                              | a code from a letter, a message or an app, in groups that are easy to compare                      | [Code Field](https://design.digitale-barrierefreiheit.org/komponenten/code-field)             |
| `DbfRichTextEditor`                         | a longer text with headings, lists and links that others read on a page, such as a post            | [Rich Text Editor](https://design.digitale-barrierefreiheit.org/komponenten/rich-text-editor) |
| `DbfDropdown`                               | one answer out of more than six                                                                    | [Dropdown](https://design.digitale-barrierefreiheit.org/komponenten/dropdown)                 |
| `DbfRadioGroup`, `DbfRadioButton`           | one answer out of a few                                                                            | [Radio Button](https://design.digitale-barrierefreiheit.org/komponenten/radio-button)         |
| `DbfCheckboxGroup`, `DbfCheckbox`           | several answers, or a single consent                                                               | [Checkbox](https://design.digitale-barrierefreiheit.org/komponenten/checkbox)                 |
| `DbfSelectionList`                          | one or several answers out of more than 15, such as languages, with a search                       | [Selection List](https://design.digitale-barrierefreiheit.org/komponenten/selection-list)     |
| `DbfSwitchGroup`, `DbfSwitch`               | settings that apply at once                                                                        | [Switch](https://design.digitale-barrierefreiheit.org/komponenten/switch)                     |

The online manual may not have the newest pages yet. They are in `docs/komponenten/` of the design system.

## Good to know

- **Layout** comes from classes of the design system, such as `page-content` for the content of a page, `form` for the fields of a form or `actions` for a row of buttons. Buttons and calls to action always stand in such a row; without it they become as wide as the form. The manual shows [all building blocks](https://design.digitale-barrierefreiheit.org/digital/bausteine).
- **Native attributes** and listeners, such as `autocomplete` or `@change`, go straight to the input or the button. `required` and other attributes with which the browser would check an answer are missing on purpose: your form does that, and says what is wrong in clear words.
- **Ids** come from the components. Give a field or a group an `id` only if something refers to it, such as the error summary.
- **Pages from the server** are complete and usable before JavaScript has loaded, or without it. What people answer or open in the meantime stays as it is.
- **The current page** is marked in every navigation without your help, with Nuxt as well as with Vue Router. When people open another page of your app, `DbfNavigation` closes its menu, in which only the group of the new page stays open, and moves the focus to the title of the new page, so that screen readers read it out. Leave out `<NuxtRouteAnnouncer>`, which would read out the title once more. The browser's back button leads people to the place and the link where they were, with the same groups open. With `v-model:open` your app alone decides which groups open and close with a new page.
- **The frame of an app** holds everything around a page: `<DbfAppFrame>` brings the link past the header, `<main id="inhalt">`, both switches for the colors and, if the column holds nothing but a list of areas, the button that shrinks it to symbols. Put it into the layout of your app and the pages into its slot. Each page begins with its `<h1>`. Leave `tenant` out on pages that belong to no organization, and the slot `areas`, too.
- **Signing out** sends a form to `signOutAction`, which works without JavaScript. If your app signs people out itself, listen with `@sign-out.prevent`.
- **A column beside the text** stays in the window with [`navigation-beside`](https://design.digitale-barrierefreiheit.org/komponenten/navigation#spalte-die-stehen-bleibt) in your CSS, and `DbfNavigation` does the rest: people see the current entry, if possible with its whole group, a title stays in its place when they open or close a group with it, and a double click on a link counts once.
- **A long list** with `DbfPagination` begins every page at its top, also in an app that changes only the articles. The focus moves to the title, so let the `<h1>` name the page: „Artikel, Seite 2 von 12“.
- **Tabs** write the chosen section into the address, so that people can share it and still find it after loading the page anew. A link that ends with the `id` of a section, or of something in it, opens that section. Leave your `v-model` empty at first: otherwise people would see the first section until the scripts have arrived, and only then the one that your app has chosen. In a narrow column the names are links above all sections.
- **Trees** mark the entry of the current page, and the branches around it are open from the start. The server looks for this entry in your template, also in a `v-for`, but not inside components of your own. Where the branches stand in such components, the first one is open as well, and those around the right one open only when the scripts have arrived.
- **Links** open pages of your app without loading them anew, with Nuxt as well as with Vue Router. If another component renders the links of your app, provide it: `app.provide(LINK_COMPONENT, MyLink)`.
- **Links to a field** need more than an address, because its label should come into view and its input should get the focus. The error summary does that by itself; your own buttons and links call `goToField('email')`.
- **Notices** that open after an action come into view by themselves, together with the button or field that started it, unless people have already gone on. Set `live`, so that screen readers read them out, and change the title with every attempt. If a notice appears by itself, for example because the connection is lost, set `unprompted`, and the page stays where it is. When a notice closes with the focus in it, the focus goes back to the button or field that people used before.
- **A deleted entry** makes room for a notice with `takes-focus` and a button that takes it back: the focus goes on to the title of the notice instead of getting lost with the entry.
- **Something that loads** has its place on the page all the time: `DbfLoading` and `DbfProgress` are empty while nothing goes on, but screen readers hear only what changes in an element that they already know. So switch them with `loading` and `running`, never with `v-if`.
- **A dialog** stays open after its button until your app closes it. So you can check the fields, or wait for your server with `loading`. „Abbrechen“ and the Escape key close it at once.
- **A callout** goes when people close it. Whether they see it again on their next visit is up to your app, because the components store nothing but how people want a page to look: remember it in the profile or in a cookie, which your server can read before it shows the page.
- **Toolbars and ribbons** keep the focus and the marked words in the text while people use them. After „Rückgängig“ or „Wiederholen“, give `v-model:status` a sentence that says what has changed, for people who do not see the text. A ribbon needs the `id` of the element that takes the focus, not of one around it.
- **A data table** sorts its rows itself, or tells your app the new order if there are several pages. Write the order and the filters into the address, so that people find the same table again. Without JavaScript the table sends them in forms: the order as `sortierung`, of which the last value counts, the chosen rows as `auswahl` and the action as `aktion`.
- **A text from the editor** is HTML, and anyone can change it on its way to your server. So let the server check it, as the [manual](https://design.digitale-barrierefreiheit.org/komponenten/rich-text-editor#schnittstelle-css-klassen) says, before a page shows it with `v-html`. Where the scripts do not come, people send plain text, of which every line becomes a paragraph. The editor builds on [Tiptap](https://tiptap.dev/), which your app loads only once an editor stands on the page.
- **Symbols without words** show their names in a tooltip. If your app has a link of its own with only a symbol, call `useTooltips()` in the component around it.
- **Pictures in a carousel** need their real `width` and `height`, also if another component such as `<NuxtImg>` shows them. The server then knows how much room they take, and nothing moves when they arrive. From the third picture on, browsers load them only shortly before people see them.
- **Mistakes** show early: the types find a field without a label, and in development the console warns, for example, about a field that is not available and does not say why. Turn on [`strictTemplates`](https://github.com/vuejs/language-tools/wiki/Vue-Compiler-Options#stricttemplates) for the strictest check.
- **Words** that components bring themselves, such as „(freiwillig)“ or „(externer Link)“, are German.

## Work on the library

You need Node.js 22, 24 or 26 (`engines` in `package.json` names the exact versions) and the [design system](https://github.com/digitale-barrierefreiheit/design-system) in the folder `design-system` beside this one.

```bash
npm ci
npx playwright install chromium
npx vitest
```

`npm ci` installs everything, the second command a browser for the end-to-end tests. `npx vitest` runs the unit tests again with every change.

| You want to …                                          | Command                                   |
| ------------------------------------------------------ | ----------------------------------------- |
| open the demo on http://localhost:3000/demo/           | `npm run build && npx nuxt dev demo`      |
| open the app of the tests on http://localhost:3000     | `npm run build && npx nuxt dev tests/app` |
| check types, code style and format                     | `npm run typecheck && npm run lint`       |
| run all tests, also those in a browser                 | `npm test`                                |
| build the library                                      | `npm run build`                           |
| build the demo as static pages (`demo/.output/public`) | `npm run build && npx nuxt generate demo` |

GitHub runs all checks and tests on every push and every pull request.

The demo is a good place to see how a whole app fits together: the frame in `demo/app/layouts/`, a form in several steps in `demo/app/pages/[organisation]/pruefungen/neu/`, a table with filters in `demo/app/pages/[organisation]/maengel/`.

The manual comes first: it specifies every component, and a test compares both. If something is missing or wrong there, it is corrected there before the component changes. [AGENTS.md](AGENTS.md) explains how the library is built and which rules hold for its code – for people as well as for AI agents.

## License

[MIT](LICENSE). The CSS of the design system has [a license of its own](https://github.com/digitale-barrierefreiheit/design-system#licence). The logos of the association, which the demo takes from there, are under no license: they show that something comes from the association, so an app of yours needs a logo of its own.
