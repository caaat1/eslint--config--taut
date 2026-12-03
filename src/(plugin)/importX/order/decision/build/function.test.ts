import assert from 'node:assert/strict'
import { test } from 'node:test'

import { meta, parseForESLint } from '@typescript-eslint/parser'
import { ESLint, type Linter } from 'eslint'
import importX from 'eslint-plugin-import-x'

import { fileCode } from '../../../../../(file)/code/const.ts'
import { coreLayer } from '../../../../../core/layer/const.ts'
import { checkDecision } from '../../../../../decision/check/function.ts'
import { decisionCheckSample } from '../../../../../decision/check/sample/const.ts'
import { ensureEslintPlugin } from '../../../../../eslint/plugin/ensure/function.ts'
import type { Layer } from '../../../../../layer/type.ts'
import { buildProjectConfig } from '../../../../../project/config/build/function.ts'
import { pluginImportXNamespace } from '../../../namespace/const.ts'
import type { PluginImportXOrderVariant } from '../../variant/type.ts'

import { buildPluginImportXOrderDecision } from './function.ts'

const registration: Linter.Config = {
  files: [...fileCode],
  languageOptions: { parser: { meta, parseForESLint } },
  plugins: { [pluginImportXNamespace]: ensureEslintPlugin(importX) },
}

function layersFor(variant: PluginImportXOrderVariant): Layer[] {
  return [
    coreLayer,
    {
      baseline: [registration],
      decision: buildPluginImportXOrderDecision(variant),
    },
  ]
}

const head =
  "import { isDeepStrictEqual } from 'node:util'\n\n" +
  "import { ESLint } from 'eslint'\n\n"

const samples: Readonly<
  Record<
    PluginImportXOrderVariant,
    { readonly bad: string; readonly good: string }
  >
> = {
  byName: {
    bad:
      `${head}import { readRules } from '../rules.js'\n` +
      "import { buildConfig } from '../config.js'\n",
    good:
      `${head}import { buildConfig } from '../config.js'\n` +
      "import { readRules } from '../rules.js'\n",
  },
  groups: {
    bad:
      "import { readRules } from '../rules.js'\n" +
      `${head}import { local } from './local.js'\n`,
    good:
      `${head}import { readRules } from '../rules.js'\n` +
      "import { buildConfig } from '../config.js'\n\n" +
      "import { local } from './local.js'\n",
  },
  none: {
    bad: '',
    good:
      "import { local } from './local.js'\n" +
      "import { ESLint } from 'eslint'\n" +
      "import { isDeepStrictEqual } from 'node:util'\n",
  },
  typesApart: {
    bad:
      `${head}import type { Decision } from '../type.js'\n` +
      "import { buildConfig } from '../config.js'\n",
    good:
      `${head}import { buildConfig } from '../config.js'\n\n` +
      "import type { Decision } from '../type.js'\n" +
      "import type { Local } from './local.js'\n",
  },
}

const sorting = new Set(['import-x/order', 'sort-imports'])

async function lintOrder(
  variant: PluginImportXOrderVariant,
  code: string
): Promise<string[]> {
  const eslint = new ESLint({
    overrideConfig: buildProjectConfig({
      decision: [],
      layer: layersFor(variant),
    }),
    overrideConfigFile: true,
  })
  const [result] = await eslint.lintText(`${code}export {}\n`, {
    filePath: 'probe.ts',
  })
  return (result?.messages ?? [])
    .map(({ message, ruleId }) => ruleId ?? message)
    .filter((rule) => sorting.has(rule) || rule.startsWith('Parsing'))
}

const variants: readonly PluginImportXOrderVariant[] = [
  'byName',
  'groups',
  'none',
  'typesApart',
]

await Promise.all(
  variants.map(async (variant) => {
    await test(`${variant}: its order passes, and the check is clean`, async () => {
      assert.deepEqual(await lintOrder(variant, samples[variant].good), [])
      const layer = layersFor(variant)
      const config = buildProjectConfig({ decision: [], layer })
      assert.deepEqual(
        await checkDecision({
          actual: {
            overrideConfig: config,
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

await Promise.all(
  (['byName', 'groups', 'typesApart'] as const).map(async (variant) => {
    await test(`${variant}: an import out of its order is reported`, async () => {
      assert.notDeepEqual(await lintOrder(variant, samples[variant].bad), [])
    })
  })
)

await test('byName counts letter case, capitals first', async () => {
  const capitalFirst =
    "import { Beta } from './b.js'\nimport { alpha } from './a.js'\n"
  const capitalLast =
    "import { alpha } from './a.js'\nimport { Beta } from './b.js'\n"
  assert.deepEqual(await lintOrder('byName', capitalFirst), [])
  assert.notDeepEqual(await lintOrder('byName', capitalLast), [])
})

await test('byName leaves the names inside braces to perfectionist', async () => {
  assert.deepEqual(
    await lintOrder('byName', "import { zeta, alpha } from './x.js'\n"),
    []
  )
})
