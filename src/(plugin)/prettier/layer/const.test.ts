import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint } from 'eslint'
import plugin from 'eslint-plugin-prettier'
import { format } from 'prettier'

import { coreLayer } from '../../../core/layer/const.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../unicorn/layer/const.ts'
import { pluginPrettierNamespace } from '../namespace/const.ts'
import { pluginPrettierOption } from '../option/const.ts'

import { pluginPrettierLayer } from './const.ts'

const layer = [
  coreLayer,
  pluginTypescriptEslintLayer,
  pluginUnicornLayer,
  pluginPrettierLayer,
]
const config = buildProjectConfig({ decision: [], layer })
const sample =
  "export function greet(name: string): string {\n  return 'Hi, ' + name\n}\n"

async function lintPrettier(
  files: Readonly<Record<string, string>>
): Promise<string[]> {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-prettier-'))
  await Promise.all([
    writeFile(
      path.join(cwd, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: { module: 'nodenext', noEmit: true, strict: true },
        include: ['*.ts'],
      })
    ),
    writeFile(path.join(cwd, 'package.json'), '{"type":"module"}\n'),
    ...Object.entries(files).map(async ([name, text]) => {
      await writeFile(path.join(cwd, name), text)
    }),
  ])
  const eslint = new ESLint({
    cwd,
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const results = await eslint.lintFiles(['*.ts'])
  return results.flatMap(({ filePath, messages }) =>
    messages
      .filter(
        ({ fatal, ruleId }) =>
          ruleId === 'prettier/prettier' || (fatal ?? false)
      )
      .map(({ line }) => `${path.basename(filePath)}:${String(line)}`)
  )
}

await test('the layer holds the one prettier rule, and no other', () => {
  assert.deepEqual(
    listLayerRule(pluginPrettierLayer).filter((rule) =>
      rule.startsWith(`${pluginPrettierNamespace}/`)
    ),
    Object.keys(plugin.rules ?? {}).map(
      (name) => `${pluginPrettierNamespace}/${name}`
    )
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

await test('code in the house style passes, other code is reported', async () => {
  const formatted = await format(sample, {
    ...pluginPrettierOption,
    filepath: 'formatted.ts',
  })
  const unformatted = sample.replace("'Hi, '", '"Hi, "').replace('\n}', ';\n}')
  assert.deepEqual(
    await lintPrettier({
      'formatted.ts': formatted,
      'unformatted.ts': unformatted,
    }),
    ['unformatted.ts:2']
  )
})

await test('a project’s .prettierrc is never read', async () => {
  const formatted = await format(sample, {
    ...pluginPrettierOption,
    filepath: 'formatted.ts',
  })
  assert.deepEqual(
    await lintPrettier({
      '.prettierrc':
        '{ "plugins": ["prettier-plugin-taut-never-installed"] }\n',
      'formatted.ts': formatted,
    }),
    []
  )
})
