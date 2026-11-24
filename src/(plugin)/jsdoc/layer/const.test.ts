import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint, type Linter } from 'eslint'
import plugin from 'eslint-plugin-jsdoc'

import { coreLayer } from '../../../core/layer/const.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { isObject } from '../../../object/is/function.ts'
import { splitRuleEntry } from '../../../rule/entry/split/function.ts'
import type { RuleEntry } from '../../../rule/entry/type.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { readRules } from '../../../rules/read/function.ts'
import { pluginDeMorganLayer } from '../../deMorgan/layer/const.ts'
import { pluginImportXLayer } from '../../importX/layer/const.ts'
import { pluginPromiseLayer } from '../../promise/layer/const.ts'
import { pluginRegexpLayer } from '../../regexp/layer/const.ts'
import { pluginSecurityLayer } from '../../security/layer/const.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../unicorn/layer/const.ts'
import { pluginJsdocNamespace } from '../namespace/const.ts'

import { pluginJsdocLayer } from './const.ts'

const prefix = `${pluginJsdocNamespace}/`
const layer = [
  coreLayer,
  pluginTypescriptEslintLayer,
  pluginUnicornLayer,
  pluginImportXLayer,
  pluginPromiseLayer,
  pluginSecurityLayer,
  pluginRegexpLayer,
  pluginDeMorganLayer,
  pluginJsdocLayer,
]
const config = buildProjectConfig({ decision: [], layer })

const sourceTs = [
  '/**',
  ' * Holds labels for the demo.',
  ' *',
  ' * @file Holds labels, one at a time.',
  ' * @example',
  " * new Holder('a').label",
  ' */',
  '',
  '/**',
  ' * Keeps one label as given.',
  ' *',
  ' * @example',
  " * new Holder('a').label",
  ' */',
  'export class Holder {',
  '  /**',
  '   * The text kept since construction.',
  '   *',
  '   * @example',
  "   * new Holder('a').label",
  '   */',
  '  public readonly label: string',
  '',
  '  /**',
  '   * Stores the text to keep.',
  '   *',
  '   * @param label - The text to keep.',
  '   * @example',
  "   * new Holder('b')",
  '   */',
  '  public constructor(label: string) {',
  '    this.label = label',
  '  }',
  '',
  '  /**',
  '   * Checks the kept text is not empty.',
  '   *',
  '   * @throws {TypeError} When the kept text is empty.',
  '   * @example',
  "   * new Holder('a').check()",
  '   */',
  '  public check(): void {',
  "    if (this.label === '') {",
  "      throw new TypeError('empty label')",
  '    }',
  '  }',
  '',
  '  /**',
  '   * Joins the kept text with another, in order.',
  '   *',
  '   * @param other - The text placed after it.',
  '   * @returns The two texts, joined.',
  '   * @example',
  "   * for (const item of ['b', 'c']) {",
  "   *   new Holder('a').join(item)",
  '   * }',
  '   */',
  '  public join(other: string): string {',

  // eslint-disable-next-line no-template-curly-in-string -- sample code text
  '    return `${this.label}${other}`',
  '  }',
  '}',
  '',
].join('\n')

const sourceJs = [
  '/**',
  ' * Renames shapes for the demo.',
  ' *',
  ' * @file Renames shapes, one at a time.',
  ' * @example',
  " * rename(plain, 'b')",
  ' */',
  '',
  '/**',
  ' * A named shape for the demo.',
  ' *',
  ' * @typedef {{ name: string }} Shape',
  ' * @example',
  " * rename({ name: 'a' }, 'b')",
  ' */',
  '',
  '/**',
  ' * The plainest shape for the demo.',
  ' *',
  ' * @type {Shape}',
  ' * @example',
  " * rename(plain, 'b')",
  ' */',
  "const plain = { name: 'plain' }",
  '',
  '/**',
  ' * Gives a shape a new name, keeping the rest.',
  ' *',
  ' * @param {Shape} shape - The shape to rename.',
  ' * @param {string} name - The name it takes.',
  ' * @returns {Shape} The renamed shape.',
  ' * @example',
  " * rename({ name: 'a' }, 'b')",
  ' */',
  'function rename(shape, name) {',
  '  return { ...shape, name }',
  '}',
  '',
  'export { plain, rename }',
  '',
].join('\n')

