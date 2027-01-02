# AGENTS.md

Central instructions for AI agents working in this repository. The key words MUST, MUST NOT, SHOULD, SHOULD NOT and MAY are used as described in [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119).

## Goal

This repository holds **InCL Vue** ("Inclusive Component Library for Vue"): the components of the design system of **Digitale Barrierefreiheit e.V.** for apps with Vue and Nuxt, to be published as `@digitale-barrierefreiheit/vue`. The association is a German non-profit (eingetragener Verein) in Nuremberg that promotes the accessibility of digital products in German-speaking regions. InCL Vue is one of three component libraries; those for iOS and Android are projects of their own.

- **It does what the design system specifies.** The manual describes every component with its interface for Vue; this library builds it, no more and no less.
- **It is easy to use.** An app adds one plugin (Vue) or one module (Nuxt) and finds every component in its templates. The plugin also works in VitePress, because the manual may show components of this library in its examples. What apps easily forget, the components do by themselves: ids, descriptions, focus, keys and announcements.
- **It is accessible.** A barrier in a component is a barrier in every app that uses it, and undermines the association's credibility. Accessibility is never traded for visual design, convenience or speed.
- **It is simple.** Small parts with clear names, code that reads nearly like natural language, and tests for everything.

**The demo** (`demo/`) shows what an app with this library looks like. People switch between the four looks of its frame, and a page for every domain holds all components in their variants and states.

New components follow the manual. The contract test reports every component that the manual specifies and this library does not have yet as "todo".

## The design system is the contract

The design system is the sibling checkout `../design-system`; its `AGENTS.md` describes how it works. It specifies how components look and behave and delivers their CSS as `@digitale-barrierefreiheit/css`; this library turns both into components (D-083 in its `DECISIONS.md`).

- Every component has a page in `../design-system/docs/komponenten/`. The section „Schnittstelle: Vue und Nuxt“ decides on names, props, models, events and slots, „Schnittstelle: CSS-Klassen“ on the HTML, and the sections before them on states, keys, focus and what screen readers read out. All of it is binding, also rules marked „(Vorschlag)“, although these may still change.
- Read the whole page before you build or change a component, not only its samples.
- A component MUST NOT offer anything that its page does not specify. If a page contradicts itself, leaves something open or would lead to a barrier, ask the requester: the page changes first, then the component. Never guess and never deviate without saying so.
- **Look belongs there.** This library has no styles of its own: no `<style>` blocks, no `style` attributes apart from a value that a page of the manual asks for, such as the format of the pictures in a carousel, no class names that the CSS package does not know, and no utility classes of Tailwind CSS, not even in the test app and in the demo. The style sheet of the test app holds only what the manual asks apps to write, such as the place of a column beside the text, and that of the demo only the strip above its frame. A component that has the right HTML and still looks wrong is a finding for the design system.
- **Behavior belongs here.** Every script that a component needs is written in this library, such as the Enter key on toggle buttons or the links of an error summary. The manual shows scripts for websites without Vue; components do the same and stay silent where such a script has already answered a key (`defaultPrevented`).
- Symbols are the classes `icon icon-<name>`; `../design-system/icons/icons.json` lists the names.
- Agents MUST NOT change anything in `../design-system` unless the requester asks for it. Report findings instead.
- `package.json` links the CSS from the working tree of the design system, and `src/__tests__/contract.spec.ts` reads its manual. Others may be working there, and every change arrives here at once. If a test fails for no apparent reason, look first whether something has just changed there.

## Language

- Code, identifiers, file names, doc comments, commit messages and the documents of this repository are English, in American spelling.
- What people see or hear in an app is German. The few words that components bring themselves, such as „(freiwillig)“, „Fehler:“ or „(externer Link)“, are fixed by the manual, and each stands in one place of the code. Everything else comes from the app as a prop or a slot: components MUST NOT invent texts.
- German texts in tests, in the test app and in the demo address people with "du", as the manual does.

## Tech stack

- **Vue 3** single-file components with `<script setup lang="ts">` and **TypeScript**. Vue is the only dependency at runtime, except for the rich text editor.
- **Tiptap 3** for the text in this editor, as in the manual. Only `src/rich-text/editing/` imports it, a folder that apps load once an editor stands on the page. Everything else takes no more than types from there.
- A **Nuxt 4** module in `src/nuxt/`, and a Vue plugin for apps without Nuxt.
- **Tailwind CSS 4** belongs to the CSS of the design system. It runs in the apps, here only in `tests/app` and in the demo.
- **Vite** builds plain ES modules in the structure of `src/`, from which an app bundles only what it uses. **vue-tsc** checks the types and writes them to `dist/`.
- **Vitest** with Vue Test Utils for unit and component tests, **Playwright** with axe-core for end-to-end tests.
- **ESLint** for the rules below, **Prettier** for the format.

