import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import plugin from '@stylistic/eslint-plugin'
import { ESLint } from 'eslint'
import prettierConfig from 'eslint-config-prettier'
import { format } from 'prettier'

import { coreLayer } from '../../../core/layer/const.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { pluginDeMorganLayer } from '../../deMorgan/layer/const.ts'
import { pluginImportXLayer } from '../../importX/layer/const.ts'
import { pluginJsdocLayer } from '../../jsdoc/layer/const.ts'
import { pluginPerfectionistLayer } from '../../perfectionist/layer/const.ts'
import { pluginPrettierLayer } from '../../prettier/layer/const.ts'
import { pluginPrettierOption } from '../../prettier/option/const.ts'
import { pluginPromiseLayer } from '../../promise/layer/const.ts'
import { pluginRegexpLayer } from '../../regexp/layer/const.ts'
import { pluginSecurityLayer } from '../../security/layer/const.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../unicorn/layer/const.ts'
import { pluginStylisticNamespace } from '../namespace/const.ts'
import { pluginStylisticPrettierRule } from '../prettier/rule/const.ts'

import { pluginStylisticLayer } from './const.ts'

const prefix = `${pluginStylisticNamespace}/`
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
  pluginPerfectionistLayer,
  pluginPrettierLayer,
  pluginStylisticLayer,
]
const config = buildProjectConfig({ decision: [], layer })
const watched = new Set(['prettier/prettier', 'unicorn/number-literal-case'])
const far =
  '../../../../some/very/long/folder/path/to/a/module/deep/below/even/deeper'
const url =
  'https://example.com/a/very/long/path/to/some/documentation/page#with-anchor'
const nameLong = 'pathDerivedNameOfTheKindTheFolderGrammarSpellsOutInFull'
const widthHalf = pluginPrettierOption.printWidth / 2
const nameAtHalf = 'n'.repeat(widthHalf)
const nameBelowHalf = 'n'.repeat(widthHalf - 1)
const mapTyped = ': ReadonlyMap<string, number> = new Map<string, number>()\n'

const formattedSample: Readonly<Record<string, string>> = {
  'classHead.ts':
    'class CharacterDataBlueprintBase<T> {\n  public readonly kind?: T\n}\n\n' +
    'export class CharacterDataCommentBlueprint extends ' +
    'CharacterDataBlueprintBase<Comment> {}\n',
  'classHeadAfterParameters.ts':
    'class CharacterDataBlueprintBaseClassLonger<T> {\n  public readonly kind?: T\n}\n\n' +
    'export class CharacterDataSomeBlueprint<\n' +
    '  T_CharacterDataNodeOfSomeKindThere extends CharacterData,\n' +
    '> extends CharacterDataBlueprintBaseClassLonger<T_CharacterDataNodeOfSomeKindThere> {}\n',
  'commentAtStart.ts':
    'export function run(value: number): number {\n' +
    '  // the first step comes first\n' +
    '  const doubled = value + value\n\n' +
    '  // the caller expects a negative\n' +
    '  // and this note runs to a second line\n' +
    '  return -doubled\n}\n',
  'directive.ts':
    '/* eslint-disable-next-line no-console -- a reason that\n' +
    '   carries on to a second line */\nconsole.log(1)\n',
  'hex.ts': 'export const mask = 0XABCDEF\n',
  'jsdocAdjacent.ts':
    '/**\n * Shouts a label.\n */\n' +
    'export function shout(label: string): string {\n' +
    '  return label.toUpperCase()\n}\n',
  'longImport.ts': `import { someName } from '${far}/const.ts'\n\nexport { someName }\n`,
  'longName.ts': `export const ${nameLong}: ReadonlyMap<string, number> = new Map()\n`,
  'members.ts':
    'export class Holder {\n  public size = 1\n\n  public count = 2\n\n' +
    '  public read(): number {\n    return this.size + this.count\n  }\n}\n',
  'quote.ts': "export const said = 'it\\'s'\n",
  'urlComment.ts': `// See ${url} for why\nexport const value = 1\n`,
}

const misplaced: Readonly<
  Record<string, Readonly<{ code: string; owner: readonly string[] }>>
