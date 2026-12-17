import type { Linter } from 'eslint'

import packageJson from './package.json' with { type: 'json' }
import {
  type Project,
  buildLayerList,
  buildProject,
  extendRuleEntry,
  fileCode,
  pluginNNamespace,
  pluginTypescriptEslintFile,
  pluginTypescriptEslintLayer,
} from './src/index.ts'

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
const typescriptTypeMutable = [
  'BaseType',
  'IntersectionType',
  'Node',
  'ObjectType',
  'Type',
  'TypeChecker',
  'TypeVariable',
]
const typescriptEstreeTypeMutable = [
  'ClassDeclarationWithName',
  'ClassDeclarationWithOptionalName',
  'ClassElement',
  'ClassExpression',
  'MethodDefinitionComputedName',
  'MethodDefinitionNonComputedName',
  'PropertyDefinitionComputedName',
  'PropertyDefinitionNonComputedName',
  'TSAbstractMethodDefinitionComputedName',
  'TSAbstractMethodDefinitionNonComputedName',
  'TSAbstractPropertyDefinitionComputedName',
  'TSAbstractPropertyDefinitionNonComputedName',
  'TSCallSignatureDeclaration',
  'TSConstructSignatureDeclaration',
  'TSIndexSignature',
  'TSIntersectionType',
  'TSMappedType',
  'TSMethodSignatureComputedName',
  'TSMethodSignatureNonComputedName',
  'TSPropertySignatureComputedName',
  'TSPropertySignatureNonComputedName',
  'TSTypeLiteral',
  'TSTypeReference',
  'TSUnionType',
]

const taut: Project = buildProject({
  decision: [
    {
      decided: '2026-11-23',
      entry: extendRuleEntry(readonlyRecord.entry, {
        allow: [
          { from: 'package', name: eslintTypeMutable, package: 'eslint' },
          {
            from: 'package',
            name: typescriptTypeMutable,
            package: 'typescript',
          },
          {
            from: 'package',
            name: typescriptEstreeTypeMutable,
            package: '@typescript-eslint/types',
          },
        ],
      }),
      files: [...pluginTypescriptEslintFile],
      kind: 'relaxation',
      lesson: 'readonly can reach only as deep as the types the code owns',
      reason:
        'ESLint’s own types are mutable, and taut passes them where ESLint ' +
        'expects them mutable, so they cannot be wrapped; so are ' +
        'TypeScript’s compiler types and typescript-eslint’s syntax tree, ' +
        'which taut’s own rules read (added 2026-11-27)',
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
  layer: buildLayerList({ engines: packageJson.engines.node }),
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
