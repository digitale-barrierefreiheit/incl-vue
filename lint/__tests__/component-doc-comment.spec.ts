/**
 * Checks the lint rule that every component starts with its doc comment.
 *
 * @module
 */
import { componentDocComment } from '../component-doc-comment.ts'
import { componentTester } from './rule-tester.ts'

componentTester.run('component-doc-comment', componentDocComment, {
  valid: [
    {
      name: 'accepts a script that starts with the doc comment of the component',
      filename: 'Greeting.vue',
      code: '<script setup lang="ts">\n/** Greets. */\nimport { ref } from "vue"\n</script>',
    },
    {
      name: 'accepts a script that holds nothing but the doc comment',
      filename: 'Greeting.vue',
      code: '<script setup lang="ts">\n/** Greets. */\n</script>\n<template><p>Hallo</p></template>',
    },
  ],
  invalid: [
    {
      name: 'reports a doc comment behind the first statement',
      filename: 'Greeting.vue',
      code: '<script setup lang="ts">\nimport { ref } from "vue"\n/** Greets. */\n</script>',
      errors: [{ messageId: 'missing' }],
    },
    {
      name: 'reports a component without a doc comment',
      filename: 'Greeting.vue',
      code: '<script setup lang="ts">\nimport { ref } from "vue"\n</script>',
      errors: [{ messageId: 'missing' }],
    },
    {
      name: 'reports a component without a script',
      filename: 'Greeting.vue',
      code: '<template><p>Hallo</p></template>',
      errors: [{ messageId: 'missing' }],
    },
  ],
})
