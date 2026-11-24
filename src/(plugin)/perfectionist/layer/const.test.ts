import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint } from 'eslint'
import plugin from 'eslint-plugin-perfectionist'

import { coreLayer } from '../../../core/layer/const.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { pluginDeMorganLayer } from '../../deMorgan/layer/const.ts'
import { pluginImportXLayer } from '../../importX/layer/const.ts'
import { pluginJsdocLayer } from '../../jsdoc/layer/const.ts'
import { pluginPromiseLayer } from '../../promise/layer/const.ts'
import { pluginRegexpLayer } from '../../regexp/layer/const.ts'
import { pluginSecurityLayer } from '../../security/layer/const.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../unicorn/layer/const.ts'
import { pluginPerfectionistNamespace } from '../namespace/const.ts'

import { pluginPerfectionistLayer } from './const.ts'

const prefix = `${pluginPerfectionistNamespace}/`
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
]
const config = buildProjectConfig({ decision: [], layer })

const sortingRule = new Set([
  '@typescript-eslint/member-ordering',
  '@typescript-eslint/no-use-before-define',
  'import-x/order',
  'no-use-before-define',
  'sort-keys',
  'sort-vars',
  'unicorn/consistent-class-member-order',
])

const sortedTs = [
  "import { basename, join } from 'node:path'",
  '',
  'interface Shape {',
  '  readonly zeta: number',
  '  readonly alpha: string',
  '}',
  '',
  'type Pair = { readonly zeta: number; readonly alpha: number }',
  '',
  'enum Level {',
  '  Low = 1,',
  '  High = 2,',
  '}',
  '',
  'class Holder {',
  '  public readonly zeta = 1',
  '  public readonly alpha = 2',
  '}',
  '',
  'function zeta(): number {',
  '  return Level.Low',
  '}',
  '',
  'function alpha(): number {',
  '  return zeta()',
  '}',
  '',
  'const value = { A10: 1, A9: 2, B: 3, _x: 4, a: 5 }',
  'const { A10, A9, B, _x, a } = value',
  'const optional: Holder | null | undefined = undefined',
  "const kinds = new Set(['a', 'b'])",
  'const table = new Map([',
  "  ['a', 1],",
  "  ['b', 2],",
  '])',
  'const shape: Pair | Shape | string = basename(join())',
  '',
  'export {',
  '  A10,',
  '  A9,',
  '  B,',
  '  _x,',
  '  a,',
  '  alpha,',
  '  kinds,',
  '  optional,',
  '  shape,',
  '  table,',
  '}',
  '',
].join('\n')

const sortedJs = [
  'class Holder {',
  '  zeta = 1',
  '  alpha = 2',
  '}',
  '',
  'const { alpha, zeta } = new Holder()',
  '',
  'export { alpha, zeta }',
  '',
].join('\n')

const misordered: Readonly<
  Record<string, { readonly code: string; readonly owner: readonly string[] }>