async function lintProject(
  files: Readonly<Record<string, string>>
): Promise<string[]> {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-jsdoc-'))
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
  const results = await eslint.lintFiles(Object.keys(files))
  return results.flatMap(({ filePath, messages }) =>
    messages.map(
      ({ line, message, ruleId }) =>
        `${path.basename(filePath)}:${String(line)} ${ruleId ?? message}`
    )
  )
}

function readSeverity(
  entry: RuleEntry | undefined
): Linter.RuleSeverity | undefined {
  if (entry === undefined) {
    return undefined
  }
  const [level] = splitRuleEntry(entry)
  return level
}

function readParserName(entry: unknown): string | undefined {
  let found = entry
  for (const key of ['languageOptions', 'parser', 'meta', 'name']) {
    if (!isObject(found)) {
      return undefined
    }
    found = Reflect.get(found, key)
  }
  if (typeof found === 'string') {
    return found
  }
  return undefined
}

await test('the layer holds every live jsdoc rule, and no other', () => {
  const live = Object.entries(plugin.rules ?? {})
    .filter(
      ([, rule]) =>
        rule.meta?.deprecated === undefined || rule.meta.deprecated === false
    )
    .map(([name]) => `${prefix}${name}`)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(
    listLayerRule(pluginJsdocLayer).filter((rule) => rule.startsWith(prefix)),
    live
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

await test('fully documented TypeScript passes every layer, typed', async () => {
  assert.deepEqual(await lintProject({ 'holder.ts': sourceTs }), [])
})

await test('fully documented JavaScript passes every layer', async () => {
  assert.deepEqual(await lintProject({ 'shape.mjs': sourceJs }), [])
})

await test('a file and its exports need no comment', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(
    'export function twice(value) {\n  return value * 2\n}\n',
    { filePath: 'twice.js' }
  )
  const presence = new Set([
    `${prefix}require-file-overview`,
    `${prefix}require-jsdoc`,
  ])
  assert.deepEqual(
    (result?.messages ?? []).filter(
      ({ ruleId }) => typeof ruleId === 'string' && presence.has(ruleId)
    ),
    []
  )
})

await test('tripwire: JS files still lack the TypeScript parser', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const forJs: unknown = await eslint.calculateConfigForFile('a.js')
  const forTs: unknown = await eslint.calculateConfigForFile('a.ts')
  const [rulesJs, rulesTs] = await Promise.all([
    readRules(eslint, 'a.js'),
    readRules(eslint, 'a.ts'),
  ])
  const rule = `${prefix}no-unnecessary-type-assertion`
  assert.equal(readSeverity(rulesJs[rule]), 0)
  assert.equal(readSeverity(rulesTs[rule]), 2)
  assert.equal(readParserName(forTs), 'typescript-eslint/parser')
  assert.notEqual(
    readParserName(forJs),
    'typescript-eslint/parser',
    'JS files now get type information: drop the JS relaxation of ' +
      'no-unnecessary-type-assertion'
  )
})

await test('tripwire: checkUsedTypedefs still counts @param as a typedef', async () => {
  const eslint = new ESLint({
    overrideConfig: [
      {
        files: ['**/*.js'],
        plugins: { [pluginJsdocNamespace]: plugin },
        rules: {
          'jsdoc/no-undefined-types': ['error', { checkUsedTypedefs: true }],
        },
      },
    ],
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(
    '/**\n * Doubles.\n * @param value - The number.\n */\n' +
      'export function double(value) {\n  return value\n}\n',
    { filePath: 'a.js' }
  )
  assert.ok(
    (result?.messages ?? []).some(
      ({ message }) => message === 'This typedef was not used within the file'
    ),
    'the checkUsedTypedefs bug is fixed upstream: drop its relaxation'
  )
})
