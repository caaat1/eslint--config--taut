import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

import type { Linter } from 'eslint'

import { buildEnvironmentNodeLayer } from '../(environment)/node/layer/build/function.ts'
import { buildPluginImportXLayer } from '../(plugin)/importX/layer/build/function.ts'
import type { PluginImportXOrderVariant } from '../(plugin)/importX/order/variant/type.ts'
import { roleTestLayer } from '../(role)/test/layer/const.ts'
import { coreLayer } from '../core/layer/const.ts'
import { isObject } from '../object/is/function.ts'
import { buildProjectConfig } from '../project/config/build/function.ts'
import { splitRuleEntry } from '../rule/entry/split/function.ts'

import type { Layer } from './type.ts'

const pluginRoot = path.join(import.meta.dirname, '..', '(plugin)')
const severityAllowed = new Set<unknown>([0, 2, 'error', 'off'])
const importOrderLayer: Readonly<Record<PluginImportXOrderVariant, Layer>> = {
  byName: buildPluginImportXLayer({ importOrder: 'byName' }),
  groups: buildPluginImportXLayer({ importOrder: 'groups' }),
  none: buildPluginImportXLayer({ importOrder: 'none' }),
  typesApart: buildPluginImportXLayer({ importOrder: 'typesApart' }),
}

function isLayer(value: unknown): value is Layer {
  return (
    isObject(value) &&
    'baseline' in value &&
    Array.isArray(value.baseline) &&
    'decision' in value &&
    Array.isArray(value.decision)
  )
}

async function readPluginLayer(): Promise<Map<string, Layer[]>> {
  const entries = await readdir(pluginRoot, { withFileTypes: true })
  const folders = entries
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => name)
  const modules = await Promise.all(
    folders.map(
      async (name): Promise<unknown> =>
        await import(
          pathToFileURL(path.join(pluginRoot, name, 'layer', 'const.ts')).href
        )
    )
  )
  return new Map(
    folders.map((name, index) => {
      const module = modules.at(index)
      if (isObject(module)) {
        return [name, Object.values(module).filter(isLayer)]
      }
      return [name, []]
    })
  )
}

function readSeverity(entry: Linter.RuleEntry): Linter.RuleSeverity {
  const [level] = splitRuleEntry(entry)
  return level
}

function listBelowError(name: string, layer: Layer): string[] {
  return buildProjectConfig({ decision: [], layer: [layer] }).flatMap(
    (config) =>
      Object.entries(config.rules ?? {})
        .filter(
          ([, entry]) =>
            entry !== undefined && !severityAllowed.has(readSeverity(entry))
        )
        .map(([rule]) => `${name}: ${rule}`)
  )
}

await test('each plugin folder holds exactly one layer', async () => {
  const pluginLayer = await readPluginLayer()
  for (const [name, layers] of pluginLayer) {
    assert.equal(layers.length, 1, `${name}: ${String(layers.length)} layers`)
  }
})

await test('every rule of every layer is off or at error', async () => {
  const layers: [string, Layer][] = [
    ['core', coreLayer],
    ['environment node', buildEnvironmentNodeLayer({ engines: '>=0.0.0' })],
    ['role test', roleTestLayer],
    ...[...(await readPluginLayer())].flatMap(([name, found]) =>
      found.map((layer): [string, Layer] => [name, layer])
    ),
    ...Object.entries(importOrderLayer).map(
      ([variant, layer]): [string, Layer] => [`importX ${variant}`, layer]
    ),
  ]
  assert.deepEqual(
    layers.flatMap(([name, layer]) => listBelowError(name, layer)),
    []
  )
})