All dependencies SHOULD be at their latest stable versions and are not pinned to exact ones; Dependabot proposes updates every Monday (`.github/dependabot.yml`). Follow the official documentation of the installed versions rather than memory. One major version is held back on purpose: **TypeScript 6**, because TypeScript 7, the native port, offers no compiler API yet, which vue-tsc and typescript-eslint need. As soon as they support it, remove the exception in `.github/dependabot.yml` too.

Add a development dependency only if Vue, Vite or the web platform cannot reasonably do the job. A dependency at runtime MUST NOT be added without the requester's approval, and it has to stand in the `package.json` of the design system first: online, the manual builds this library with its own packages alone, and its next publication would fail without it. Install nothing system-wide: Node.js comes from NVM (`engines` in `package.json` names the versions), other tools run in Docker.

## Commands

| Purpose                                                                   | Command                                   |
| ------------------------------------------------------------------------- | ----------------------------------------- |
| Install dependencies                                                      | `npm ci`                                  |
| Run unit and component tests again with every change (TDD)                | `npx vitest`                              |
| Run a single test file                                                    | `npx vitest run <path>`                   |
| Check the types                                                           | `npm run typecheck`                       |
| Check the code with ESLint and Prettier                                   | `npm run lint`                            |
| Correct what ESLint and Prettier can correct                              | `npm run format`                          |
| Build the library into `dist/`                                            | `npm run build`                           |
| Run all tests                                                             | `npm test`                                |
| Run a single end-to-end test file against test app and demo as built last | `npx playwright test <path>`              |
| Open the demo on http://localhost:3000/demo/                              | `npm run build && npx nuxt dev demo`      |
| Build the demo into `demo/.output/public/`, as it is published            | `npm run build && npx nuxt generate demo` |
| Serve the demo as built last on http://localhost:4381/demo/               | `node demo/serve.ts`                      |
| Try the components in the test app on http://localhost:3000               | `npm run build && npx nuxt dev tests/app` |

`npm test` runs the unit tests, builds the library, builds the test app and the demo with it, checks the types of both and opens them with Playwright, the test app on port 4380 and the demo on port 4381. Playwright uses the Chromium at `CHROME_PATH`; without it, install a browser once with `npx playwright install chromium`.

GitHub checks code style, types and all tests on every push and every pull request (`.github/workflows/tests.yml`), beside the design system as it is published there. A change that needs something new from the design system is therefore pushed after it.

## Project structure

