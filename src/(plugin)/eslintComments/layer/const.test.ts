import assert from 'node:assert/strict'
import { test } from 'node:test'

import plugin from '@eslint-community/eslint-plugin-eslint-comments'
import { ESLint } from 'eslint'

import { checkDecision } from '../../../decision/check/function.ts'
import { buildLayer } from '../../../layer/build/function.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { pluginEslintCommentsBaseline } from '../baseline/const.ts'
import { pluginEslintCommentsDecision } from '../decision/const.ts'

import { pluginEslintCommentsLayer } from './const.ts'

const prefix = '@eslint-community/eslint-comments/'
const config = buildLayer(pluginEslintCommentsLayer)

test('the layer holds every rule the plugin has, and no other', () => {
  const live = Object.entries(plugin.rules)
    .filter(([, rule]) => rule.meta?.deprecated !== true)
    .map(([name]) => `${prefix}${name}`)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(listLayerRule(pluginEslintCommentsLayer), live)
})

test('the layer is the baseline plus its records, none stale', async () => {
  assert.deepEqual(
    await checkDecision({
      actual: { overrideConfig: config, overrideConfigFile: true },
      baseline: [pluginEslintCommentsBaseline],
      cwd: process.cwd(),
      decisions: pluginEslintCommentsDecision,
      files: ['a.js'],
    }),
    { stale: [], undecided: [] }
  )
})

async function lint(code: string): Promise<string[]> {
  const eslint = new ESLint({
    overrideConfig: [...config, { rules: { 'no-console': 'error' } }],
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(code, { filePath: 'a.js' })
  return (result?.messages ?? []).map(({ ruleId }) => ruleId ?? 'parse')
}

test('a next-line disable with its reason is the one directive allowed', async () => {
  assert.deepEqual(
    await lint(
      '// eslint-disable-next-line no-console -- the CLI reports\n' +
        'console.log(1)\n'
    ),
    []
  )
})

test('a next-line disable without a reason is reported', async () => {
  assert.deepEqual(
    await lint('// eslint-disable-next-line no-console\nconsole.log(1)\n'),
    [`${prefix}require-description`]
  )
})

test('a region disable is reported, reason or not', async () => {
  const found = await lint(
    '/* eslint-disable no-console -- the CLI reports */\n' +
      'console.log(1)\n' +
      '/* eslint-enable no-console */\n'
  )
  assert.ok(found.includes(`${prefix}no-use`), found.join(', '))
})
