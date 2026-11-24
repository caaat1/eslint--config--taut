import markdown from '@eslint/markdown'
import type { Linter } from 'eslint'
import prettier from 'eslint-plugin-prettier'
import unicorn from 'eslint-plugin-unicorn'

import { fileMarkdown } from '../../../(file)/markdown/const.ts'
import { ensureEslintPlugin } from '../../../eslint/plugin/ensure/function.ts'
import { pluginPrettierNamespace } from '../../prettier/namespace/const.ts'
import { buildPluginUnicornMirror } from '../../unicorn/mirror/build/function.ts'
import { pluginUnicornNamespace } from '../../unicorn/namespace/const.ts'
import { pluginMarkdownNamespace } from '../namespace/const.ts'

const prefix = `${pluginMarkdownNamespace}/`

const definition = {
  allowDefinitions: [],
  allowFootnoteDefinitions: [],
  checkFootnoteDefinitions: true,
}

const withoutOption = [
  'no-bare-urls',
  'no-empty-images',
  'no-empty-links',
  'no-invalid-label-refs',
  'no-reference-like-urls',
  'no-reversed-media-syntax',
  'require-alt-text',
]

const atStrictest: Linter.RulesRecord = {
  'no-duplicate-definitions': ['error', definition],
  'no-duplicate-headings': ['error', { checkSiblingsOnly: false }],
  'no-empty-definitions': ['error', definition],
  'no-html': ['error', { allowed: [], allowedIgnoreCase: false }],
  'no-missing-atx-heading-space': ['error', { checkClosedHeadings: true }],
  'no-missing-label-refs': ['error', { allowLabels: [] }],
  'no-missing-link-fragments': [
    'error',
    { allowPattern: '', ignoreCase: false },
  ],
  'no-space-in-emphasis': ['error', { checkStrikethrough: true }],
  'no-unused-definitions': ['error', definition],
  'table-column-count': ['error', { checkMissingCells: true }],
}

export const pluginMarkdownBaseline: Linter.Config = {
  files: [...fileMarkdown],
  language: 'markdown/gfm',
  languageOptions: { frontmatter: 'yaml' },
  name: 'taut/baseline/markdown',
  plugins: {
    [pluginMarkdownNamespace]: ensureEslintPlugin(markdown),
    [pluginPrettierNamespace]: ensureEslintPlugin(prettier),
    [pluginUnicornNamespace]: ensureEslintPlugin(unicorn),
  },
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
    'unicorn/no-empty-link-text': 'error',
    'unicorn/no-javascript-url': 'error',
    ...buildPluginUnicornMirror({ language: 'markdown/gfm' }),
  },
}
