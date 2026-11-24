import assert from 'node:assert/strict'
import { test } from 'node:test'

import { ESLint } from 'eslint'
import plugin from 'eslint-plugin-security'

import { coreLayer } from '../../../core/layer/const.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { pluginImportXLayer } from '../../importX/layer/const.ts'
import { pluginPromiseLayer } from '../../promise/layer/const.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../unicorn/layer/const.ts'
import { pluginSecurityNamespace } from '../namespace/const.ts'

import { pluginSecurityLayer } from './const.ts'

const prefix = `${pluginSecurityNamespace}/`
const layer = [
  coreLayer,
  pluginTypescriptEslintLayer,
  pluginUnicornLayer,
  pluginImportXLayer,
  pluginPromiseLayer,
  pluginSecurityLayer,
]
const config = buildProjectConfig({ decision: [], layer })

await test('the layer holds every live security rule, and no other', () => {
  const live = Object.entries(plugin.rules)
    .filter(
      ([, rule]) =>
        rule.meta?.deprecated === undefined || rule.meta.deprecated === false
    )
    .map(([name]) => `${prefix}${name}`)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(
    listLayerRule(pluginSecurityLayer).filter((rule) =>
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

await test('an exponential regular expression is reported', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText('export const nested = /(a+)+$/v\n', {
    filePath: 'a.js',
  })
  const found = (result?.messages ?? []).map(({ ruleId }) => ruleId)
  assert.ok(found.includes(`${prefix}detect-unsafe-regex`), found.join(', '))
})
