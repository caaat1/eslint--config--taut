import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { test } from 'node:test'

import plugin from '@typescript-eslint/eslint-plugin'
import { ESLint, type Linter } from 'eslint'

import { coreLayer } from '../../../core/layer/const.ts'
import { isObject } from '../../../object/is/function.ts'
import type { RuleEntry } from '../../../rule/entry/type.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { readRules } from '../../../rules/read/function.ts'
import { pluginTypescriptEslintNamespace } from '../namespace/const.ts'
import { pluginTypescriptEslintReplacement } from '../replacement/const.ts'

import { pluginTypescriptEslintLayer } from './const.ts'

const prefix = `${pluginTypescriptEslintNamespace}/`
const layer = [coreLayer, pluginTypescriptEslintLayer]
const config = buildProjectConfig({ decision: [], layer })

function split(entry: RuleEntry | undefined): readonly unknown[] {
  if (entry === undefined) {
    return [0]
  }
  if (Array.isArray(entry)) {
    return entry
  }
  return [entry]
}

function hasAll(outer: unknown, inner: unknown): boolean {
  if (isObject(outer) && isObject(inner) && !Array.isArray(inner)) {
    return Object.entries(inner).every(([key, value]) =>
      isDeepStrictEqual(Reflect.get(outer, key), value)
    )
  }
  return isDeepStrictEqual(outer, inner)
}

async function rulesFor(file: string): Promise<Linter.RulesRecord> {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  return await readRules(eslint, file)
}

await test('the layer holds every live typescript-eslint rule, and no other', () => {
  const live = Object.entries(plugin.rules)
    .filter(
      ([, rule]) =>
        rule.meta.deprecated === undefined || rule.meta.deprecated === false
    )
    .map(([name]) => `${prefix}${name}`)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(
    listLayerRule(pluginTypescriptEslintLayer).filter((rule) =>
      rule.startsWith(prefix)
    ),
    live
  )
})

await test('for TS files each replaced core rule is off, its replacement on', async () => {
  const rules = await rulesFor('a.ts')
  const handedOver = [
    ...Object.entries(pluginTypescriptEslintReplacement).map(
      ([name, { base }]) => [base, `${prefix}${name}`]
    ),
    ...pluginTypescriptEslintLayer.decision.flatMap((decision) => {
      if (decision.kind === 'handover') {
        return [[decision.rule, decision.by]]
      }
      return []
    }),
  ]
  for (const [from, to] of handedOver) {
    assert.equal(split(rules[from ?? '']).at(0), 0, `${String(from)} still on`)
    assert.equal(split(rules[to ?? '']).at(0), 2, `${String(to)} not on`)
  }
})

await test('each replacement carries at least its core rule’s options', async () => {
  const [forJs, forTs] = await Promise.all([rulesFor('a.js'), rulesFor('a.ts')])
  for (const [name, { base }] of Object.entries(
    pluginTypescriptEslintReplacement
  )) {
    const core = split(forJs[base]).slice(1)
    const replaced = split(forTs[`${prefix}${name}`]).slice(1)
    assert.ok(
      core.every((option, index) => hasAll(replaced[index], option)),
      `${name}: ${JSON.stringify(replaced)} lacks ${JSON.stringify(core)}`
    )
  }
})

await test('the layers pass the check, no record stale', async () => {
  assert.deepEqual(
    await checkDecision({
      actual: { overrideConfig: config, overrideConfigFile: true },
      cwd: process.cwd(),
      decision: [],
      files: ['a.js', 'a.ts'],
      layer,
    }),
    { stale: [], undecided: [], unowned: [] }
  )
})

const tsconfig = {
  compilerOptions: {
    module: 'nodenext',
    noEmit: true,
    noPropertyAccessFromIndexSignature: true,
    noUncheckedIndexedAccess: true,
    strict: true,
    target: 'es2024',
  },
  include: ['*.ts'],
}