> = {
  'blankInDestructuring.ts': {
    code:
      'const { alpha,\n\n  zeta } = { alpha: 1, zeta: 2 }\n' +
      'export { alpha, zeta }\n',
    owner: [`${prefix}sort-objects`],
  },
  'blankInLiteral.ts': {
    code: 'export const value = {\n  alpha: 1,\n\n  zeta: 2,\n}\n',
    owner: [],
  },
  'callableIntersection.ts': {
    code:
      "export type Pick = ((value: string) => 'b') &\n" +
      "  ((value: string) => 'a')\n",
    owner: [],
  },
  'classKinds.mjs': {
    code:
      'export class Holder {\n  read() {\n    return this.size\n  }\n\n' +
      '  size = 1\n}\n',
    owner: ['unicorn/consistent-class-member-order'],
  },
  'classKinds.ts': {
    code:
      'export class Holder {\n  public read(): number {\n' +
      '    return this.size\n  }\n\n  public readonly size = 1\n}\n',
    owner: ['@typescript-eslint/member-ordering'],
  },
  'declarators.ts': {
    code: 'export const zeta = 1, alpha = 2\n',
    owner: ['sort-vars'],
  },
  'destructuring.ts': {
    code:
      'const { zeta, alpha } = { alpha: 1, zeta: 2 }\n' +
      'export { alpha, zeta }\n',
    owner: [`${prefix}sort-objects`],
  },
  'enumNames.ts': {
    code: "export enum Tone {\n  Warm = 'w',\n  Cool = 'c',\n}\n",
    owner: [`${prefix}sort-enums`],
  },
  'importsWithinGroup.ts': {
    code:
      "import { join } from 'node:path'\nimport { stat } from 'node:fs'\n\n" +
      'export const both = [join, stat]\n',
    owner: [],
  },
  'interfaceKinds.ts': {
    code:
      'export interface Holder {\n  read(): number\n' +
      '  readonly size: number\n}\n',
    owner: ['@typescript-eslint/member-ordering'],
  },
  'intersection.ts': {
    code:
      'type Zeta = { readonly zeta: number }\n' +
      'type Alpha = { readonly alpha: number }\n' +
      'export type Both = Zeta & Alpha\n',
    owner: [`${prefix}sort-intersection-types`],
  },
  'literal.ts': {
    code: 'export const value = { zeta: 1, alpha: 2 }\n',
    owner: ['sort-keys'],
  },
  'namedExports.ts': {
    code: 'const alpha = 1\nconst zeta = 2\nexport { zeta, alpha }\n',
    owner: [`${prefix}sort-named-exports`],
  },
  'namedImports.ts': {
    code:
      "import { join, basename } from 'node:path'\n\n" +
      'export const name = basename(join())\n',
    owner: [`${prefix}sort-named-imports`],
  },
  'set.ts': {
    code: "export const kinds = new Set(['b', 'a'])\n",
    owner: [`${prefix}sort-sets`],
  },
  'unionNullish.ts': {
    code: 'export type Maybe = null | string\n',
    owner: [`${prefix}sort-union-types`],
  },
  'useBeforeDefine.ts': {
    code:
      'function alpha(): number {\n  return zeta()\n}\n\n' +
      'function zeta(): number {\n  return 1\n}\n\nexport { alpha }\n',
    owner: ['@typescript-eslint/no-use-before-define'],
  },
}

async function lintSorting(
  files: Readonly<Record<string, string>>
): Promise<Map<string, string[]>> {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-perfectionist-'))
  await Promise.all([
    writeFile(
      path.join(cwd, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          lib: ['es2024'],
          module: 'nodenext',
          noEmit: true,
          strict: true,
          types: ['node'],
        },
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
  return new Map(
    results.map(({ filePath, messages }) => [
      path.basename(filePath),
      [
        ...new Set(
          messages
            .map(({ message, ruleId }) => ruleId ?? message)
            .filter(
              (rule) =>
                rule.startsWith(prefix) ||
                sortingRule.has(rule) ||
                rule.startsWith('Parsing')
            )
        ),
      ].toSorted((left, right) => left.localeCompare(right)),
    ])
  )
}

await test('the layer holds every live perfectionist rule, and no other', () => {
  const live = Object.entries(plugin.rules ?? {})
    .filter(
      ([, rule]) =>
        rule.meta?.deprecated === undefined || rule.meta.deprecated === false
    )
    .map(([name]) => `${prefix}${name}`)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(
    listLayerRule(pluginPerfectionistLayer).filter((rule) =>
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

await test('sorted code passes every sorting rule, in both languages', async () => {
  const found = await lintSorting({
    'sorted.mjs': sortedJs,
    'sorted.ts': sortedTs,
  })
  assert.deepEqual(Object.fromEntries(found), {
    'sorted.mjs': [],
    'sorted.ts': [],
  })
})

await test('each misordering is reported by its owner alone', async () => {
  const found = await lintSorting(
    Object.fromEntries(
      Object.entries(misordered).map(([name, { code }]) => [name, code])
    )
  )
  assert.deepEqual(
    Object.fromEntries(found),
    Object.fromEntries(
      Object.entries(misordered).map(([name, { owner }]) => [name, owner])
    )
  )
})
