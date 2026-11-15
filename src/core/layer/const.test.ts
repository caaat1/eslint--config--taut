import assert from 'node:assert/strict'
import { test } from 'node:test'

import { ESLint } from 'eslint'
import { builtinRules } from 'eslint/use-at-your-own-risk'

import { checkDecision } from '../../decision/check/function.ts'
import { buildLayer } from '../../layer/build/function.ts'
import { listLayerRule } from '../../layer/rule/list/function.ts'
import { coreBaseline } from '../baseline/const.ts'

import { coreLayer } from './const.ts'

const config = buildLayer(coreLayer)

test('the layer holds every live core rule, and no other', () => {
  const live = [...builtinRules]
    .filter(([, rule]) => rule.meta?.deprecated === undefined)
    .map(([id]) => id)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(listLayerRule(coreLayer), live)
})

test('no rule is both in the baseline and set by a record', () => {
  const inBaseline = new Set(Object.keys(coreBaseline.rules ?? {}))
  assert.deepEqual(
    coreLayer.decision
      .map(({ rule }) => rule)
      .filter((rule) => inBaseline.has(rule)),
    []
  )
})

test('the layer is the baseline plus its records, none stale', async () => {
  assert.deepEqual(
    await checkDecision({
      actual: { overrideConfig: config, overrideConfigFile: true },
      baseline: coreLayer.baseline,
      cwd: process.cwd(),
      decisions: coreLayer.decision,
      files: ['a.js'],
    }),
    { stale: [], undecided: [] }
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

test('every option is valid: a clean file lints clean', async () => {
  assert.deepEqual(await lint("export const answer = 'yes'\n"), [])
})

test('a "falls through" comment no longer excuses a fallthrough', async () => {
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
