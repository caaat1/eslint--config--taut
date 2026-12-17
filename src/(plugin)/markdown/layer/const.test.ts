import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import markdown from '@eslint/markdown'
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
import { pluginMarkdownNamespace } from '../namespace/const.ts'

import { pluginMarkdownLayer } from './const.ts'

const layer = [
  coreLayer,
  pluginTypescriptEslintLayer,
  pluginUnicornLayer,
  pluginPrettierLayer,
  pluginMarkdownLayer,
]
const config = buildProjectConfig({ decision: [], layer })
const file = [...decisionCheckSample, 'a.md', 'README.md']
const languageMarkdown = new Set(['markdown/commonmark', 'markdown/gfm'])

const formattedSample: Readonly<Record<string, string>> = {
  'CLAUDE.md': '# Rules\n\nKeep it short.\n',
  'README.md':
    '# Demo\n\nRead the [guide](guide.md) or [the site](https://example.com).' +
    '\n\n| Name | Kind |\n| --- | --- |\n| a | b |\n\n' +
    '```ts\nconst x  =  1;\n```\n',
  'guide.md':
    '# Guide\n\nSome *emphasis* and __strength__, in a sentence that runs ' +
    'well past the eighty columns of a line.\n',
  'notes.md':
    '---\ntitle: Notes\nsource: https://example.com\n---\n\nA first note.\n',
}

const misplaced: Readonly<
  Record<string, Readonly<{ code: string; owner: readonly string[] }>>
> = {
  'bullets.md': {
    code: '# Bullets\n\n* item\n',
    owner: ['prettier/prettier'],
  },
  'headings.md': {
    code: '# Doc\n\n## First\n\n### Options\n\n## Second\n\n### Options\n',
    owner: ['markdown/no-duplicate-headings'],
  },
  'html.md': {
    code: '# Html\n\nA <br> break.\n',
    owner: ['markdown/no-html'],
  },
  'meta.md': {
    code: '# Meta\n\n```ts title="x"\nconst x = 1\n```\n',
    owner: ['markdown/fenced-code-meta'],
  },
  'my-notes.md': {
    code: '# Notes\n',
    owner: ['unicorn/filename-case'],
  },
  'noLanguage.md': {
    code: '# Code\n\n```\nx\n```\n',
    owner: ['markdown/fenced-code-language'],
  },
  'skip.md': {
    code: '# Top\n\n### Deep\n',
    owner: ['markdown/heading-increment'],
  },
}

async function lintMarkdown(
  files: Readonly<Record<string, string>>
): Promise<Readonly<Record<string, string[]>>> {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-markdown-'))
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

await test('the layer holds every Markdown rule of markdown and unicorn', () => {
  const unicornMarkdown = Object.entries(unicorn.rules ?? {})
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
            (typeof language === 'string' && languageMarkdown.has(language))
        )
      )
    })
    .map(([name]) => `${pluginUnicornNamespace}/${name}`)
  const expected = [
    ...Object.keys(markdown.rules).map(
      (name) => `${pluginMarkdownNamespace}/${name}`
    ),
    ...unicornMarkdown,
    'prettier/prettier',
  ].toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(listLayerRule(pluginMarkdownLayer), expected)
})

await test('the layers pass the check on Markdown files', async () => {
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

await test('Prettier’s Markdown passes every Markdown rule', async () => {
  const formatted = Object.fromEntries(
    await Promise.all(
      Object.entries(formattedSample).map(
        async ([name, code]): Promise<[string, string]> => [
          name,
          await format(code, {
            ...pluginPrettierOption,
            filepath: name,
            proseWrap: 'preserve',
          }),
        ]
      )
    )
  )
  assert.deepEqual(
    await lintMarkdown(formatted),
    Object.fromEntries(Object.keys(formattedSample).map((name) => [name, []]))
  )
})

await test('each misplacement is reported by its owner', async () => {
  const codeByName = Object.fromEntries(
    Object.entries(misplaced).map(([name, { code }]) => [name, code])
  )
  assert.deepEqual(
    await lintMarkdown(codeByName),
    Object.fromEntries(
      Object.entries(misplaced).map(([name, { owner }]) => [name, owner])
    )
  )
})
