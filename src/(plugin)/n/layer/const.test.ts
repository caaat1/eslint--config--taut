import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint } from 'eslint'
import plugin from 'eslint-plugin-n'

import { buildEnvironmentNodeLayer } from '../../../(environment)/node/layer/build/function.ts'
import { coreLayer } from '../../../core/layer/const.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { pluginImportXLayer } from '../../importX/layer/const.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../unicorn/layer/const.ts'
import { pluginNNamespace } from '../namespace/const.ts'

import { pluginNLayer } from './const.ts'

const prefix = `${pluginNNamespace}/`
const layer = [
  coreLayer,
  pluginTypescriptEslintLayer,
  pluginUnicornLayer,
  pluginImportXLayer,
  buildEnvironmentNodeLayer({ engines: '>=26.0.0' }),
  pluginNLayer,
]
const config = buildProjectConfig({ decision: [], layer })

type Sample = Readonly<{ code: string; rule: string }>

const misplaced: Readonly<Record<string, Sample>> = {
  'callback.js': {
    code: 'export function after(error, data) {\n  return data\n}\n',
    rule: `${prefix}handle-callback-err`,
  },
  'callbackReturn.js': {
    code:
      'export function load(name, next) {\n  if (name) {\n' +
      '    next(undefined, name)\n  }\n  next(undefined, name)\n}\n',
    rule: `${prefix}callback-return`,
  },
  'exports.cjs': {
    code: 'exports.answer = 1\n',
    rule: `${prefix}exports-style`,
  },
  'extension.js': {
    code: "import { run } from './run'\n\nexport const done = run\n",
    rule: `${prefix}file-extension-in-import`,
  },
  'process.js': {
    code: "import process from 'node:process'\n\nexport const here = process\n",
    rule: `${prefix}prefer-global/process`,
  },
}

async function lintProject(
  files: Readonly<Record<string, string>>
): Promise<Readonly<Record<string, string[]>>> {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-n-'))
  await Promise.all(
    Object.entries(files).map(async ([name, text]) => {
      await writeFile(path.join(cwd, name), text)
    })
  )
  const eslint = new ESLint({
    cwd,
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const linted = Object.keys(files).filter((name) => name !== 'package.json')
  const results = await eslint.lintFiles(linted)
  return Object.fromEntries(
    results.map(({ filePath, messages }) => [
      path.basename(filePath),
      messages.map(({ message, ruleId }) => ruleId ?? message),
    ])
  )
}

await test('the layer holds every live n rule, and no other', () => {
  const live = Object.entries(plugin.rules ?? {})
    .filter(
      ([, rule]) =>
        rule.meta?.deprecated === undefined || rule.meta.deprecated === false
    )
    .map(([name]) => `${prefix}${name}`)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(listLayerRule(pluginNLayer), live)
})

await test('the layers pass the check, no record stale or unowned', async () => {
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

await test('a bin may await at the top level, a library may not', async () => {
  const found = await lintProject({
    'cli.js':
      "#!/usr/bin/env node\nimport { run } from './run.js'\n\n" +
      'await run()\n',
    'library.js': 'export const value = await Promise.resolve(1)\n',
    'package.json': JSON.stringify({
      bin: { demo: './cli.js' },
      engines: { node: '>=26.0.0' },
      name: 'demo',
      type: 'module',
      version: '1.0.0',
    }),
    'run.js': 'export async function run() {}\n',
  })
  const rule = `${prefix}no-top-level-await`
  assert.ok(!(found['cli.js'] ?? []).includes(rule), 'the bin is reported')
  assert.ok((found['library.js'] ?? []).includes(rule), 'the library passes')
})

await test('each convention reports its misplacement', async () => {
  const found = await lintProject({
    ...Object.fromEntries(
      Object.entries(misplaced).map(([name, { code }]) => [name, code])
    ),
    'package.json': JSON.stringify({ name: 'demo', type: 'module' }),
    'run.js': 'export function run() {}\n',
  })
  for (const [name, { rule }] of Object.entries(misplaced)) {
    assert.ok((found[name] ?? []).includes(rule), `${name}: ${rule} silent`)
  }
})

await test('typed linting runs with every option valid, no-sync too', async () => {
  const found = await lintProject({
    'clean.js':
      "import { readFile } from 'node:fs/promises'\n\n" +
      'export async function read(file) {\n' +
      "  return await readFile(file, 'utf8')\n}\n",
    'clean.ts': "export const answer = 'yes'\n",
    'package.json': JSON.stringify({ name: 'demo', type: 'module' }),
    'read.ts':
      "import { readFileSync } from 'node:fs'\n\n" +
      "export const text = readFileSync('a.txt', 'utf8')\n",
    'tsconfig.json': JSON.stringify({
      compilerOptions: { module: 'nodenext', noEmit: true, strict: true },
      include: ['*.ts'],
    }),
  })
  assert.deepEqual(found['clean.js'], [])
  assert.deepEqual(found['clean.ts'], [])
  assert.ok(
    (found['read.ts'] ?? []).includes(`${prefix}no-sync`),
    'no-sync silent'
  )
})
