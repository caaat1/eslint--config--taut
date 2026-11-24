import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint } from 'eslint'
import plugin from 'eslint-plugin-de-morgan'

import { coreLayer } from '../../../core/layer/const.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { pluginImportXLayer } from '../../importX/layer/const.ts'
import { pluginPromiseLayer } from '../../promise/layer/const.ts'
import { pluginRegexpLayer } from '../../regexp/layer/const.ts'
import { pluginSecurityLayer } from '../../security/layer/const.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../unicorn/layer/const.ts'
import { pluginDeMorganNamespace } from '../namespace/const.ts'

import { pluginDeMorganLayer } from './const.ts'

const prefix = `${pluginDeMorganNamespace}/`
const layer = [
  coreLayer,
  pluginTypescriptEslintLayer,
  pluginUnicornLayer,
  pluginImportXLayer,
  pluginPromiseLayer,
  pluginSecurityLayer,
  pluginRegexpLayer,
  pluginDeMorganLayer,
]
const config = buildProjectConfig({ decision: [], layer })

await test('the layer holds every live de-morgan rule, and no other', () => {
  const live = Object.entries(plugin.rules)
    .filter(
      ([, rule]) =>
        rule.meta?.deprecated === undefined || rule.meta.deprecated === false
    )
    .map(([name]) => `${prefix}${name}`)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(
    listLayerRule(pluginDeMorganLayer).filter((rule) =>
      rule.startsWith(prefix)
    ),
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

await test('both negated groups are reported, beside unicorn’s expansion', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(
    'export function both(first, second) {\n' +
      '  return !(first && second)\n' +
      '}\n' +
      'export function neither(first, second) {\n' +
      '  return !(first || second)\n' +
      '}\n',
    { filePath: 'a.js' }
  )
  const conjunction = `${prefix}no-negated-conjunction`
  const disjunction = `${prefix}no-negated-disjunction`
  const expansion = 'unicorn/prefer-simplified-conditions'
  const watched = new Set([conjunction, disjunction, expansion])
  const found = (result?.messages ?? []).filter(({ ruleId }) =>
    watched.has(ruleId ?? '')
  )
  assert.deepEqual(
    found
      .map(({ ruleId }) => ruleId)
      .toSorted((left, right) => (left ?? '').localeCompare(right ?? '')),
    [conjunction, disjunction, expansion, expansion]
  )
  assert.ok(
    found.every(({ severity }) => severity === 2),
    'a rule reports below error'
  )
})

await test('typed linting runs with every option valid', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-de-morgan-'))
  await Promise.all([
    writeFile(
      path.join(cwd, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: { module: 'nodenext', noEmit: true, strict: true },
        include: ['*.ts'],
      })
    ),
    writeFile(path.join(cwd, 'package.json'), '{"type":"module"}\n'),
    writeFile(
      path.join(cwd, 'clean.ts'),
      'export function isNeither(isFirst: boolean, isSecond: boolean): ' +
        'boolean {\n' +
        '  return !isFirst && !isSecond\n' +
        '}\n'
    ),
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
