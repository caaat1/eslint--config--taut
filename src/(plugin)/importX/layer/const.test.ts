import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint, type Linter } from 'eslint'
import plugin from 'eslint-plugin-import-x'

import { coreLayer } from '../../../core/layer/const.ts'
import { decisionCheckSample } from '../../../decision/check/sample/const.ts'
import { splitRuleEntry } from '../../../rule/entry/split/function.ts'
import type { RuleEntry } from '../../../rule/entry/type.ts'
import { checkDecision } from '../../../decision/check/function.ts'
import { ensureEslintPlugin } from '../../../eslint/plugin/ensure/function.ts'
import type { Layer } from '../../../layer/type.ts'
import { listLayerRule } from '../../../layer/rule/list/function.ts'
import { buildProjectConfig } from '../../../project/config/build/function.ts'
import { readRules } from '../../../rules/read/function.ts'
import { pluginTypescriptEslintLayer } from '../../typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from '../../unicorn/layer/const.ts'
import { pluginImportXNamespace } from '../namespace/const.ts'

import { buildPluginImportXLayer } from './build/function.ts'
import { pluginImportXLayer } from './const.ts'

const prefix = `${pluginImportXNamespace}/`

function layersWith(importX: Layer): Layer[] {
  return [coreLayer, pluginTypescriptEslintLayer, pluginUnicornLayer, importX]
}

function severity(
  entry: RuleEntry | undefined
): Linter.RuleSeverity | undefined {
  if (entry === undefined) {
    return undefined
  }
  const [level] = splitRuleEntry(entry)
  return level
}

await test('the layer holds every live import-x rule, and no other', () => {
  const live = Object.entries(plugin.rules)
    .filter(
      ([, rule]) =>
        rule.meta?.deprecated === undefined || rule.meta.deprecated === false
    )
    .map(([name]) => `${prefix}${name}`)
    .toSorted((left, right) => left.localeCompare(right))
  assert.deepEqual(
    listLayerRule(pluginImportXLayer).filter((rule) => rule.startsWith(prefix)),
    live
  )
})

await Promise.all(
  (['groups', 'byName'] as const).map(async (importOrder) => {
    await test(`with import order ${importOrder}, the layers pass the check`, async () => {
      const layer = layersWith(buildPluginImportXLayer({ importOrder }))
      assert.deepEqual(
        await checkDecision({
          actual: {
            overrideConfig: buildProjectConfig({ decision: [], layer }),
            overrideConfigFile: true,
          },
          cwd: process.cwd(),
          decision: [],
          files: [...decisionCheckSample],
          layer,
        }),
        { stale: [], undecided: [], unowned: [] }
      )
    })
  })
)

await test('type-import style: import-x’s for JS, handed over in TypeScript', async () => {
  const config = buildProjectConfig({
    decision: [],
    layer: layersWith(pluginImportXLayer),
  })
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const [forJs, forTs] = await Promise.all([
    readRules(eslint, 'a.js'),
    readRules(eslint, 'a.ts'),
  ])
  const rule = `${prefix}consistent-type-specifier-style`
  assert.equal(severity(forJs[rule]), 2)
  assert.equal(severity(forTs[rule]), 0)
  assert.equal(severity(forJs[`${prefix}no-unused-modules`]), 0)
  assert.equal(severity(forTs['@typescript-eslint/consistent-type-imports']), 2)
})

await test('the four relaxations take effect in code', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-import-x-relax-'))
  await mkdir(path.join(cwd, 'src/decision/check'), { recursive: true })
  await mkdir(path.join(cwd, 'src/project'), { recursive: true })
  await Promise.all([
    writeFile(path.join(cwd, 'package.json'), '{"type":"module"}\n'),
    writeFile(
      path.join(cwd, 'src/decision/check/function.js'),
      'export function check() {\n  return 1\n}\n'
    ),
    writeFile(
      path.join(cwd, 'src/project/use.js'),
      "import { check } from '../decision/check/function.js'\n\n" +
        'export const used = check\n'
    ),
  ])
  const eslint = new ESLint({
    cwd,
    overrideConfig: buildProjectConfig({
      decision: [],
      layer: layersWith(pluginImportXLayer),
    }),
    overrideConfigFile: true,
  })
  const results = await eslint.lintFiles(['src/**/*.js'])
  const found = new Set(
    results.flatMap(({ messages }) => messages.map(({ ruleId }) => ruleId))
  )
  for (const rule of [
    'no-internal-modules',
    'no-named-export',
    'no-relative-parent-imports',
    'prefer-default-export',
  ]) {
    assert.ok(!found.has(`${prefix}${rule}`), `${rule} still on`)
  }
})

