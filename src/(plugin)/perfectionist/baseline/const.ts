import type { Linter } from 'eslint'
import plugin from 'eslint-plugin-perfectionist'
import { Alphabet } from 'eslint-plugin-perfectionist/alphabet'

import { fileCode } from '../../../(file)/code/const.ts'
import { ensureEslintPlugin } from '../../../eslint/plugin/ensure/function.ts'
import { pluginPerfectionistNamespace } from '../namespace/const.ts'

const prefix = `${pluginPerfectionistNamespace}/`

const alphabetCharCode = Alphabet.generateCompleteAlphabet()
  .sortByCharCodeAt()
  .getCharacters()

const withoutOption = [
  'sort-array-includes',
  'sort-export-attributes',
  'sort-exports',
  'sort-heritage-clauses',
  'sort-import-attributes',
  'sort-interfaces',
  'sort-jsx-props',
  'sort-maps',
  'sort-object-types',
  'sort-sets',
  'sort-switch-case',
]

const atStrictest: Linter.RulesRecord = {
  'sort-classes': [
    'error',
    {
      ignoreCallbackDependenciesPatterns: [],
      newlinesBetweenOverloadSignatures: 0,
      useExperimentalDependencyDetection: true,
    },
  ],
  'sort-decorators': [
    'error',
    {
      sortOnAccessors: true,
      sortOnClasses: true,
      sortOnMethods: true,
      sortOnParameters: true,
      sortOnProperties: true,
    },
  ],
  'sort-imports': ['error', { sortSideEffects: true }],
  'sort-intersection-types': ['error', { ignoreCallableTypes: false }],
  'sort-modules': [
    'error',
    { sortArrowFunctions: true, useExperimentalDependencyDetection: true },
  ],
  'sort-objects': [
    'error',
    {
      partitionByComputedKey: false,
      styledComponents: true,
      useExperimentalDependencyDetection: true,
    },
  ],
  'sort-variable-declarations': [
    'error',
    {
      ignoreCallbackDependenciesPatterns: [],
      useExperimentalDependencyDetection: true,
    },
  ],
}

export const pluginPerfectionistBaseline: Linter.Config = {
  files: [...fileCode],
  name: 'taut/baseline/perfectionist',
  plugins: { [pluginPerfectionistNamespace]: ensureEslintPlugin(plugin) },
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
  settings: {
    perfectionist: {
      alphabet: alphabetCharCode,
      ignoreCase: false,
      newlinesBetween: 0,
      newlinesInside: 'newlinesBetween',
      order: 'asc',
      partitionByComment: false,
      partitionByNewLine: false,
      specialCharacters: 'keep',
      type: 'custom',
    },
  },
}
