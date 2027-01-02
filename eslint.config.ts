/**
 * ESLint configuration: rules for TypeScript and Vue, a doc comment for every declaration and no
 * other comments. Formatting is left to Prettier.
 *
 * @module
 */
import eslint from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import jsdoc from 'eslint-plugin-jsdoc'
import vue from 'eslint-plugin-vue'
import typescript from 'typescript-eslint'
import { documentation } from './lint/documentation.ts'

/**
 * Selects a constant or a variable of a module or a component. The macros that declare props, events
 * and slots are left out, because every member of their types has a doc comment of its own.
 */
const VARIABLE =
  'VariableDeclaration:not([declarations.0.init.callee.name=/^define(Props|Emits|Slots)$/])'

/**
 * Selects every declaration that needs a doc comment besides functions, classes and methods.
 */
const DOCUMENTED_DECLARATIONS = [
  `Program > ${VARIABLE}`,
  `Program > ExportNamedDeclaration > ${VARIABLE}`,
  'PropertyDefinition',
  'TSEnumDeclaration',
  'TSEnumMember',
  'TSInterfaceDeclaration',
  'TSMethodSignature',
  'TSPropertySignature',
  'TSTypeAliasDeclaration',
]

export default defineConfig(
  globalIgnores(['dist/', '**/.nuxt/', '**/.output/', 'playwright-report/', 'test-results/']),
  eslint.configs.recommended,
  typescript.configs.strict,
  typescript.configs.stylistic,
  vue.configs['flat/recommended'],
  jsdoc.configs['flat/recommended-typescript-error'],
  {
    name: 'dbf/components',
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: typescript.parser } },
    plugins: { documentation },
    rules: {
      ...vue.configs['no-layout-rules'].rules,
      'documentation/component-doc-comment': 'error',
      'no-undef': 'off',
      'vue/block-lang': ['error', { script: { lang: 'ts' } }],
      'vue/block-order': ['error', { order: ['script', 'template'] }],
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/no-restricted-block': ['error', 'style'],
      'vue/require-default-prop': 'off',
    },
  },
  {
    name: 'dbf/pages',
    files: ['{tests/app,demo}/app/pages/**/*.vue'],
    rules: { 'vue/multi-word-component-names': 'off' },
  },
  {
    name: 'dbf/modules',
    files: ['**/*.ts'],
    rules: {
      'jsdoc/require-file-overview': [
        'error',
        {
          tags: { module: { initialCommentsOnly: true, mustExist: true, preventDuplicates: true } },
        },
      ],
    },
  },
  {
    name: 'dbf/documentation',
    files: ['**/*.{ts,vue}'],
    plugins: { documentation },
    rules: {
      '@typescript-eslint/no-empty-object-type': [
        'error',
        { allowInterfaces: 'with-single-extends' },
      ],
      '@typescript-eslint/no-non-null-assertion': 'off',
      'documentation/only-doc-comments': 'error',
      'jsdoc/check-param-names': ['error', { checkDestructured: false }],
      'jsdoc/check-tag-names': ['error', { typed: false }],
      'jsdoc/no-defaults': 'off',
      'jsdoc/require-jsdoc': [
        'error',
        {
          contexts: DOCUMENTED_DECLARATIONS,
          enableFixer: false,
          require: {
            ClassDeclaration: true,
            FunctionDeclaration: true,
            MethodDefinition: true,
          },
        },
      ],
      'jsdoc/require-param': ['error', { checkDestructured: false, enableFixer: false }],
      'jsdoc/require-throws-type': 'off',
      'jsdoc/tag-lines': ['error', 'any', { startLines: 1 }],
    },
  },
)