await test('source may import a peer, an ESLint config a devDependency', async () => {
  const eslint = new ESLint({
    overrideConfig: buildProjectConfig({
      decision: [],
      layer: layersWith(pluginImportXLayer),
    }),
    overrideConfigFile: true,
  })
  async function isReported(
    code: string,
    file = path.join('src', 'probe.js')
  ): Promise<boolean> {
    const [result] = await eslint.lintText(code, {
      filePath: path.join(process.cwd(), file),
    })
    return (result?.messages ?? []).some(
      ({ ruleId }) => ruleId === `${prefix}no-extraneous-dependencies`
    )
  }
  const developmentOnly =
    "import config from 'eslint-config-prettier'\n\nexport { config }\n"
  assert.deepEqual(
    {
      devInConfig: await isReported(developmentOnly, 'eslint.config.js'),
      devOnly: await isReported(developmentOnly),
      peer: await isReported(
        "import { ESLint } from 'eslint'\n\nexport const tool = ESLint\n"
      ),
    },
    { devInConfig: false, devOnly: true, peer: false }
  )
})

async function makeTypedProject(
  files: Readonly<Record<string, string>>
): Promise<string> {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-import-x-'))
  await Promise.all([
    writeFile(
      path.join(cwd, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: { module: 'nodenext', noEmit: true, strict: true },
        include: ['*.ts'],
      })
    ),
    writeFile(path.join(cwd, 'package.json'), '{"type":"module"}\n'),
    ...Object.entries(files).map(async ([name, code]) => {
      await writeFile(path.join(cwd, name), code)
    }),
  ])
  return cwd
}

await test('type imports count toward max-dependencies in no file', async () => {
  const names = Array.from({ length: 11 })
    .keys()
    .map((index) => `Type${String(index)}`)
    .toArray()
  const ending = '\nexport const one = 1\n'
  const files: Readonly<Record<string, string>> = {
    'typed.ts':
      names
        .map((name) => `import type { ${name} } from './${name}.ts'\n`)
        .join('') + ending,
    'valued.js':
      names.map((name) => `import { ${name} } from './${name}.js'\n`).join('') +
      ending,
    'valued.ts':
      names.map((name) => `import { ${name} } from './${name}.js'\n`).join('') +
      ending,
  }
  const cwd = await makeTypedProject(files)
  const eslint = new ESLint({
    cwd,
    overrideConfig: buildProjectConfig({
      decision: [],
      layer: layersWith(pluginImportXLayer),
    }),
    overrideConfigFile: true,
  })
  const results = await eslint.lintFiles(Object.keys(files))
  assert.deepEqual(
    results.flatMap(({ messages }) =>
      messages.filter(({ fatal }) => fatal ?? false)
    ),
    []
  )
  assert.deepEqual(
    Object.fromEntries(
      results.map(({ filePath, messages }) => [
        path.basename(filePath),
        messages.some(({ ruleId }) => ruleId === `${prefix}max-dependencies`),
      ])
    ),
    { 'typed.ts': false, 'valued.js': true, 'valued.ts': true }
  )
})

await test('tripwire: no-unused-modules is still inert, so its relaxation stands', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-unused-modules-'))
  await Promise.all([
    writeFile(path.join(cwd, 'package.json'), '{"type":"module"}\n'),
    writeFile(path.join(cwd, 'unused.js'), 'export const unused = 1\n'),
  ])
  const eslint = new ESLint({
    cwd,
    overrideConfig: [
      {
        plugins: { [pluginImportXNamespace]: ensureEslintPlugin(plugin) },
        rules: {
          [`${prefix}no-unused-modules`]: [
            'error',
            { missingExports: true, unusedExports: true },
          ],
        },
      },
    ],
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintFiles(['unused.js'])
  assert.deepEqual(
    result?.messages ?? [],
    [],
    'no-unused-modules reports again: remove its relaxation and let it check'
  )
})

await test('typed linting runs with every option valid', async () => {
  const cwd = await makeTypedProject({
    'clean.ts': "export const answer = 'yes'\n",
  })
  const eslint = new ESLint({
    cwd,
    overrideConfig: buildProjectConfig({
      decision: [],
      layer: layersWith(pluginImportXLayer),
    }),
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintFiles(['clean.ts'])
  assert.deepEqual(
    (result?.messages ?? []).map(({ message, ruleId }) => ruleId ?? message),
    []
  )
})

await test('a destructured call lints in ESM; the CommonJS crash still stands', async () => {
  const eslint = new ESLint({
    overrideConfig: buildProjectConfig({
      decision: [],
      layer: layersWith(pluginImportXLayer),
    }),
    overrideConfigFile: true,
  })
  const body =
    'function make(value) {\n  return { value }\n}\n\nconst input = 1\n'
  async function isCrashed(code: string, file: string): Promise<boolean> {
    const [result] = await eslint.lintText(code, {
      filePath: path.join(process.cwd(), 'src', file),
    })
    return (result?.messages ?? []).some(
      ({ message, ruleId }) =>
        ruleId === `${prefix}named` && message.startsWith('Resolve error')
    )
  }
  assert.deepEqual(
    {
      commonJs: await isCrashed(
        `${body}const { value } = make(input)\n\nmodule.exports = value\n`,
        'probe.cjs'
      ),
      esm: await isCrashed(
        `${body}export const { value } = make(input)\n`,
        'probe.js'
      ),
    },
    { commonJs: true, esm: false },
    'when commonJs no longer crashes, import-x fixed named: drop its relaxation'
  )
})
