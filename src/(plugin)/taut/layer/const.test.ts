import assert from 'node:assert/strict'
import { test } from 'node:test'

import { coreLayer } from '../../../core/layer/const.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginTaut } from '../const.ts'
import { pluginTautNamespace } from '../namespace/const.ts'

import { pluginTautLayer } from './const.ts'

const prefix = `${pluginTautNamespace}/`
const layer = [coreLayer, pluginTypescriptEslintLayer, pluginTautLayer]
const config = buildProjectConfig({ decision: [], layer })

await test('the layer holds every taut rule, and no other', () => {
  assert.deepEqual(
    listLayerRule(pluginTautLayer).filter((rule) => rule.startsWith(prefix)),
    Object.keys(pluginTaut.rules ?? {})
      .map((name) => `${prefix}${name}`)
      .toSorted((left, right) => left.localeCompare(right))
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