const sources = {
  'boolean.ts':
    'export type Options = {\n  readonly hidden: boolean\n}\n' +
    'export class Box {\n  public open = false\n}\n',
  'booleanPrefixed.ts':
    'export type Options = {\n  readonly isHidden: boolean\n}\n' +
    'export class Box {\n  public isOpen = false\n}\n',
  'callback.ts':
    'export function doubled(values: readonly number[]): number[] {\n' +
    '  return values.map((value) => value * 2)\n}\n',
  'clean.ts': "export const answer = 'yes'\n",
  'index.ts':
    "const label: Record<string, string> = { key: 'value' }\n" +
    "export const found = label['key']\n",
  'magic.ts':
    'export const options = { max: 3 }\n' +
    'export function hours(days: number): number {\n' +
    '  return days * 24\n}\n' +
    'export function last(values: readonly number[]): number | undefined {\n' +
    '  return values.at(-1)\n}\n',
  'mutableParameter.ts':
    'export function first(values: number[]): number | undefined {\n' +
    '  return values.at(0)\n}\n',
  'plain.ts':
    'export function size(value: string): string {\n' +
    '  switch (value) {\n' +
    "    case 'small':\n" +
    "      return 'small'\n" +
    '  }\n' +
    "  return 'large'\n" +
    '}\n',
  'promise.ts':
    'export async function settle(): Promise<void> {\n' +
    '  void Promise.resolve()\n' +
    '}\n',
  'quoted.ts':
    'export type Init = {\n' +
    "  readonly 'disabled.background'?: string\n" +
    "  readonly 'Plain'?: string\n" +
    '}\n' +
    "export const init: Init = { 'disabled.background': 'grey' }\n",
  'readonlyCallback.ts':
    'export function starts(text: string): number[] {\n' +
    '  return [...text.matchAll(/a/gv)].map((match) => match.index)\n}\n',
  'switch.ts':
    "export function name(value: 'a' | 'b'): string {\n" +
    '  switch (value) {\n' +
    "    case 'a':\n" +
    "      return 'first'\n" +
    "    case 'b':\n" +
    "      return 'second'\n" +
    '    default:\n' +
    "      return 'none'\n" +
    '  }\n' +
    '}\n',
  'untyped.ts':
    'const twice = (value: number) => value * 2\n' +
    'export const four: number = twice(2)\n',
}

async function lintTyped(): Promise<Map<string, string[]>> {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-typed-'))
  await Promise.all([
    writeFile(path.join(cwd, 'tsconfig.json'), JSON.stringify(tsconfig)),
    ...Object.entries(sources).map(async ([file, code]) => {
      await writeFile(path.join(cwd, file), code)
    }),
  ])
  const eslint = new ESLint({
    cwd,
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const results = await eslint.lintFiles(Object.keys(sources))
  return new Map(
    results.map(({ filePath, messages }) => [
      path.basename(filePath),
      messages.map(({ message, ruleId }) => ruleId ?? message),
    ])
  )
}

await test('typed linting runs, every option valid, each hand-over holds', async () => {
  const found = await lintTyped()
  assert.deepEqual(found.get('clean.ts'), [])
  assert.ok(
    !(found.get('index.ts') ?? []).includes(`${prefix}dot-notation`),
    'bracket access on an index signature is reported'
  )
  assert.ok(
    (found.get('promise.ts') ?? []).includes(`${prefix}no-floating-promises`),
    'a voided promise passes'
  )
  const inSwitch = found.get('switch.ts') ?? []
  assert.ok(
    inSwitch.includes(`${prefix}switch-exhaustiveness-check`),
    'a default in an exhaustive switch passes'
  )
  const inPlain = found.get('plain.ts') ?? []
  assert.ok(
    inPlain.includes(`${prefix}switch-exhaustiveness-check`),
    'a switch over a string without a default passes'
  )
  assert.ok(!inPlain.includes('default-case'), 'default-case still runs')
})

await test('a callback takes its return type from where it is passed', async () => {
  const found = await lintTyped()
  const rule = `${prefix}explicit-function-return-type`
  assert.ok(!(found.get('callback.ts') ?? []).includes(rule), 'callback')
  assert.ok((found.get('untyped.ts') ?? []).includes(rule), 'untyped arrow')
})

await test('a callback’s parameters are its receiver’s to make readonly', async () => {
  const found = await lintTyped()
  const rule = `${prefix}prefer-readonly-parameter-types`
  assert.ok(!(found.get('readonlyCallback.ts') ?? []).includes(rule))
  assert.ok((found.get('mutableParameter.ts') ?? []).includes(rule))
})

await test('TypeScript files share core’s magic-number allowance', async () => {
  const found = await lintTyped()
  const magic = (found.get('magic.ts') ?? []).filter(
    (rule) => rule === `${prefix}no-magic-numbers`
  )
  assert.equal(magic.length, 1)
})

await test('a declared boolean field needs a prefix, in types and classes', async () => {
  const found = await lintTyped()
  const naming = `${prefix}naming-convention`
  const unprefixed = (found.get('boolean.ts') ?? []).filter(
    (rule) => rule === naming
  )
  assert.equal(unprefixed.length, 2)
  assert.ok(!(found.get('booleanPrefixed.ts') ?? []).includes(naming))
})

await test('a name that needs quotes is outside naming, in types too', async () => {
  const found = await lintTyped()
  const naming = `${prefix}naming-convention`
  const reported = (found.get('quoted.ts') ?? []).filter(
    (rule) => rule === naming
  )
  assert.equal(reported.length, 1, 'only the needlessly quoted name')
})
