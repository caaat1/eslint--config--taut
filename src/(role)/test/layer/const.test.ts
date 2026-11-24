import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint } from 'eslint'

import { pluginDeMorganLayer } from '../../../(plugin)/deMorgan/layer/const.ts'
import { pluginImportXLayer } from '../../../(plugin)/importX/layer/const.ts'
import { pluginJsdocLayer } from '../../../(plugin)/jsdoc/layer/const.ts'
import { pluginPerfectionistLayer } from '../../../(plugin)/perfectionist/layer/const.ts'
import { pluginPrettierLayer } from '../../../(plugin)/prettier/layer/const.ts'
import { pluginPrettierOption } from '../../../(plugin)/prettier/option/const.ts'
import { pluginPromiseLayer } from '../../../(plugin)/promise/layer/const.ts'
import { pluginRegexpLayer } from '../../../(plugin)/regexp/layer/const.ts'
import { pluginSecurityLayer } from '../../../(plugin)/security/layer/const.ts'
import { pluginStylisticLayer } from '../../../(plugin)/stylistic/layer/const.ts'
import { pluginTypescriptEslintLayer } from '../../../(plugin)/typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../../(plugin)/unicorn/layer/const.ts'
import { coreLayer } from '../../../core/layer/const.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'

import { roleTestLayer } from './const.ts'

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
  roleTestLayer,
]
const config = buildProjectConfig({ decision: [], layer })
const rule = '@stylistic/max-len'
const ruleCondition = '@typescript-eslint/no-unnecessary-condition'
const typeRoot = path.join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  '..',
  'node_modules',
  '@types'
)
const title =
  "test('a next-line disable with its reason is the one directive allowed', " +
  'async () => {})\n'
const far =
  '../../../../some/very/long/folder/path/to/a/module/deep/below/even/deeper' +
  '/and/further/below'

const sample: Readonly<
  Record<string, { readonly code: string; readonly isReported: boolean }>
> = {
  'comment.test.js': {
    code:
      "// a comment that quotes 'max-len' and runs well past the eighty " +
      'columns of a line\n',
    isReported: true,
  },
  'path.test.js': {
    code: `import { someName } from '${far}/const.js'\n`,
    isReported: false,
  },
  'title.js': { code: title, isReported: true },
  'title.test.js': { code: title, isReported: false },
  'wide.test.js': {
    code: `export const text = '${'x'.repeat(110)}'\n`,
    isReported: true,
  },
}

await test('each sample line runs past the print width', () => {
  const short = Object.entries(sample).filter(
    ([, { code }]) => code.trimEnd().length <= pluginPrettierOption.printWidth
  )
  assert.deepEqual(short, [])
})

await test('in test files a string line may run to the band, source keeps 80', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-role-test-'))
  await Promise.all(
    Object.entries(sample).map(async ([name, { code }]) => {
      await writeFile(path.join(cwd, name), code)
    })
  )
  const eslint = new ESLint({
    cwd,
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const results = await eslint.lintFiles(Object.keys(sample))
  const found = Object.fromEntries(
    results.map(({ filePath, messages }) => [
      path.basename(filePath),
      messages.some(({ ruleId }) => ruleId === rule),
    ])
  )
  assert.deepEqual(
    found,
    Object.fromEntries(
      Object.entries(sample).map(([name, { isReported }]) => [name, isReported])
    )
  )
})

await test('in TypeScript tests a value assertion is no needless condition', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-role-test-typed-'))
  const assertion =
    "import assert from 'node:assert/strict'\n\n" +
    'export function check(values: string[]): void {\n' +
    "  assert.deepEqual(values, ['a'])\n}\n"
  await Promise.all([
    writeFile(path.join(cwd, 'package.json'), '{"type":"module"}\n'),
    writeFile(
      path.join(cwd, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          module: 'nodenext',
          noEmit: true,
          strict: true,
          typeRoots: [typeRoot],
          types: ['node'],
        },
        include: ['*.ts'],
      })
    ),
    writeFile(path.join(cwd, 'check.ts'), assertion),
    writeFile(path.join(cwd, 'check.test.ts'), assertion),
  ])
  const eslint = new ESLint({
    cwd,
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const results = await eslint.lintFiles(['check.ts', 'check.test.ts'])
  const found = Object.fromEntries(
    results.map(({ filePath, messages }) => [
      path.basename(filePath),
      messages.some(({ ruleId }) => ruleId === ruleCondition),
    ])
  )
  assert.deepEqual(found, { 'check.test.ts': false, 'check.ts': true })
})

