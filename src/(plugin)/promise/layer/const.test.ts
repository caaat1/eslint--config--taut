import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint } from 'eslint'
import plugin from 'eslint-plugin-promise'

import { coreLayer } from '../../../core/layer/const.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { pluginImportXLayer } from '../../importX/layer/const.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../unicorn/layer/const.ts'
import { pluginPromiseNamespace } from '../namespace/const.ts'

import { pluginPromiseLayer } from './const.ts'

const prefix = `${pluginPromiseNamespace}/`
const layer = [
  coreLayer,
  pluginTypescriptEslintLayer,
  pluginUnicornLayer,
  pluginImportXLayer,
  pluginPromiseLayer,
]
const config = buildProjectConfig({ decision: [], layer })

await test('the layer holds every live promise rule, and no other', () => {
  const live = Object.entries(plugin.rules)
    .filter(
      ([, rule]) =>
        rule.meta?.deprecated === undefined || rule.meta.deprecated === false
    )
    .map(([name]) => `${prefix}${name}`)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(
    listLayerRule(pluginPromiseLayer).filter((rule) => rule.startsWith(prefix)),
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

await test('no-native’s relaxation takes effect: built-in Promise passes', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(
    'export async function both(first, second) {\n' +
      '  return await Promise.all([first, second])\n' +
      '}\n',
    { filePath: 'a.js' }
  )
  const found = (result?.messages ?? []).map(({ ruleId }) => ruleId)
  assert.ok(!found.includes(`${prefix}no-native`), 'no-native still on')
})

await test('typed linting runs with every option valid', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-promise-'))
  await Promise.all([
    writeFile(
      path.join(cwd, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: { module: 'nodenext', noEmit: true, strict: true },
        include: ['*.ts'],
      })
    ),
    writeFile(path.join(cwd, 'package.json'), '{"type":"module"}\n'),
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
