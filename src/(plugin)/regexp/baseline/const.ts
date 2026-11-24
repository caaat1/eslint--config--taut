import type { Linter } from 'eslint'
import plugin from 'eslint-plugin-regexp'

import { fileCode } from '../../../(file)/code/const.ts'
import { ensureEslintPlugin } from '../../../eslint/plugin/ensure/function.ts'
import { pluginRegexpNamespace } from '../namespace/const.ts'

const prefix = `${pluginRegexpNamespace}/`

const withoutOption = [
  'confusing-quantifier',
  'control-character-escape',
  'grapheme-string-literal',
  'negation',
  'no-contradiction-with-assertion',
  'no-control-character',
  'no-dupe-characters-character-class',
  'no-empty-alternative',
  'no-empty-capturing-group',
  'no-empty-character-class',
  'no-empty-group',
  'no-empty-lookarounds-assertion',
  'no-empty-string-literal',
  'no-escape-backspace',
  'no-extra-lookaround-assertions',
  'no-invalid-regexp',
  'no-invisible-character',
  'no-non-standard-flag',
  'no-octal',
  'no-optional-assertion',
  'no-potentially-useless-backreference',
  'no-standalone-backslash',
  'no-trivially-nested-assertion',
  'no-trivially-nested-quantifier',
  'no-useless-assertions',
  'no-useless-backreference',
  'no-useless-dollar-replacements',
  'no-useless-escape',
  'no-useless-lazy',
  'no-useless-quantifier',
  'no-useless-range',
  'no-useless-set-operand',
  'no-useless-string-literal',
  'no-useless-two-nums-quantifier',
  'no-zero-quantifier',
  'optimal-lookaround-quantifier',
  'prefer-escape-replacement-dollar-char',
  'prefer-named-backreference',
  'prefer-named-capture-group',
  'prefer-plus-quantifier',
  'prefer-predefined-assertion',
  'prefer-question-quantifier',
  'prefer-regexp-exec',
  'prefer-regexp-test',
  'prefer-set-operation',
  'prefer-star-quantifier',
  'prefer-unicode-codepoint-escapes',
  'prefer-w',
  'require-unicode-regexp',
  'require-unicode-sets-regexp',
  'simplify-set-operations',
  'sort-alternatives',
  'sort-flags',
  'strict',
  'use-ignore-case',
]

const atStrictest: Linter.RulesRecord = {
  'no-dupe-disjunctions': [
    'error',
    {
      report: 'all',
      reportExponentialBacktracking: 'potential',
      reportUnreachable: 'potential',
    },
  ],
  'no-lazy-ends': ['error', { ignorePartial: false }],
  'no-legacy-features': [
    'error',
    {
      prototypeMethods: ['compile'],
      staticProperties: [
        'input',
        '$_',
        'lastMatch',
        '$&',
        'lastParen',
        '$+',
        'leftContext',
        '$`',
        'rightContext',
        "$'",
        '$1',
        '$2',
        '$3',
        '$4',
        '$5',
        '$6',
        '$7',
        '$8',
        '$9',
      ],
    },
  ],
  'no-misleading-capturing-group': ['error', { reportBacktrackingEnds: true }],
  'no-misleading-unicode-character': ['error', { fixable: false }],
  'no-missing-g-flag': ['error', { strictTypes: true }],
  'no-obscure-range': ['error', { allowed: 'alphanumeric' }],
  'no-super-linear-backtracking': ['error', { report: 'potential' }],
  'no-super-linear-move': [
    'error',
    { ignorePartial: false, ignoreSticky: false, report: 'potential' },
  ],
  'no-unused-capturing-group': ['error', { allowNamed: false, fixable: false }],
  'no-useless-character-class': ['error', { ignores: [] }],
  'no-useless-flag': ['error', { ignore: [], strictTypes: true }],
  'no-useless-non-capturing-group': ['error', { allowTop: 'never' }],
  'optimal-quantifier-concatenation': ['error', { capturingGroups: 'report' }],
  'prefer-lookaround': ['error', { lookbehind: true, strictTypes: true }],
  'prefer-named-replacement': ['error', { strictTypes: true }],
  'prefer-quantifier': ['error', { allows: [] }],
  'prefer-range': ['error', { target: 'all' }],
  'prefer-result-array-groups': ['error', { strictTypes: true }],
}

export const pluginRegexpBaseline: Linter.Config = {
  files: [...fileCode],
  name: 'taut/baseline/regexp',
  plugins: { [pluginRegexpNamespace]: ensureEslintPlugin(plugin) },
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