```text
.github/             Checks of every push on GitHub, and weekly proposals for updates
src/
  components.ts      The one list of public components, from which imports, plugin and module learn
                     their names
  index.ts           Everything that an app can import
  plugin.ts          Vue plugin that registers the components
  head.ts            Script for the <head>, which shows what people have chosen before a page is painted
  nuxt/              Nuxt module, which adds the components and this script, and its plugin, which lets
                     <NuxtLink> render the links
  app-frame/         Frame of an app: its head, its areas in a column that shrinks to symbols, and the
                     account
  website-frame/     Header and footer of a website
  colors/            Light and dark mode, more contrast, and the switches for both
  actions/           Buttons
  toolbars/          Toolbars and ribbons, gray buttons that say why, and the ways between bar and text
  links/             Links, link lists and calls to action
  navigation/        Navigations, skip link, breadcrumbs and pagination, and what happens when people
                     open another page of an app or come back
  badges/            Words and numbers right behind a name
  cards/             Cards and their lists
  collections/       Lists of posts, events and everything else that grows
  description-lists/ Facts about one thing
  carousels/         Carousels, what people see of their items, and the steps from one item to the next
  disclosures/       Disclosures and accordions
  tabs/              Tabs, the address that names the open section, and how people keep their place when
                     the names become links
  trees/             Trees with their branches and entries, and which branches open by themselves
  data-tables/       Tables that people sort and filter, and whose rows they choose for an action
  choices/           Checkboxes, radio buttons, toggle buttons, segmented buttons and switches, with
                     their groups
  fields/            Text field, text area, dropdown and code field
  passwords/         Password field: what a password needs, a suggestion, and how people see what they write
  rich-text/         Editor for longer texts with its toolbar, its list of keys and its dialog for links;
                     `editing/` holds everything that needs Tiptap
  selection/         Long list of options with a search, from which people choose one or several
  dialogs/           Dialogs, and where the focus goes when they open, close or show an error
  popovers/          Popovers, also those that other components open
  tooltips/          Names of symbols that stand without words
  callouts/          Speech bubbles that explain something new
  progress/          Loading sign, bar for something that takes its time, and goal
  notices/           Notices, how they come into view and give the focus back, and the error summary
  shared/            What several of these domains need, such as ids, hints, error messages, sentences
                     for screen readers, presses that must not count twice, the router of the app, places
                     in the window that must not move, and choices that the browser remembers
  __tests__/         Tests of the library as a whole: the contract with the manual, the plugin, the
                     HTML from the server and the README; also what all tests share
demo/
  nuxt.config.ts     How the demo is built: as finished pages below /demo/
  licenses.ts        Writes the licenses of all programs of others in the demo into one file
  serve.ts           Serves the built demo as GitHub Pages does, for tests and for a look at it
  app/
    pages/           Pages of the invented app „Prüfbuch“, of a small app and of a website
    layouts/         Their frames
    frame/           Strip with the switch between the four looks, what the browser remembers of them,
                     and titles, places and addresses that all pages need
    showcase/        What the pages of the components share, and the list of these pages
    defects/, inspections/, reports/, loans/, organisations/, …
                     Invented entries, one folder for each domain
tests/
  app/               Nuxt app that uses the built library like any other app, with a server of its own. It
                     is no demo but a fixture of the tests
  e2e/               End-to-end tests of that app
  demo/              End-to-end tests of the demo
lint/                ESLint rules of this project about comments
```

## Building a component

- A public component is called `Dbf<Name>`, lives in the folder of its domain and stands in `src/components.ts`. Everything else is internal: it has no prefix, and apps cannot import it.
- Declare the interface with `defineProps`, `defineModel`, `defineEmits` and `defineSlots`. Destructure the props with their defaults, and name each default with `@default`.
- Native attributes that an app writes on a component reach the element that they are about: `name` or `autocomplete` the input, not the frame around it (`inheritAttrs: false` and `v-bind="$attrs"`). Their types come from `src/shared/native-attributes.ts`.
- An `aria-describedby` of the app adds to the descriptions of the component (`referTo()`) and never replaces them.
- Ids come from `useControlIds()` or `useId()`, so that server and browser give the same ones. A group gives ids to the choices in its slot, which it reads with `useSlotNodes()`, and shares its state with `provide()` and `inject()`.
- **Rendering on the server is essential.** Its HTML is complete, with answers, hints, errors and references. Code that needs the browser runs in event handlers, in `onMounted()` or in watchers that run after rendering, never during setup. Whatever HTML can do without JavaScript, such as sending a form, works without it.
- What people answer, open or close before the scripts have arrived stays as it is, although Vue would set it back while it takes over the page (`vEarlyChoices`, `UnfoldingArea.vue`).
- An app can keep a page for later (`<KeepAlive>`). Whatever lies above the page, such as a dialog, closes when people leave it (`onDeactivated()`). Otherwise it stands above the next page, or does not open any more after people have come back.
- The library does not import `vue-router`. Components find the router of the app with `useRoutedApp()`, and work without one.
- An element that screen readers read out when it changes (`role="status"`, `role="alert"`) stays on the page while it is empty, because they only notice changes in an element that they know. A sentence that only screen readers get comes from `useSpokenLine()`: a moment later than everything else, so that they do not miss it, and gone again before people come across it while they read.
- Hands tremble, and people press twice. Whatever opens, closes or replaces something lets the second press do nothing (`ignoreSecondPress()`, `ignoreDoubleClicks()`), and a held Enter key counts once (`ignoreHeldEnter()`).
- Types rule out a wrong use wherever they can. Where they cannot and people would be left without help, `warnWhen()` tells the developer. An app built for production stays silent.
- Some programs for speech input write into a field without telling the page. Every field for a text takes that over with `useUnreportedText()`, or the app would never know of it, and Vue would set it back as soon as it draws the input anew. For the same reason whatever changes by itself beside an input, such as a line for screen readers, is a component of its own (`src/passwords/PasswordStatus.vue`).
- Vue drops a line break between two elements, which would be a space in HTML. Where their words stand in one line, write `{{ ' ' }}` between them.
- Components MUST NOT send requests, load anything or store anything, such as cookies or local storage. The one exception is how people want pages to look: light or dark, with more contrast, with a narrow column. The browser remembers that on the device (`src/shared/stored-choice.ts`), because the manual asks for it, and `src/head.ts` shows it before the page is painted.

