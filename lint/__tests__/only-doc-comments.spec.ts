/**
 * Checks the lint rule that allows no comments besides doc comments and directives of tools.
 *
 * @module
 */
import { onlyDocComments } from '../only-doc-comments.ts'
import { componentTester, moduleTester } from './rule-tester.ts'

moduleTester.run('only-doc-comments in modules', onlyDocComments, {
  valid: [
    { name: 'accepts a doc comment', code: '/** Number of columns. */\nconst columns = 3' },
    {
      name: 'accepts a directive of the linter',
      code: '// eslint-disable-next-line no-console\nconsole.log("ready")',
    },
    {
      name: 'accepts a directive of the type checker',
      code: '// @ts-expect-error A text is no number.\nconst columns: number = "three"',
    },
  ],
  invalid: [
    {
      name: 'reports a line comment',
      code: '// Number of columns.\nconst columns = 3',
      errors: [{ messageId: 'notADocComment', line: 1 }],
    },
    {
      name: 'reports a comment beside code',
      code: 'const columns = 3 // like the grid',
      errors: [{ messageId: 'notADocComment', line: 1 }],
    },
    {
      name: 'reports a block comment',
      code: '/* Number of columns. */\nconst columns = 3',
      errors: [{ messageId: 'notADocComment', line: 1 }],
    },
  ],
})

componentTester.run('only-doc-comments in components', onlyDocComments, {
  valid: [
    {
      name: 'accepts a template without comments',
      filename: 'Greeting.vue',
      code: '<script setup lang="ts">\n/** Greets. */\n</script>\n<template><p>Hallo</p></template>',
    },
  ],
  invalid: [
    {
      name: 'reports a comment in a template',
      filename: 'Greeting.vue',
      code: '<template>\n  <!-- Greets. -->\n  <p>Hallo</p>\n</template>',
      errors: [{ messageId: 'notADocComment', line: 2 }],
    },
    {
      name: 'reports a line comment in a script',
      filename: 'Greeting.vue',
      code: '<script setup lang="ts">\n// Greets.\n</script>\n<template><p>Hallo</p></template>',
      errors: [{ messageId: 'notADocComment', line: 2 }],
    },
  ],
})
