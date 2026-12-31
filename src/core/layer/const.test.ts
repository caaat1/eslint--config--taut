import assert from 'node:assert/strict'
import { test } from 'node:test'

import { checkDecision } from 'eslint-decision'
import { ESLint } from 'eslint'
import { builtinRules } from 'eslint/use-at-your-own-risk'

import { buildProjectConfig } from '../../project/config/build/function.ts'
import { listLayerRule } from '../../layer/rule/list/function.ts'
import { coreBaseline } from '../baseline/const.ts'

import { coreLayer } from './const.ts'

const config = buildProjectConfig({ decision: [], layer: [coreLayer] })

await test('the layer holds every live core rule, and no other', () => {
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- no replacement
  const live = [...builtinRules]
    .filter(([, rule]) => rule.meta?.deprecated === undefined)
    .map(([id]) => id)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(listLayerRule(coreLayer), live)
})

await test('no rule is both in the baseline and set by a record', () => {
  const inBaseline = new Set(Object.keys(coreBaseline.rules ?? {}))
  const setting = new Set(['convention', 'measure', 'policy'])
  assert.deepEqual(
    coreLayer.decision
      .filter(({ kind }) => setting.has(kind))
      .map(({ rule }) => rule)
      .filter((rule) => inBaseline.has(rule)),
    []
  )
})

await test('the layer is the baseline plus its records, none stale', async () => {
  assert.deepEqual(
    await checkDecision({
      actual: { overrideConfig: config, overrideConfigFile: true },
      cwd: process.cwd(),
      decision: [],
      files: ['a.js'],
      layer: [coreLayer],
    }),
    { stale: [], undecided: [], unowned: [] }
  )
})

async function lint(code: string): Promise<string[]> {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(code, { filePath: 'a.js' })
  return (result?.messages ?? []).map(({ ruleId }) => ruleId ?? 'parse')
}

await test('every option is valid: a clean file lints clean', async () => {
  assert.deepEqual(await lint("export const answer = 'yes'\n"), [])
})

await test('a "falls through" comment no longer excuses a fallthrough', async () => {
  const found = await lint(
    'export function pick(value) {\n' +
      '  switch (value) {\n' +
      '    case 1:\n' +
      '      value += 1\n' +
      '    // falls through\n' +
      '    default:\n' +
      '      return value\n' +
      '  }\n' +
      '}\n'
  )
  assert.ok(found.includes('no-fallthrough'), found.join(', '))
})

async function counted(code: string): Promise<number> {
  const found = await lint(code)
  return found.filter((rule) => rule === 'no-magic-numbers').length
}

await test('an option’s number and the -1 to 1 idioms are no magic', async () => {
  assert.equal(await counted('export const options = { max: 3 }\n'), 0)
  assert.equal(
    await counted(
      'export function last(values) {\n  return values.at(-1)\n}\n'
    ),
    0
  )
  assert.equal(
    await counted('export function hours(days) {\n  return days * 24\n}\n'),
    1
  )
})

await test('a getter alone passes; a setter alone is reported', async () => {
  const getter = await lint(
    'export class Box {\n  get size() {\n    return this.width\n  }\n\n' +
      '  width = 1\n}\n'
  )
  const setter = await lint(
    'export class Box {\n  set size(value) {\n    this.width = value\n  }\n\n' +
      '  width = 1\n}\n'
  )
  assert.deepEqual(
    {
      getter: getter.includes('accessor-pairs'),
      setter: setter.includes('accessor-pairs'),
    },
    { getter: false, setter: true }
  )
})
