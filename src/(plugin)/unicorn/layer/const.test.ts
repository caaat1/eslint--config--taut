import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint, type Linter } from 'eslint'
import plugin from 'eslint-plugin-unicorn'

import { booleanNamePrefix } from '../../../boolean/name/prefix/const.ts'
import { coreLayer } from '../../../core/layer/const.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { splitRuleEntry } from '../../../rule/entry/split/function.ts'
import type { RuleEntry } from '../../../rule/entry/type.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { readRules } from '../../../rules/read/function.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginUnicornNamespace } from '../namespace/const.ts'

import { pluginUnicornLayer } from './const.ts'

const prefix = `${pluginUnicornNamespace}/`
const layer = [coreLayer, pluginTypescriptEslintLayer, pluginUnicornLayer]
const config = buildProjectConfig({ decision: [], layer })

function isForCode(languages: readonly string[] | undefined): boolean {
  return (
    languages === undefined ||
    languages.includes('js/js') ||
    languages.includes('*')
  )
}

function severity(
  entry: RuleEntry | undefined
): Linter.RuleSeverity | undefined {
  if (entry === undefined) {
    return undefined
  }
  const [level] = splitRuleEntry(entry)
  return level
}

await test('the layer holds every live unicorn rule for code, and no other', () => {
  const live = Object.entries(plugin.rules ?? {})
    .filter(
      ([, rule]) =>
        (rule.meta?.deprecated === undefined ||
          rule.meta.deprecated === false) &&
        isForCode(rule.meta?.languages)
    )
    .map(([name]) => `${prefix}${name}`)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(
    listLayerRule(pluginUnicornLayer).filter((rule) => rule.startsWith(prefix)),
    live
  )
})

await test('the layers pass the check, no record stale or unowned', async () => {
  assert.deepEqual(
    await checkDecision({
      actual: { overrideConfig: config, overrideConfigFile: true },
      cwd: process.cwd(),
      decision: [],
      files: [...decisionCheckSample],
      layer,
    }),
    { stale: [], undecided: [], unowned: [] }
  )
})

await test('member order: unicorn’s for JS, handed over in TypeScript', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const [forJs, forTs] = await Promise.all([
    readRules(eslint, 'a.js'),
    readRules(eslint, 'a.ts'),
  ])
  const rule = `${prefix}consistent-class-member-order`
  assert.equal(severity(forJs[rule]), 2)
  assert.equal(severity(forTs[rule]), 0)
  assert.equal(severity(forTs['@typescript-eslint/member-ordering']), 2)
})

await test('the two relaxations take effect in code', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const code =
    'export function name(value, wide) {\n' +
    '  if (value === undefined) {\n' +
    "    return 'none'\n" +
    '  }\n' +
    "  let size = 'small'\n" +
    '  if (wide) {\n' +
    "    size = 'large'\n" +
    '  }\n' +
    '  return size\n' +
    '}\n'
  const [result] = await eslint.lintText(code, { filePath: 'a.js' })
  const found = new Set((result?.messages ?? []).map(({ ruleId }) => ruleId))
  assert.ok(!found.has('no-undefined'), 'no-undefined still on')
  assert.ok(!found.has(`${prefix}prefer-ternary`), 'prefer-ternary still on')
})

await test('arrow-body-style owns the arrow body, multiline values too', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  async function lintArrow(code: string): Promise<Set<string | null>> {
    const [result] = await eslint.lintText(code, { filePath: 'a.js' })
    return new Set((result?.messages ?? []).map(({ ruleId }) => ruleId))
  }
  const expression = await lintArrow(
    'export function pair(values) {\n' +
      '  return values.map((value) => ({\n' +
      '    first: value,\n' +
      '    second: value,\n' +
      '  }))\n' +
      '}\n'
  )
  const block = await lintArrow(
    'export function pair(values) {\n' +
      '  return values.map((value) => {\n' +
      '    return { first: value, second: value }\n' +
      '  })\n' +
      '}\n'
  )
  const unicornRule = `${prefix}consistent-arrow-return-style`
  assert.ok(!expression.has(unicornRule), 'unicorn still asks for a block')
  assert.ok(!expression.has('arrow-body-style'), 'the expression is reported')
  assert.ok(block.has('arrow-body-style'), 'the block passes')
})

