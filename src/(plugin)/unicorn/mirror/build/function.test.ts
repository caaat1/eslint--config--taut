import assert from 'node:assert/strict'
import { test } from 'node:test'

import json from '@eslint/json'
import markdown from '@eslint/markdown'
import { ESLint, type Linter } from 'eslint'
import unicorn from 'eslint-plugin-unicorn'

import { ensureEslintPlugin } from '../../../../eslint/plugin/ensure/function.ts'
import { buildProjectConfig } from '../../../../project/config/build/function.ts'
import { compareRules } from '../../../../rules/compare/function.ts'
import { readRules } from '../../../../rules/read/function.ts'
import { pluginJsonNamespace } from '../../../json/namespace/const.ts'
import { pluginMarkdownNamespace } from '../../../markdown/namespace/const.ts'
import { pluginUnicornLayer } from '../../layer/const.ts'
import { pluginUnicornNamespace } from '../../namespace/const.ts'

import { buildPluginUnicornMirror } from './function.ts'

const fileByLanguage: Readonly<Record<string, string>> = {
  'json/json': 'a.json',
  'json/json5': 'a.json5',
  'json/jsonc': 'a.jsonc',
  'markdown/gfm': 'a.md',
}
const plugins = {
  [pluginJsonNamespace]: ensureEslintPlugin(json),
  [pluginMarkdownNamespace]: ensureEslintPlugin(markdown),
  [pluginUnicornNamespace]: ensureEslintPlugin(unicorn),
}

async function readLanguageRules(
  language: string,
  file: string
): Promise<Linter.RulesRecord> {
  const rules = buildPluginUnicornMirror({ language })
  const eslint = new ESLint({
    overrideConfig: [{ files: [`**/${file}`], language, plugins, rules }],
    overrideConfigFile: true,
  })
  return await readRules(eslint, file)
}

await test('each mirrored rule has the entry unicorn gives it in code', async () => {
  const eslint = new ESLint({
    overrideConfig: buildProjectConfig({
      decision: [],
      layer: [pluginUnicornLayer],
    }),
    overrideConfigFile: true,
  })
  const code = await readRules(eslint, 'a.js')
  for (const [language, file] of Object.entries(fileByLanguage)) {
    const mirror = buildPluginUnicornMirror({ language })
    assert.ok(Object.keys(mirror).length > 0, `${language}: nothing mirrored`)
    const mirrored = await readLanguageRules(language, file)
    const codePicked: Linter.RulesRecord = {}
    for (const rule of Object.keys(mirror)) {
      const entry = code[rule]
      if (entry !== undefined) {
        codePicked[rule] = entry
      }
    }
    assert.deepEqual(compareRules(codePicked, mirrored), [], language)
  }
})

await test('a rule only for code is not mirrored', () => {
  const mirror = buildPluginUnicornMirror({ language: 'json/json' })
  assert.ok(!Object.hasOwn(mirror, 'unicorn/prefer-ternary'))
  assert.ok(Object.hasOwn(mirror, 'unicorn/escape-case'))
  assert.ok(!Object.hasOwn(mirror, 'unicorn/indent'))
})