await test('a test may write to a path it built, source may not', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-role-test-fs-'))
  const write =
    "import { writeFile } from 'node:fs/promises'\n\n" +
    'export async function save(name) {\n' +
    "  await writeFile(name, '')\n}\n"
  await Promise.all(
    ['write.js', 'write.test.js'].map(async (name) => {
      await writeFile(path.join(cwd, name), write)
    })
  )
  const eslint = new ESLint({
    cwd,
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const results = await eslint.lintFiles(['write.js', 'write.test.js'])
  const found = Object.fromEntries(
    results.map(({ filePath, messages }) => [
      path.basename(filePath),
      messages.some(
        ({ ruleId }) => ruleId === 'security/detect-non-literal-fs-filename'
      ),
    ])
  )
  assert.deepEqual(found, { 'write.js': true, 'write.test.js': false })
})

await test('a test may index by its own keys, source may not', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const code = 'export function pick(table, key) {\n  return table[key]\n}\n'
  const found = Object.fromEntries(
    await Promise.all(
      ['pick.js', 'pick.test.js'].map(
        async (name): Promise<[string, boolean]> => {
          const [result] = await eslint.lintText(code, { filePath: name })
          return [
            name,
            (result?.messages ?? []).some(
              ({ ruleId }) => ruleId === 'security/detect-object-injection'
            ),
          ]
        }
      )
    )
  )
  assert.deepEqual(found, { 'pick.js': true, 'pick.test.js': false })
})

await test('a test may import a devDependency, source may not', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const code =
    "import config from 'eslint-config-prettier'\n\nexport { config }\n"
  const found = Object.fromEntries(
    await Promise.all(
      ['probe.js', 'probe.test.js'].map(
        async (name): Promise<[string, boolean]> => {
          const [result] = await eslint.lintText(code, {
            filePath: path.join(process.cwd(), 'src', name),
          })
          return [
            name,
            (result?.messages ?? []).some(
              ({ ruleId }) => ruleId === 'import-x/no-extraneous-dependencies'
            ),
          ]
        }
      )
    )
  )
  assert.deepEqual(found, { 'probe.js': true, 'probe.test.js': false })
})

await test('a test may import beyond the dependency measure', async () => {
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const builtin = [
    'assert',
    'buffer',
    'crypto',
    'events',
    'fs',
    'http',
    'https',
    'os',
    'path',
    'url',
    'util',
  ]
  const imports = builtin
    .map((name) => `import ${name} from 'node:${name}'\n`)
    .join('')
  const code = `${imports}\nexport const count = ${String(builtin.length)}\n`
  const found = Object.fromEntries(
    await Promise.all(
      ['deps.js', 'deps.test.js'].map(
        async (name): Promise<[string, boolean]> => {
          const [result] = await eslint.lintText(code, { filePath: name })
          return [
            name,
            (result?.messages ?? []).some(
              ({ ruleId }) => ruleId === 'import-x/max-dependencies'
            ),
          ]
        }
      )
    )
  )
  assert.deepEqual(found, { 'deps.js': true, 'deps.test.js': false })
})

await test('a test states its numbers literally, in both languages', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-role-test-number-'))
  const typed = 'export function twice(value: number): number {\n'
  const plain = 'export function twice(value) {\n'
  const body = '  return value * 2\n}\n'
  const files: Readonly<Record<string, string>> = {
    'twice.js': plain + body,
    'twice.test.js': plain + body,
    'twice.test.ts': typed + body,
    'twice.ts': typed + body,
  }
  await Promise.all([
    writeFile(path.join(cwd, 'package.json'), '{"type":"module"}\n'),
    writeFile(
      path.join(cwd, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: { module: 'nodenext', noEmit: true, strict: true },
        include: ['*.ts'],
      })
    ),
    ...Object.entries(files).map(async ([name, code]) => {
      await writeFile(path.join(cwd, name), code)
    }),
  ])
  const eslint = new ESLint({
    cwd,
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const results = await eslint.lintFiles(Object.keys(files))
  const found = Object.fromEntries(
    results.map(({ filePath, messages }) => [
      path.basename(filePath),
      messages.some(
        ({ ruleId }) =>
          typeof ruleId === 'string' && ruleId.endsWith('no-magic-numbers')
      ),
    ])
  )
  assert.deepEqual(found, {
    'twice.js': true,
    'twice.test.js': false,
    'twice.test.ts': false,
    'twice.ts': true,
  })
})

await test('the layers pass the check, no record stale or unowned', async () => {
  assert.deepEqual(
    await checkDecision({
      actual: { overrideConfig: config, overrideConfigFile: true },
      cwd: process.cwd(),
      decision: [],
      files: [
        'a.js',
        'a.test.js',
        'a.ts',
        'a.test.ts',
        'const.ts',
        'eslint.config.js',
      ],
      layer,
    }),
    { stale: [], undecided: [], unowned: [] }
  )
})