> = {
  'blockNote.ts': {
    code: '/* a note\n   on two lines */\nexport const value = 1\n',
    owner: [`${prefix}multiline-comment-style`],
  },
  'commentAfterCode.ts': {
    code:
      'export function run(value: number): number {\n' +
      '  const doubled = value + value\n' +
      '  // the caller expects a negative\n  return -doubled\n}\n',
    owner: [`${prefix}lines-around-comment`],
  },
  'longString.ts': {
    code:
      'export const message =\n  ' +
      "'a very long ordinary string that is not a module path at all, " +
      "and it keeps on going'\n",
    owner: [`${prefix}max-len`],
  },
  'membersTogether.ts': {
    code: 'export class Holder {\n  public size = 1\n  public count = 2\n}\n',
    owner: [`${prefix}lines-between-class-members`],
  },
  'nameAtHalf.ts': {
    code: `export const ${nameAtHalf}${mapTyped}`,
    owner: ['prettier/prettier'],
  },
  'nameBelowHalf.ts': {
    code: `export const ${nameBelowHalf}${mapTyped}`,
    owner: [`${prefix}max-len`, 'prettier/prettier'],
  },
  'nameInComment.ts': {
    code: `// ${nameAtHalf} runs on past the eighty columns of a line\nexport const value = 1\n`,
    owner: [`${prefix}max-len`],
  },
  'nameInString.ts': {
    code: `export const message =\n  '${nameAtHalf} runs on past the eighty columns of a line'\n`,
    owner: [`${prefix}max-len`],
  },
  'plainTemplate.ts': {
    code: 'export const word = `plain`\n',
    owner: [`${prefix}quotes`],
  },
  'unformatted.ts': {
    code: 'export const value = {a:1}\n',
    owner: ['prettier/prettier'],
  },
  'upperHex.ts': {
    code: 'export const mask = 0xABCDEF\n',
    owner: ['prettier/prettier', 'unicorn/number-literal-case'],
  },
}

async function lintFormatting(
  files: Readonly<Record<string, string>>
): Promise<Readonly<Record<string, string[]>>> {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-stylistic-'))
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
  return Object.fromEntries(
    results.map(({ filePath, messages }) => [
      path.basename(filePath),
      [
        ...new Set(
          messages
            .map(({ message, ruleId }) => ruleId ?? message)
            .filter(
              (rule) =>
                rule.startsWith(prefix) ||
                watched.has(rule) ||
                rule.startsWith('Parsing')
            )
        ),
      ].toSorted((left, right) => left.localeCompare(right)),
    ])
  )
}

await test('the layer holds every live Stylistic rule, and no other', () => {
  const live = Object.entries(plugin.rules)
    .filter(
      ([, rule]) =>
        rule.meta?.deprecated === undefined || rule.meta.deprecated === false
    )
    .map(([name]) => `${prefix}${name}`)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(
    listLayerRule(pluginStylisticLayer).filter((rule) =>
      rule.startsWith(prefix)
    ),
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

await test('tripwire: the hand-overs still follow eslint-config-prettier', () => {
  const kept = new Set(['lines-around-comment', 'max-len', 'no-tabs', 'quotes'])
  const beyondList = new Set(['curly-newline', 'list-style'])
  const live = new Set(
    Object.entries(plugin.rules)
      .filter(
        ([, rule]) =>
          rule.meta?.deprecated === undefined || rule.meta.deprecated === false
      )
      .map(([name]) => name)
  )
  const listed = Object.keys(prettierConfig.rules)
    .filter((rule) => rule.startsWith(prefix))
    .map((rule) => rule.slice(prefix.length))
    .filter((rule) => live.has(rule))
  assert.deepEqual(
    listed.toSorted((left, right) => left.localeCompare(right)),
    [
      ...pluginStylisticPrettierRule.filter((rule) => !beyondList.has(rule)),
      ...kept,
    ].toSorted((left, right) => left.localeCompare(right))
  )
})

await test('Prettier’s output passes every formatting rule', async () => {
  const formatted = Object.fromEntries(
    await Promise.all(
      Object.entries(formattedSample).map(
        async ([name, code]): Promise<[string, string]> => [
          name,
          await format(code, { ...pluginPrettierOption, filepath: name }),
        ]
      )
    )
  )
  assert.deepEqual(
    await lintFormatting(formatted),
    Object.fromEntries(Object.keys(formattedSample).map((name) => [name, []]))
  )
})

await test('each misplacement is reported by its owner', async () => {
  const codeByName = Object.fromEntries(
    Object.entries(misplaced).map(([name, { code }]) => [name, code])
  )
  assert.deepEqual(
    await lintFormatting(codeByName),
    Object.fromEntries(
      Object.entries(misplaced).map(([name, { owner }]) => [name, owner])
    )
  )
})
