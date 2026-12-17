import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint, type Linter } from 'eslint'
import { major } from 'semver'

import { pluginImportXLayer } from '../../../../(plugin)/importX/layer/const.ts'
import { pluginNLayer } from '../../../../(plugin)/n/layer/const.ts'
import { pluginTypescriptEslintLayer } from '../../../../(plugin)/typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../../../(plugin)/unicorn/layer/const.ts'
import { pluginUnicornNamespace } from '../../../../(plugin)/unicorn/namespace/const.ts'
import { coreLayer } from '../../../../core/layer/const.ts'
import { checkDecision } from '../../../../decision/check/function.ts'
import { decisionCheckSample } from '../../../../decision/check/sample/const.ts'
import type { Layer } from '../../../../layer/type.ts'
import { buildProjectConfig } from '../../../../project/config/build/function.ts'
import { environmentNodeApi } from '../../api/const.ts'

import { buildEnvironmentNodeLayer } from './function.ts'

const engines = '^22.22.2 || ^24.15.0 || >=26.0.0'
const layerOther: readonly Layer[] = [
  coreLayer,
  pluginTypescriptEslintLayer,
  pluginUnicornLayer,
  pluginImportXLayer,
]
const nodeLayer = buildEnvironmentNodeLayer({ engines })
const layer = [...layerOther, nodeLayer, pluginNLayer]

function hasIteratorMember(member: string): boolean {
  const iterator: unknown = Reflect.get(globalThis, 'Iterator')
  return typeof iterator === 'function' && Reflect.has(iterator, member)
}

const presence: Readonly<Record<string, () => boolean>> = {
  'Error.isError': () => 'isError' in Error,
  'Iterator.concat': () => hasIteratorMember('concat'),
  'Iterator.zip': () => hasIteratorMember('zip'),
  'Map#getOrInsertComputed': () => 'getOrInsertComputed' in Map.prototype,
  'Promise.try': () => 'try' in Promise,
  'RegExp.escape': () => 'escape' in RegExp,
  Temporal: () => 'Temporal' in globalThis,
  'Uint8Array.fromBase64': () => 'fromBase64' in Uint8Array,
  'Uint8Array.fromHex': () => 'fromHex' in Uint8Array,
}

function listRelaxed(range: string): string[] {
  return buildEnvironmentNodeLayer({ engines: range })
    .decision.map(({ rule }) => rule)
    .filter((rule) => rule.startsWith(`${pluginUnicornNamespace}/`))
}

function sorted(rules: readonly string[]): string[] {
  return rules.toSorted((left, right) => left.localeCompare(right))
}

async function lintFiles(
  config: readonly Linter.Config[],
  files: Readonly<Record<string, string>>
): Promise<Readonly<Record<string, string[]>>> {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-node-'))
  await Promise.all(
    Object.entries(files).map(async ([name, text]) => {
      await writeFile(path.join(cwd, name), text)
    })
  )
  const eslint = new ESLint({
    cwd,
    overrideConfig: [...config],
    overrideConfigFile: true,
  })
  const results = await eslint.lintFiles(Object.keys(files))
  return Object.fromEntries(
    results.map(({ filePath, messages }) => [
      path.basename(filePath),
      messages.map(({ message, ruleId }) => ruleId ?? message),
    ])
  )
}

await test('Node’s globals are declared, CommonJS names only in .cjs', async () => {
  const found = await lintFiles(
    buildProjectConfig({ decision: [], layer: [coreLayer, nodeLayer] }),
    {
      'global.js': 'export const here = process.cwd()\n',
      'name.cjs': 'module.exports = __dirname\n',
      'name.js': 'export const here = __dirname\n',
    }
  )
  assert.ok(
    !(found['global.js'] ?? []).includes('no-undef'),
    'process undefined'
  )
  assert.ok(
    !(found['name.cjs'] ?? []).includes('no-undef'),
    '__dirname undefined'
  )
  assert.ok((found['name.js'] ?? []).includes('no-undef'), '__dirname in ESM')
})

await test('Node’s own modules may be imported', async () => {
  const files = {
    'read.js':
      "import { readFile } from 'node:fs/promises'\n\n" +
      'export const read = readFile\n',
  }
  const rule = 'import-x/no-nodejs-modules'
  const withNode = await lintFiles(
    buildProjectConfig({ decision: [], layer: [...layerOther, nodeLayer] }),
    files
  )
  const withoutNode = await lintFiles(
    buildProjectConfig({ decision: [], layer: layerOther }),
    files
  )
  assert.ok(!(withNode['read.js'] ?? []).includes(rule), 'still reported')
  assert.ok((withoutNode['read.js'] ?? []).includes(rule), 'never reported')
})

await test('the oldest Node line decides which newer-API rules give way', () => {
  const since26 = [
    'unicorn/prefer-get-or-insert-computed',
    'unicorn/prefer-iterator-concat',
    'unicorn/prefer-iterator-zip',
    'unicorn/prefer-temporal',
    'unicorn/prefer-temporal-conversion',
    'unicorn/prefer-uint8array-base64',
    'unicorn/prefer-uint8array-hex',
  ]
  const since24 = [
    'unicorn/prefer-error-is-error',
    'unicorn/prefer-promise-try',
    'unicorn/prefer-regexp-escape',
  ]
  assert.deepEqual(
    sorted(listRelaxed(engines)),
    sorted([...since24, ...since26])
  )
  assert.deepEqual(
    sorted(listRelaxed('>=23.0.0')),
    sorted(listRelaxed(engines))
  )
  assert.deepEqual(sorted(listRelaxed('>=24.0.0')), sorted(since26))
  assert.deepEqual(listRelaxed('>=26.0.0'), ['unicorn/prefer-iterator-zip'])
})

await test('the API table matches the Node running the tests', () => {
  const line = major(process.version)
  const names = [
    ...new Set(Object.values(environmentNodeApi).map(({ name }) => name)),
  ]
  assert.deepEqual(sorted(names), sorted(Object.keys(presence)))
  for (const { name, since } of Object.values(environmentNodeApi)) {
    const shouldBePresent = since !== undefined && line >= since
    assert.equal(
      presence[name]?.(),
      shouldBePresent,
      `${name} on Node ${String(line)}`
    )
  }
})

await test('an engines range no Node satisfies is refused', () => {
  assert.throws(() => buildEnvironmentNodeLayer({ engines: '<0.0.0' }), {
    message: /no Node version satisfies it/v,
  })
})

await test('the layers pass the check, no record stale or unowned', async () => {
  const config = buildProjectConfig({ decision: [], layer })
  assert.deepEqual(
    await checkDecision({
      actual: { overrideConfig: config, overrideConfigFile: true },
      cwd: process.cwd(),
      decision: [],
      files: [...decisionCheckSample, 'a.cjs'],
      layer,
    }),
    { stale: [], undecided: [], unowned: [] }
  )
})
