import type { Linter } from 'eslint'
import plugin from 'eslint-plugin-n'

import { fileCode } from '../../../(file)/code/const.ts'
import { ensureEslintPlugin } from '../../../eslint/plugin/ensure/function.ts'
import { pluginNNamespace } from '../namespace/const.ts'

const prefix = `${pluginNNamespace}/`

const withoutOption = [
  'global-require',
  'no-callback-literal',
  'no-exports-assign',
  'no-extraneous-import',
  'no-extraneous-require',
  'no-missing-require',
  'no-new-require',
  'no-path-concat',
  'no-process-exit',
  'no-unpublished-bin',
  'prefer-import/assert-strict',
  'prefer-node-protocol',
  'prefer-process-get-builtin-module',
  'prefer-promises/dns',
  'prefer-promises/fs',
  'process-exit-as-throw',
]

const atStrictest: Linter.RulesRecord = {
  hashbang: ['error', { ignoreUnpublished: false }],
  'no-deprecated-api': [
    'error',
    {
      ignoreGlobalItems: [],
      ignoreIndirectDependencies: false,
      ignoreModuleItems: [],
    },
  ],
  'no-missing-import': ['error', { ignoreTypeImport: false }],
  'no-mixed-requires': ['error', { allowCall: false, grouping: true }],
  'no-process-env': ['error', { allowedVariables: [] }],
  'no-sync': ['error', { allowAtRootLevel: false, ignores: [] }],
  'no-top-level-await': ['error', { ignoreBin: false }],
  'no-unpublished-import': [
    'error',
    { ignorePrivate: false, ignoreTypeImport: false },
  ],
  'no-unpublished-require': ['error', { ignorePrivate: false }],
  'no-unsupported-features/es-builtins': ['error', { ignores: [] }],
  'no-unsupported-features/es-syntax': ['error', { ignores: [] }],
  'no-unsupported-features/node-builtins': [
    'error',
    { allowExperimental: false, ignores: [] },
  ],
}

export const pluginNBaseline: Linter.Config = {
  files: [...fileCode],
  name: 'taut/baseline/n',
  plugins: { [pluginNNamespace]: ensureEslintPlugin(plugin) },
  rules: {
    ...Object.fromEntries(
      withoutOption.map((rule) => [`${prefix}${rule}`, 'error'])
    ),
    ...Object.fromEntries(
      Object.entries(atStrictest).map(([rule, entry]) => [
        `${prefix}${rule}`,
        entry,
      ])
    ),
  },
}
