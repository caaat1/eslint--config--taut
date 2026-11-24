import type { Linter } from 'eslint'

import packageJson from './package.json' with { type: 'json' }
import type { DecisionRelaxation } from './src/(decision)/relaxation/type.ts'
import { buildEnvironmentNodeLayer } from './src/(environment)/node/layer/build/function.ts'
import { fileCode } from './src/(file)/code/const.ts'
import { pluginDeMorganLayer } from './src/(plugin)/deMorgan/layer/const.ts'
import { pluginEslintCommentsLayer } from './src/(plugin)/eslintComments/layer/const.ts'
import { pluginImportXLayer } from './src/(plugin)/importX/layer/const.ts'
import { pluginJsdocLayer } from './src/(plugin)/jsdoc/layer/const.ts'
import { pluginJsonLayer } from './src/(plugin)/json/layer/const.ts'
import { pluginMarkdownLayer } from './src/(plugin)/markdown/layer/const.ts'
import { pluginNLayer } from './src/(plugin)/n/layer/const.ts'
import { pluginNNamespace } from './src/(plugin)/n/namespace/const.ts'
import { pluginPerfectionistLayer } from './src/(plugin)/perfectionist/layer/const.ts'
import { pluginPrettierLayer } from './src/(plugin)/prettier/layer/const.ts'
import { pluginPromiseLayer } from './src/(plugin)/promise/layer/const.ts'
import { pluginRegexpLayer } from './src/(plugin)/regexp/layer/const.ts'
import { pluginSecurityLayer } from './src/(plugin)/security/layer/const.ts'
import { pluginStylisticLayer } from './src/(plugin)/stylistic/layer/const.ts'
import { pluginTypescriptEslintFile } from './src/(plugin)/typescriptEslint/file/const.ts'
import { pluginTypescriptEslintLayer } from './src/(plugin)/typescriptEslint/layer/const.ts'
import { pluginUnicornBaseline } from './src/(plugin)/unicorn/baseline/const.ts'
import { pluginUnicornLayer } from './src/(plugin)/unicorn/layer/const.ts'
import { roleTestLayer } from './src/(role)/test/layer/const.ts'
import { coreLayer } from './src/core/layer/const.ts'
import { buildProject } from './src/project/build/function.ts'
import type { Project } from './src/project/type.ts'
import { extendRuleEntry } from './src/rule/entry/extend/function.ts'

const ruleSideEffect = 'unicorn/no-top-level-side-effects'
const sideEffectEntry = pluginUnicornBaseline.rules?.[ruleSideEffect]
if (sideEffectEntry === undefined) {
  throw new Error(`${ruleSideEffect}: not in the unicorn baseline`)
}
const ruleReadonly = '@typescript-eslint/prefer-readonly-parameter-types'
const readonlyRecord = pluginTypescriptEslintLayer.decision.find(
  (decision) => decision.rule === ruleReadonly
)
if (readonlyRecord?.kind !== 'relaxation') {
  throw new Error(`${ruleReadonly}: no relaxation in the TypeScript layer`)
}
const eslintTypeMutable = [
  'Config',
  'ESLint',
  'LintMessage',
  'LintResult',
  'Options',
  'Plugin',
  'RuleContext',
  'RuleEntry',
  'RuleModule',
  'RuleSeverity',
  'RulesRecord',
  'Severity',
  'SourceCode',
]

const commentAdded: Omit<DecisionRelaxation, 'rule'> = {
  decided: '2026-11-23',
  entry: 'off',
  files: [...fileCode],
  kind: 'relaxation',
  lesson:
    'a presence rule counts comments; the house counts what a comment adds',
  reason:
    'the house writes no comment unless a constraint is invisible in the ' +
    'code; a doc block on every declaration and an overview on every file ' +
    'would restate what the names and types say, and drift from them',
}