Good examples: `src/links/DbfLinkList.vue` (the simplest one), `src/fields/DbfTextArea.vue` (a field), `src/choices/DbfCheckboxGroup.vue` (a group).

## The demo

- It is for people who want to see what the design system looks like in an app, and for everyone who tests the components on a device. It follows the rules of the manual for every page, also where the library cannot enforce them.
- **Its address** is https://design.digitale-barrierefreiheit.org/demo/, below the manual. Only the repository of the design system can publish there: its workflow fetches this repository, builds the demo and adds it to the manual. A push here alone changes nothing there.
- It therefore works without a server: every page is finished when it is published, and what people enter stays in the memory of their browser until they load a page anew. After that the address of a new entry leads nowhere, and GitHub Pages answers with the manual's page for missing addresses.
- Nuxt adds `/demo/` to addresses only in links. Files, pictures in an object and the `action` of a form need `useRuntimeConfig().app.baseURL`.
- Everything in it is invented and has to look so: organizations such as „Bücherei Musterstadt“, people such as „Kim Beispiel“, and addresses below `example.org`. Only the association is real, in the footer of the website and in links to its pages. Where the demo asks for a password, it advises against one that people really use.
- **The logos** of the association come from `../design-system/brand/logo`. They are under no license, so no copy of them MUST ever get into this repository. The drawings are those of the test app.
- The demo brings programs of others along. `demo/licenses.ts` collects their licenses, and the help links to the list.

## Accessibility

- **WCAG 2.2 level AA is the minimum** for every component in every state. Level AAA SHOULD be met wherever feasible, e.g. targets of 44 × 44 CSS pixels.
- Native HTML first, ARIA only where HTML has no means. Links lead somewhere, buttons start an action; never swap their roles. What stays on until it is switched off is a checkbox or a radio button, never a `<button>` with `aria-pressed`.
- Only links and controls listen for clicks on themselves. NVDA says „anklickbar“ before every text in any other element that does, so for larger parts of a page, such as a navigation, the document listens (`useClicksWithin()`).
- The browser never checks an answer itself, because it would do so in its own words and often before anyone has made a mistake: never `required`, `pattern`, `minlength`, `maxlength` or the types `email`, `url` and `number`. The form checks the answers and says what is wrong through `error` and `DbfErrorSummary`.
- Never `placeholder`, which disappears while people type, and never `target`: every link opens in the same tab.
- Whatever is not available says why.
- The focus only moves where people expect it, such as to the error summary after they have sent a form, to the title of a page that they have opened, or, when a notice closes with the focus in it, back to the button or field that they used before.
- The page only scrolls by itself after an action of people, such as to the notice that tells its result, and no longer once they have gone on. What they read, and a title that they click, stays in its place when something around it opens, closes or gets another width.
- Nothing closes by itself, except the open section of an accordion when people open another one, and nothing flashes.
- Automated tests find only part of all barriers. After a visible change, look at the demo and the test app: with the keyboard alone, 320 CSS pixels wide, with 200 % text, in light and dark mode, in a contrast theme and without JavaScript. Tell the requester which checks with screen readers are still open.

## Test-driven development

Everything MUST be tested, and the tests come first:

1. Write a test that describes the intended behavior, run it and see it fail for the expected reason.
2. Write the simplest implementation that makes it pass.
3. Refactor while all tests stay green.