await test('an object property’s function is an arrow, one rule owning it', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const owned = new Set([
    `${prefix}consistent-function-style`,
    `${prefix}prefer-short-arrow-method`,
  ])
  async function lintProperty(code: string): Promise<(string | null)[]> {
    const [result] = await eslint.lintText(code, { filePath: 'a.js' })
    return (result?.messages ?? [])
      .map(({ ruleId }) => ruleId)
      .filter((ruleId) => typeof ruleId === 'string' && owned.has(ruleId))
  }
  assert.deepEqual(
    {
      arrow: await lintProperty(
        'export const check = {\n  isEmpty: (text) => text.length === 0,\n}\n'
      ),
      method: await lintProperty(
        'export const check = {\n' +
          '  isEmpty(text) {\n' +
          '    return text.length === 0\n' +
          '  },\n' +
          '}\n'
      ),
    },
    { arrow: [], method: [`${prefix}consistent-function-style`] }
  )
})

await test('a library’s option key is no boolean name of the house', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(
    'export const options = { recursive: true }\nexport const shown = true\n',
    { filePath: 'a.js' }
  )
  const found = (result?.messages ?? []).filter(
    ({ ruleId }) => ruleId === `${prefix}consistent-boolean-name`
  )
  assert.deepEqual(
    found.map(({ line }) => line),
    [2]
  )
  const [, ...listed] = (found.at(0)?.message ?? '')
    .matchAll(/`(?<name>[^`]+)`/gv)
    .map((match) => match.groups?.['name'])
    .toArray()
  assert.deepEqual(listed, booleanNamePrefix, 'unicorn’s prefixes drifted')
})

await test('a const module or an ESLint config may build at load, others not', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  async function isSideEffectReported(
    file: string,
    code: string
  ): Promise<boolean> {
    const [result] = await eslint.lintText(code, { filePath: file })
    return (result?.messages ?? []).some(
      ({ ruleId }) => ruleId === `${prefix}no-top-level-side-effects`
    )
  }
  const built =
    'function build(name) {\n  return { name }\n}\n\n' +
    "export const record = build('a')\n"
  const written = 'export const value = 1\nglobalThis.flag = value\n'
  assert.deepEqual(
    {
      configBuilt: await isSideEffectReported('eslint.config.js', built),
      constBuilt: await isSideEffectReported('src/record/const.js', built),
      constWritten: await isSideEffectReported('src/record/const.js', written),
      functionBuilt: await isSideEffectReported(
        'src/record/function.js',
        built
      ),
    },
    {
      configBuilt: false,
      constBuilt: false,
      constWritten: true,
      functionBuilt: true,
    }
  )
})

await test('negated groups expand even when no negation is saved', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(
    'export function neither(first, second) {\n' +
      '  return !(first || second)\n' +
      '}\n',
    { filePath: 'a.js' }
  )
  const found = (result?.messages ?? []).map(({ ruleId }) => ruleId)
  assert.ok(found.includes(`${prefix}prefer-simplified-conditions`))
})

await test('typed linting runs with every option valid', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-unicorn-'))
  await Promise.all([
    writeFile(
      path.join(cwd, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: { module: 'nodenext', noEmit: true, strict: true },
        include: ['*.ts'],
      })
    ),
    writeFile(path.join(cwd, 'clean.ts'), "export const answer = 'yes'\n"),
  ])
  const eslint = new ESLint({
    cwd,
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintFiles(['clean.ts'])
  assert.deepEqual(
    (result?.messages ?? []).map(({ message, ruleId }) => ruleId ?? message),
    []
  )
})

await test('NaN and Infinity are written as the globals, by one rule', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const owned = new Set([
    `${prefix}prefer-global-number-constants`,
    `${prefix}prefer-number-properties`,
  ])
  async function lintNumber(code: string): Promise<(string | null)[]> {
    const [result] = await eslint.lintText(code, { filePath: 'a.js' })
    return (result?.messages ?? [])
      .map(({ ruleId }) => ruleId)
      .filter((ruleId) => typeof ruleId === 'string' && owned.has(ruleId))
  }
  assert.deepEqual(
    {
      global: await lintNumber('export const top = Infinity\n'),
      isNaN: await lintNumber('export const bad = isNaN(1)\n'),
      property: await lintNumber(
        'export const top = Number.POSITIVE_INFINITY\n'
      ),
    },
    {
      global: [],
      isNaN: [`${prefix}prefer-number-properties`],
      property: [`${prefix}prefer-global-number-constants`],
    }
  )
})