const taut: Project = buildProject({
  decision: [
    ...['jsdoc/require-file-overview', 'jsdoc/require-jsdoc'].map(
      (rule): DecisionRelaxation => ({ ...commentAdded, rule })
    ),
    {
      decided: '2026-11-23',
      entry: extendRuleEntry(sideEffectEntry, { checkUnknownCalls: false }),
      files: ['eslint.config.ts'],
      kind: 'relaxation',
      lesson:
        'a file a tool loads for its value is a const module under a fixed ' +
        'name',
      reason:
        'ESLint loads this file for the value it builds at load, the ' +
        'project’s config from the suite’s layers; the name is ESLint’s, ' +
        'not a const.ts',
      rule: ruleSideEffect,
    },
    {
      decided: '2026-11-23',
      entry: extendRuleEntry(readonlyRecord.entry, {
        allow: [
          { from: 'package', name: eslintTypeMutable, package: 'eslint' },
        ],
      }),
      files: [...pluginTypescriptEslintFile],
      kind: 'relaxation',
      lesson: 'readonly can reach only as deep as the types the code owns',
      reason:
        'ESLint’s own types are mutable, and taut passes them where ESLint ' +
        'expects them mutable, so they cannot be wrapped',
      rule: ruleReadonly,
    },
    {
      decided: '2026-11-23',
      entry: 'off',
      files: [...fileCode],
      kind: 'relaxation',
      lesson:
        'a guard against untrusted keys has nothing to guard where every key ' +
        'is the code’s own',
      reason:
        'taut reads ESLint configs and its own constants, keyed by rule ' +
        'names and indexes, and takes no outside input',
      rule: 'security/detect-object-injection',
    },
    {
      decided: '2026-11-24',
      entry: 'off',
      files: ['src/**/baseline/const.ts'],
      kind: 'relaxation',
      lesson:
        'a length limit measures code; a table has the length of its data',
      reason:
        'a baseline is a rule table as long as its plugin’s rule list, and ' +
        'a split by row kind outgrows the limit again',
      rule: 'max-lines',
    },
    {
      decided: '2026-11-24',
      kind: 'policy',
      options: [
        {
          allowList: {
            pluginStylisticMaxLenIgnorePattern: true,
            ruleMaxLen: true,
          },
        },
      ],
      reason: 'Len is ESLint’s, from the max-len rule these names point at',
      rule: 'unicorn/name-replacements',
    },
    {
      decided: '2026-11-24',
      entry: 'off',
      files: ['src/project/read/function.ts'],
      kind: 'relaxation',
      lesson: 'a module whose job is to load by path cannot name it ahead',
      reason: 'taut-check loads the project’s config from the path it is given',
      rule: 'import-x/no-dynamic-require',
    },
    {
      decided: '2026-11-24',
      entry: 'off',
      files: ['src/project/file/list/function.ts'],
      kind: 'relaxation',
      lesson:
        'a path from outside is a risk only where outside input reaches it',
      reason:
        'the file lister walks the project taut-check was started in, by the ' +
        'paths that project’s own tree gives',
      rule: 'security/detect-non-literal-fs-filename',
    },
  ],
  layer: [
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
    pluginEslintCommentsLayer,
    buildEnvironmentNodeLayer({ engines: packageJson.engines.node }),
    pluginNLayer,
    pluginPrettierLayer,
    pluginStylisticLayer,
    pluginJsonLayer,
    pluginMarkdownLayer,
    roleTestLayer,
  ],
})

const config: Linter.Config[] = [
  { ignores: ['dist/'] },
  ...taut.config,
  {
    name: 'taut/project/bin',
    settings: {
      [pluginNNamespace]: {
        convertPath: [
          {
            exclude: ['src/**/*.test.ts'],
            include: ['src/**/*.ts'],
            replace: [String.raw`^src/(.+)\.ts$`, 'dist/$1.js'],
          },
        ],
      },
    },
  },
]

export { taut }
export default config
