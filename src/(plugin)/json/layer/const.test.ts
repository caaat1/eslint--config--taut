import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import json from '@eslint/json'
import { ESLint } from 'eslint'
import unicorn from 'eslint-plugin-unicorn'
import { format } from 'prettier'

import { coreLayer } from '../../../core/layer/const.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { pluginPrettierLayer } from '../../prettier/layer/const.ts'
import { pluginPrettierOption } from '../../prettier/option/const.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../unicorn/layer/const.ts'
import { pluginUnicornNamespace } from '../../unicorn/namespace/const.ts'
import { pluginJsonNamespace } from '../namespace/const.ts'

import { pluginJsonLayer } from './const.ts'

const layer = [
  coreLayer,
  pluginTypescriptEslintLayer,
  pluginUnicornLayer,
  pluginPrettierLayer,
  pluginJsonLayer,
]
const config = buildProjectConfig({ decision: [], layer })
const file = [
  ...decisionCheckSample,
  'a.json',
  'a.jsonc',
  'a.json5',
  'package.json',
  'tsconfig.json',
]
const languageJson = new Set(['json/json', 'json/json5', 'json/jsonc'])

const formattedSample: Readonly<Record<string, string>> = {
  'data.json': '{"alpha": 1, "beta": {"gamma": [1, 2], "zeta": true}}\n',
  'notes.jsonc': '{\n  // a note\n  "alpha": 1,\n  "beta": [1, 2]\n}\n',
  'package.json':
    '{"exports": {".": {"types": "./a.d.ts", "default": "./a.js"}}, ' +
    '"name": "demo", "scripts": {"type-check": "tsc"}}\n',
  'settings.json5': "{alpha: 1, beta: 'two'}\n",
  'tsconfig.json':
    '{\n  // the build program\n  "compilerOptions": {"strict": true}\n}\n',
}

const misplaced: Readonly<
  Record<string, Readonly<{ code: string; owner: readonly string[] }>>
> = {
  'caseOrder.json': {
    code: '{ "ab": 1, "aB": 2 }\n',
    owner: ['json/sort-keys'],
  },
  'insecure.json': {
    // eslint-disable-next-line unicorn/prefer-https -- the sample it must flag
    code: '{ "homepage": "http://example.com" }\n',
    owner: ['unicorn/prefer-https'],
  },
  'kebab.json': {
    code: '{ "first-key": 1 }\n',
    owner: ['unicorn/key-name-casing'],
  },
  'package.json': {
    code: '{\n  "version": "1.0.0",\n  "name": "demo"\n}\n',
    owner: [],
  },
  'tabs.json': {
    code: '{\n\t"alpha": 1\n}\n',
    owner: ['prettier/prettier'],
  },
  'trailing.jsonc': {
    code: '{ "alpha": 1, }\n',
    owner: ['Parsing'],
  },
  'unsorted.json': {
    code: '{ "beta": 1, "alpha": 2 }\n',
    owner: ['json/sort-keys'],
  },
}

async function lintJson(
  files: Readonly<Record<string, string>>
): Promise<Readonly<Record<string, string[]>>> {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-json-'))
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
  const results = await eslint.lintFiles(Object.keys(files))
  return Object.fromEntries(
    results.map(({ filePath, messages }) => [
      path.basename(filePath),
      [...new Set(messages.map(({ ruleId }) => ruleId ?? 'Parsing'))].toSorted(
        (left, right) => left.localeCompare(right)
      ),
    ])
  )
}

await test('the layer holds every JSON rule of json and unicorn', () => {
  const unicornJson = Object.entries(unicorn.rules ?? {})
    .filter(([, rule]) => {
      const languages: unknown = rule.meta?.languages
      const isLive =
        rule.meta?.deprecated === undefined || rule.meta.deprecated === false
      return (
        isLive &&
        Array.isArray(languages) &&
        languages.some(
          (language: unknown) =>
            language === '*' ||
            (typeof language === 'string' && languageJson.has(language))
        )
      )
    })
    .map(([name]) => `${pluginUnicornNamespace}/${name}`)
  const expected = [
    ...Object.keys(json.rules).map((name) => `${pluginJsonNamespace}/${name}`),
    ...unicornJson,
    'prettier/prettier',
  ].toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(listLayerRule(pluginJsonLayer), expected)
})

await test('the layers pass the check on JSON files', async () => {
  assert.deepEqual(
    await checkDecision({
      actual: { overrideConfig: config, overrideConfigFile: true },
      cwd: process.cwd(),
      decision: [],
      files: file,
      layer,
    }),
    { stale: [], undecided: [], unowned: [] }
  )
})

await test('Prettier’s JSON passes every JSON rule', async () => {
  const formatted = Object.fromEntries(
    await Promise.all(
      Object.entries(formattedSample).map(
        async ([name, code]): Promise<[string, string]> => [
          name,
          await format(code, {
            ...pluginPrettierOption,
            filepath: name,
            trailingComma: 'none',
          }),
        ]
      )
    )
  )
  assert.deepEqual(
    await lintJson(formatted),
    Object.fromEntries(Object.keys(formattedSample).map((name) => [name, []]))
  )
})

await test('each misplacement is reported by its owner', async () => {
  const codeByName = Object.fromEntries(
    Object.entries(misplaced).map(([name, { code }]) => [name, code])
  )
  assert.deepEqual(
    await lintJson(codeByName),
    Object.fromEntries(
      Object.entries(misplaced).map(([name, { owner }]) => [name, owner])
    )
  )
})

await test('only VS Code’s own files keep dotted keys; a nested file needs none', async () => {
  const eslint = new ESLint({
    cwd: process.cwd(),
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const dotted = '{\n  "statusBar.background": "#3c4e23ff"\n}\n'
  const nested = '{\n  "statusBar": {\n    "background": "#3c4e23ff"\n  }\n}\n'
  async function isCasingReported(
    code: string,
    sample: string
  ): Promise<boolean> {
    const [result] = await eslint.lintText(code, {
      filePath: path.join(process.cwd(), sample),
    })
    return (result?.messages ?? []).some(
      ({ ruleId }) => ruleId === `${pluginUnicornNamespace}/key-name-casing`
    )
  }
  const deeper = path.join('.vscode', 'settings', 'palette.hwb.jsonc')
  assert.deepEqual(
    {
      dottedDeeper: await isCasingReported(dotted, deeper),
      nestedDeeper: await isCasingReported(nested, deeper),
      vscodeOwn: await isCasingReported(
        dotted,
        path.join('.vscode', 'settings.json')
      ),
    },
    { dottedDeeper: true, nestedDeeper: false, vscodeOwn: false }
  )
})

await test('a $schema key passes in any JSON file; other keys keep camelCase', async () => {
  const eslint = new ESLint({
    cwd: process.cwd(),
    overrideConfig: config,
    overrideConfigFile: true,
  })
  async function isCasingReported(code: string): Promise<boolean> {
    const [result] = await eslint.lintText(code, {
      filePath: path.join(process.cwd(), 'stats', 'config.json'),
    })
    return (result?.messages ?? []).some(
      ({ ruleId }) => ruleId === `${pluginUnicornNamespace}/key-name-casing`
    )
  }
  assert.deepEqual(
    {
      dollarOther: await isCasingReported('{\n  "$id": "a"\n}\n'),
      schema: await isCasingReported('{\n  "$schema": "a.json"\n}\n'),
    },
    { dollarOther: true, schema: false }
  )
})