- Tests live in `__tests__` folders next to the code: `<Unit>.spec.ts` for unit and component tests (Vitest), `<topic>.e2e.spec.ts` in `tests/e2e/` for what only a real browser can show, such as focus, scrolling, keys and pages without JavaScript (Playwright), and in `tests/demo/` for the demo.
- jsdom neither draws nor scrolls a page. Whatever depends on that also needs an end-to-end test. Such a test opens the page with `openPage()`, which waits for the scripts, and measures only after the last thing that happens, such as the move of the focus: a value that is right for a moment proves nothing.
- Component tests take the samples of the manual: they render the one for Vue and compare it with the one in HTML (`renderExample()` and `canonicalize()` in `src/__tests__/examples.ts`). States, keys and announcements have tests of their own.
- `src/__tests__/contract.spec.ts` compares the interface of every component with the manual. It fails as soon as either of them changes alone.
- A warning that no test expects lets the test fail; `expectWarning()` expects one.
- A new public component also gets a place in `src/__tests__/server-rendering.spec.ts`, on a page of `tests/app` and in the demo, where a test looks for it. On the pages axe-core checks it in light and dark mode, every class has to exist in the CSS of the design system, and the console has to stay empty.
- What jsdom does not know, such as popovers and dialogs, is played by stand-ins in `src/__tests__/`. Whether a browser does the same is a question for an end-to-end test.
- `tests/app/app/components/WrongUse.vue` collects mistakes that the types have to find. `PlainModels.vue` beside it uses every model with a plain `ref`, which they have to accept.
- Logic is tested in all branches. Test code follows the same rules as all other code.

## Architecture and code

### Structure

- Every module, component, class, method and function MUST have **exactly one responsibility** at its level of abstraction. If describing it needs an "and", split it.
- Everything MUST be small and simple: as little as possible, as much as needed. Do not write code for needs that nobody has yet.
- Folders follow the domains of the design system, not technical kinds: no folders such as `utils`, `helpers` or `composables`. What several components of a domain share becomes a module there; only what several domains need goes into `shared/`.
- Use well-known patterns and the best practices of Vue: composables (`use…`), functional components, directives, dependency injection.
- Types are precise. Avoid `any`; use `unknown` where a type is not known.

### Names and comments

- Names MUST say clearly, in the words of the domain, what something is and what it is for, so that the code reads nearly like natural language: `findAvailableControl(control)`, `warnWhen(() => disabled && !hint, …)`. Avoid unclear abbreviations and generic names such as `data`, `info` or `helper`.
- **Inline comments are not allowed**, neither in TypeScript nor in templates, CSS or configuration files. Directives that tools require in comment form, such as `@vue-expect-error`, are exempt.
- **Every module, component, class, interface, type, function, method, property, field and constant MUST have a doc comment** (`/** … */`), whether exported or not, including `private` and `protected` members and test code.
- Doc comments describe purpose and contract: what something is, what it is for, why it is needed where that may surprise, and its parameters, return value and errors (`@param`, `@returns`, `@throws`). They do not describe how it works.
- TypeScript files start with a module doc comment (`@module`), workflows with a comment that says what they are for. The script of a component starts with the doc comment of the component, and every member of its props, events and slots has one, because editors show it to the developers of the apps.

ESLint checks these rules as far as it can. Never switch off a rule without asking.

### Formatting

Prettier (`.prettierrc.json`: no semicolons, single quotes, 100 characters per line) and `.editorconfig` (UTF-8, two spaces) define the format. `npm run format` applies it.

## Publication

The code is public at https://github.com/digitale-barrierefreiheit/incl-vue under the [MIT license](LICENSE).

The package is not on npm yet. `"private": true` in `package.json` keeps anyone from publishing it by mistake, until the association decides on the first release. Agents MUST NOT publish anything without being asked.

`npm pack` builds the library and packs it as npm would publish it. Once it is published, versions follow [Semantic Versioning](https://semver.org): to remove or rename a prop, a model, an event, a slot or a component is a breaking change.

## Definition of done

A task is done when:

- [ ] the component does what its page in the manual says, and the requester knows every open question and every finding for the design system,
- [ ] the tests were written first, and `npm test` passes,
- [ ] `npm run typecheck` and `npm run lint` report no problems,
- [ ] visible changes were checked as described under Accessibility, or the requester was told which checks are still open,
- [ ] every declaration has a doc comment, and there are no inline comments,
- [ ] `README.md` and this file are up to date.

## Git

- Commit, push and open pull requests only when asked.
- Commit messages are one English sentence in the past tense ending with a period, e.g. `Added the error summary.`
- Code, commits, issues and pull requests MUST NOT carry any note about AI tools that took part: no co-author lines or other trailers, nothing such as "Generated with …", even if a tool adds it by default.
- Never commit generated files such as `dist/`, and never secrets, personal data or details of internal systems: the repository is public, and what was pushed once cannot be taken back.

## About this file

- `AGENTS.md` is the single source of instructions for all AI agents. Files for single tools, such as `CLAUDE.md`, only refer to it.
- Keep it current: a change to conventions, commands or structure updates this file in the same commit.
