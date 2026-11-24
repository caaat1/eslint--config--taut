import assert from 'node:assert/strict'
import { test } from 'node:test'

import { pluginImportXLayer } from '../../../(plugin)/importX/layer/const.ts'
import { roleTestLayer } from '../../../(role)/test/layer/const.ts'
import { coreLayer } from '../../../core/layer/const.ts'

import { buildLayerList } from './function.ts'

const engines = '>=22.0.0'

await test('the list starts at core and ends with the test role', () => {
  const list = buildLayerList({ engines })
  assert.equal(list.length, 18)
  assert.equal(list.at(0), coreLayer)
  assert.equal(list.at(-1), roleTestLayer)
})

await test('the import order defaults to groups and can be chosen', () => {
  const groups = buildLayerList({ engines }).at(3)
  const byName = buildLayerList({ engines, importOrder: 'byName' }).at(3)
  assert.deepEqual(groups, pluginImportXLayer)
  assert.notDeepEqual(byName, pluginImportXLayer)
})
