import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint } from 'eslint'
import plugin from 'eslint-plugin-regexp'

import { coreLayer } from '../../../core/layer/const.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { pluginImportXLayer } from '../../importX/layer/const.ts'
import { pluginPromiseLayer } from '../../promise/layer/const.ts'
import { pluginSecurityLayer } from '../../security/layer/const.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../unicorn/layer/const.ts'
import { pluginRegexpNamespace } from '../namespace/const.ts'

import { pluginRegexpLayer } from './const.ts'

const prefix = `${pluginRegexpNamespace}/`
const layer = [
  coreLayer,
  pluginTypescriptEslintLayer,
  pluginUnicornLayer,
  pluginImportXLayer,
  pluginPromiseLayer,
  pluginSecurityLayer,
  pluginRegexpLayer,
]
const config = buildProjectConfig({ decision: [], layer })

async function lintPattern(pattern: string): Promise<readonly string[]> {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(
    `export const pattern = ${pattern}\n`,
    { filePath: 'a.js' }
  )
  return (result?.messages ?? []).map(
    ({ message, ruleId }) => ruleId ?? message
  )
}

await test('the layer holds every live regexp rule, and no other', () => {
  const live = Object.entries(plugin.rules)
    .filter(
      ([, rule]) => rule.meta.deprecated === undefined || !rule.meta.deprecated
    )
    .map(([name]) => `${prefix}${name}`)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(
    listLayerRule(pluginRegexpLayer).filter((rule) => rule.startsWith(prefix)),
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

await test('prefer-range’s relaxation takes effect: only obscure runs pass', async () => {
  assert.deepEqual(await lintPattern('/[!"#$%]/v'), [])
  assert.deepEqual(await lintPattern('/[abcd]/v'), [`${prefix}prefer-range`])
})

await test('the escape conventions agree with unicorn’s', async () => {
  assert.deepEqual(await lintPattern(String.raw`/\u{A9}\u{1F60A}/v`), [])
  const hexadecimal = await lintPattern(String.raw`/\xA9/v`)
  assert.deepEqual(
    hexadecimal.toSorted((left, right) => left.localeCompare(right)),
    [`${prefix}hexadecimal-escape`, 'unicorn/prefer-unicode-code-point-escapes']
  )
  const lowercase = await lintPattern(String.raw`/\u{1f60a}/v`)
  assert.deepEqual(
    lowercase.toSorted((left, right) => left.localeCompare(right)),
    [`${prefix}letter-case`, 'unicorn/escape-case']
  )
})

await test('typed linting runs with every option valid', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-regexp-'))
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
      'export function isDigit(text: string): boolean {\n' +
        `${String.raw`  return /^\d$/v.test(text)`}\n}\n`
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
