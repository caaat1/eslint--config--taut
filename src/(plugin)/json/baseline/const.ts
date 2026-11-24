import json from '@eslint/json'
import type { Linter } from 'eslint'
import prettier from 'eslint-plugin-prettier'
import unicorn from 'eslint-plugin-unicorn'

import { fileJsonLock } from '../../../(file)/(json)/lock/const.ts'
import { fileJsoncTool } from '../../../(file)/(jsonc)/tool/const.ts'
import { fileJson } from '../../../(file)/json/const.ts'
import { fileJson5 } from '../../../(file)/json5/const.ts'
import { fileJsonc } from '../../../(file)/jsonc/const.ts'
import { ensureEslintPlugin } from '../../../eslint/plugin/ensure/function.ts'
import { pluginPrettierNamespace } from '../../prettier/namespace/const.ts'
import { buildPluginUnicornMirror } from '../../unicorn/mirror/build/function.ts'
import { pluginUnicornNamespace } from '../../unicorn/namespace/const.ts'
import { pluginJsonNamespace } from '../namespace/const.ts'

const plugins = {
  [pluginJsonNamespace]: ensureEslintPlugin(json),
  [pluginPrettierNamespace]: ensureEslintPlugin(prettier),
  [pluginUnicornNamespace]: ensureEslintPlugin(unicorn),
}

const ruleOwn: Linter.RulesRecord = {
  'json/no-duplicate-keys': 'error',
  'json/no-empty-keys': 'error',
  'json/no-unsafe-values': 'error',
  'json/sort-keys': [
    'error',
    'asc',
    {
      allowLineSeparatedGroups: false,
      caseSensitive: true,
      minKeys: 2,
      natural: false,
    },
  ],
  'json/top-level-interop': 'error',
  'unicorn/comma-spacing': 'error',
  'unicorn/indent': 'error',
  'unicorn/key-name-casing': [
    'error',
    {
      PascalCase: false,
      SCREAMING_SNAKE_CASE: false,
      camelCase: true,
      ignore: [],
      'kebab-case': false,
      snake_case: false,
    },
  ],
  'unicorn/no-loss-of-precision': 'error',
}

function buildRule(language: string): Linter.RulesRecord {
  return { ...ruleOwn, ...buildPluginUnicornMirror({ language }) }
}

export const pluginJsonBaseline: readonly Linter.Config[] = [
  { ignores: [...fileJsonLock], name: 'taut/baseline/json/generated' },
  {
    files: [...fileJson],
    ignores: [...fileJsoncTool],
    language: 'json/json',
    name: 'taut/baseline/json',
    plugins,
    rules: buildRule('json/json'),
  },
  {
    files: [...fileJsonc],
    language: 'json/jsonc',
    languageOptions: { allowTrailingCommas: false },
    name: 'taut/baseline/jsonc',
    plugins,
    rules: buildRule('json/jsonc'),
  },
  {
    files: [...fileJson5],
    language: 'json/json5',
    name: 'taut/baseline/json5',
    plugins,
    rules: buildRule('json/json5'),
  },
]
