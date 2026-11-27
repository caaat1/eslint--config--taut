import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint } from 'eslint'
import { resolveConfig } from 'prettier'

import packageJson from '../../../../package.json' with { type: 'json' }
import { buildLayerList } from '../../../layer/list/build/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { readRules } from '../../../rules/read/function.ts'

import { pluginPrettierConfig } from './const.ts'

const file = [
  'a.cjs',
  'a.js',
  'a.mts',
  'a.ts',
  'sub/a.ts',
  'a.json',
  'package.json',
  'sub/a.json',
  'tsconfig.json',
  'tsconfig.build.json',
  '.vscode/settings.json',
  'a.jsonc',
  'a.json5',
  'README.md',
  'sub/a.md',
]

async function readEslintOption(cwd: string, name: string): Promise<unknown> {
  const eslint = new ESLint({
    cwd,
    overrideConfig: buildProjectConfig({
      decision: [],
      layer: buildLayerList({ engines: packageJson.engines.node }),
    }),
    overrideConfigFile: true,
  })
  const { 'prettier/prettier': entry } = await readRules(
    eslint,
    path.join(cwd, name)
  )
  assert.ok(Array.isArray(entry), `${name}: no prettier/prettier entry`)
  return entry.at(1)
}

await test('Prettier, reading the config, formats each file as ESLint does', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-prettier-config-'))
  await writeFile(
    path.join(cwd, 'prettier.config.mjs'),
    `export default ${JSON.stringify(pluginPrettierConfig)}\n`
  )
  const actual = await Promise.all(
    file.map(async (name) => ({
      name,
      option: await resolveConfig(path.join(cwd, name), {
        editorconfig: false,
      }),
    }))
  )
  const expected = await Promise.all(
    file.map(async (name) => ({
      name,
      option: await readEslintOption(cwd, name),
    }))
  )
  assert.deepEqual(actual, expected)
})
