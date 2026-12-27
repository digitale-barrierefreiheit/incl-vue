/**
 * Checks that every component offers what the manual of the design system specifies, no more and no
 * less, so that a change of the manual does not go unnoticed here.
 *
 * @module
 */
import { globSync } from 'node:fs'
import { resolve } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { createChecker, type ComponentMeta, type PropertyMeta } from 'vue-component-meta'
import * as publicComponents from '../components.ts'
import { readSpecifications } from './manual.ts'

/**
 * Native attributes that components declare as props, because they have to know them.
 */
const NATIVE_PROPS = ['id', 'ariaDescribedby']

/**
 * Name of a constant with a default value that several components share.
 */
const CONSTANT = /^[A-Z_]+$/

/**
 * Interfaces that the manual declares, by the name of their component.
 */
const specifications = readSpecifications()

/**
 * Reads the interface of components from their scripts.
 */
const checker = createChecker(resolve('tsconfig.json'))

/**
 * Time in milliseconds that the checker may take to read all types of the project, on a busy computer too.
 */
const READING_TIME = 60_000

/**
 * Tells whether a prop comes from a native element, whose attributes the manual does not list.
 *
 * @param prop - Prop of a component.
 * @returns Whether the component only passes the prop on. A model, which has no declaration, never is
 *   such a prop.
 */
function isNative(prop: PropertyMeta): boolean {
  const files = prop.getDeclarations().map(({ file }) => file)
  const isPassedOn =
    files.length > 0 && files.every((file) => /node_modules|native-attributes/.test(file))
  return prop.global || isPassedOn || NATIVE_PROPS.includes(prop.name)
}

/**
 * Tells whether two props take the same values, whatever the names of their types. A type that depends on
 * another prop, such as that of a model, counts with everything that it can be.
 *
 * @param prop - Prop of the component.
 * @param specified - The same prop in the manual.
 * @returns Whether each takes every value of the other.
 */
function takesSameValues(prop: PropertyMeta, specified: PropertyMeta): boolean {
  const types = checker.getProgram()!.getTypeChecker()
  const [ownType, specifiedType] = [prop.getTypeObject(), specified.getTypeObject()]
  const type = types.getBaseConstraintOfType(ownType) ?? ownType
  return (
    types.isTypeAssignableTo(type, specifiedType) && types.isTypeAssignableTo(specifiedType, type)
  )
}

/**
 * Reads the default value of a prop. If it stands in a constant, the doc comment of the prop tells it.
 *
 * @param prop - Prop of a component.
 * @returns The value as code, or `undefined` without one.
 */
function readDefault({ default: value, tags }: PropertyMeta): string | undefined {
  if (value === undefined || !CONSTANT.test(value)) return value
  return tags.find(({ name }) => name === 'default')?.text?.replaceAll("'", '"')
}

/**
 * Describes a prop in the words of the manual, as far as it agrees with them. A default value that the
 * manual does not mention is left out: it only spares apps the value `undefined`.
 *
 * @param prop - Prop of the component.
 * @param specified - The same prop in the manual, or the prop itself if the manual has none.
 * @returns Name, type and default value of the prop.
 */
function describeProp(prop: PropertyMeta, specified: PropertyMeta): string {
  const type = takesSameValues(prop, specified) ? specified.type : prop.type
  const defaultValue = specified.default === undefined ? '' : ` = ${readDefault(prop)}`
  return `prop ${prop.name}${prop.required ? '' : '?'}: ${type}${defaultValue}`
}

/**
 * Describes everything that a component offers to an app.
 *
 * @param component - Interface of the component.
 * @param specification - Interface that the manual specifies.
 * @returns One line for every prop, model, event and slot.
 */
function describeInterface(component: ComponentMeta, specification: ComponentMeta): string[] {
  const props = component.props
    .filter((prop) => !isNative(prop))
    .map((prop) => {
      const specified = specification.props.find(({ name }) => name === prop.name)
      return describeProp(prop, specified ?? prop)
    })
  const events = component.events.map(({ name }) => `event ${name}`)
  const slots = component.slots.map(({ name }) => `slot ${name}`)
  return [...props, ...events, ...slots]
}

describe('the interface in the manual', () => {
  beforeAll(() => {
    checker.getComponentMeta(resolve('src/actions/DbfButton.vue'))
  }, READING_TIME)

  it('exists for every component of the library', () => {
    const unspecified = Object.keys(publicComponents).filter((name) => !specifications.has(name))
    expect(unspecified).toEqual([])
  })

  specifications.forEach((declarations, name) => {
    const [path] = globSync(`src/*/${name}.vue`)
    const specificationPath = resolve(`${name}.vue`)
    checker.updateFile(specificationPath, `<script setup lang="ts">\n${declarations}</script>`)

    const testOrPlan = path ? it : it.todo
    testOrPlan(`is that of ${name}`, () => {
      const component = checker.getComponentMeta(resolve(path!))
      const specification = checker.getComponentMeta(specificationPath)
      const offered = describeInterface(component, specification)
      const specified = describeInterface(specification, specification)
      expect(offered.toSorted()).toEqual(specified.toSorted())
    })
  })
})
