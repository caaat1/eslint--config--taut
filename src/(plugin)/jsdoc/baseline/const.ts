import type { Linter } from 'eslint'
import plugin from 'eslint-plugin-jsdoc'

import { fileCode } from '../../../(file)/code/const.ts'
import { ensureEslintPlugin } from '../../../eslint/plugin/ensure/function.ts'
import { pluginJsdocNamespace } from '../namespace/const.ts'

const prefix = `${pluginJsdocNamespace}/`

const contextDeclaration = [
  'ExportNamedDeclaration[declaration.type="VariableDeclaration"]',
  'Program > VariableDeclaration',
  'PropertyDefinition',
  'TSDeclareFunction',
  'TSEnumDeclaration',
  'TSInterfaceDeclaration',
  'TSMethodSignature',
  'TSModuleDeclaration',
  'TSPropertySignature',
  'TSTypeAliasDeclaration',
]

const withoutOption = [
  'check-access',
  'check-template-names',
  'imports-as-dependencies',
  'no-blank-block-descriptions',
  'reject-any-type',
  'reject-function-type',
  'require-next-description',
  'require-next-type',
  'require-property',
  'require-property-description',
  'require-property-name',
  'require-property-type',
  'require-template-description',
  'require-throws-description',
  'require-throws-type',
  'require-yields-description',
  'require-yields-type',
  'ts-no-empty-object-type',
]

const atStrictest: Linter.RulesRecord = {
  'check-alignment': ['error', { ignoreEmptyLines: false, innerIndent: 1 }],
  'check-examples': [
    'error',
    {
      captionRequired: true,
      checkDefaults: true,
      checkParams: true,
      checkProperties: true,
    },
  ],
  'check-indentation': [
    'error',
    {
      allowIndentedSections: false,
      allowNoSpaceAfterAsterisk: false,
      excludeTags: [],
    },
  ],
  'check-param-names': [
    'error',
    {
      allowExtraTrailingParamDocs: false,
      badParamOrder: true,
      checkDestructured: true,
      checkRestProperty: true,
      disableExtraPropertyReporting: false,
      disableMissingParamChecks: false,
      duplicateParams: true,
      useDefaultObjectProperties: false,
    },
  ],
  'check-property-names': ['error', { enableFixer: false }],
  'check-syntax': ['error', { enableFixer: false }],
  'check-tag-names': [
    'error',
    { definedTags: [], jsxTags: false, typed: true },
  ],
  'check-types': ['error', { exemptTagContexts: [], noDefaults: false }],
  'check-values': ['error', { numericOnlyVariation: true }],
  'convert-to-jsdoc-comments': [
    'error',
    {
      contexts: [
        'ArrowFunctionExpression',
        'ClassDeclaration',
        'FunctionDeclaration',
        'FunctionExpression',
        'MethodDefinition',
        'TSDeclareFunction',
        'TSEnumDeclaration',
        'TSInterfaceDeclaration',
        'TSMethodSignature',
        'TSModuleDeclaration',
        'TSTypeAliasDeclaration',
      ],
      contextsAfter: [],
      contextsBeforeAndAfter: [
        'PropertyDefinition',
        'TSPropertySignature',
        'VariableDeclarator',
      ],
      enforceJsdocLineStyle: 'multi',
      lineOrBlockStyle: 'both',
    },
  ],
  'empty-tags': ['error', { tags: [] }],
  'implements-on-classes': ['error', { contexts: ['any'] }],
  'informative-docs': ['error', { excludedTags: [] }],
  'lines-before-block': [
    'error',
    {
      checkBlockStarts: true,
      excludedTags: [],
      ignoreSameLine: false,
      ignoreSingleLines: false,
      lines: 1,
    },
  ],
  'match-description': ['error', { contexts: ['any'], nonemptyTags: true }],
  'no-bad-blocks': ['error', { preventAllMultiAsteriskBlocks: true }],
  'no-blank-blocks': ['error', { enableFixer: false }],
  'no-defaults': ['error', { contexts: ['any'], noOptionalParamNames: true }],
  'no-multi-asterisks': [
    'error',
    { allowWhitespace: false, preventAtEnd: true, preventAtMiddleLines: true },
  ],
  'no-types': ['error', { contexts: ['any'] }],
  'no-undefined-types': [
    'error',
    {
      checkUsedTypedefs: true,
      definedTypes: [],
      disableReporting: false,
      markVariablesAsUsed: false,
    },
  ],
  'no-unnecessary-type-assertion': [
    'error',
    {
      checkLiteralConstAssertions: true,
      preferConstToLiteralTuples: true,
      treatAnyAsRedundant: true,
      typesToIgnore: [],
    },
  ],
  'require-description-complete-sentence': [
    'error',
    { abbreviations: [], newlineBeforeCapsAssumesBadSentenceEnd: true },
  ],
  'require-example': [
    'error',
    {
      checkConstructors: true,
      checkGetters: true,
      checkSetters: true,
      contexts: ['any'],
      exemptedBy: [],
      exemptNoArguments: false,
    },
  ],
  'require-file-overview': [
    'error',
    {
      tags: {
        file: {
          initialCommentsOnly: true,
          mustExist: true,
          preventDuplicates: true,
        },
      },
    },
  ],
  'require-hyphen-before-param-description': [
    'error',
    'always',
    { tags: { '*': 'always' } },
  ],
  'require-jsdoc': [
    'error',
    {
      checkAllFunctionExpressions: true,
      checkConstructors: true,
      checkGetters: true,
      checkSetters: true,
      contexts: contextDeclaration,
      exemptEmptyConstructors: false,
      exemptEmptyFunctions: false,
      exemptOverloadedImplementations: false,
      publicOnly: false,
      require: {
        ArrowFunctionExpression: true,
        ClassDeclaration: true,
        ClassExpression: true,
        FunctionDeclaration: true,
        FunctionExpression: true,
        MethodDefinition: true,
      },
      skipInterveningOverloadedDeclarations: false,
    },
  ],
  'require-param': [
    'error',
    {
      checkConstructors: true,
      checkDestructured: true,
      checkDestructuredRoots: true,
      checkGetters: true,
      checkRestProperty: true,
      checkSetters: true,
      contexts: ['any'],
      exemptedBy: [],
      ignoreWhenAllParamsMissing: false,
      interfaceExemptsParamsCheck: false,
      useDefaultObjectProperties: true,
    },
  ],
  'require-param-description': ['error', { contexts: ['any'] }],
  'require-param-name': ['error', { contexts: ['any'] }],
  'require-param-type': ['error', { contexts: ['any'] }],
  'require-rejects': ['error', { contexts: ['any'], exemptedBy: [] }],
  'require-returns': [
    'error',
    {
      checkConstructors: true,
      checkGetters: true,
      contexts: ['any'],
      exemptedBy: [],
      forceRequireReturn: true,
      forceReturnsWithAsync: true,
      publicOnly: false,
    },
  ],
  'require-returns-check': [
    'error',
    {
      exemptAsync: false,
      exemptGenerators: false,
      noNativeTypes: true,
      reportMissingReturnForUndefinedTypes: true,
    },
  ],
  'require-returns-description': ['error', { contexts: ['any'] }],
  'require-returns-type': ['error', { contexts: ['any'] }],
  'require-template': [
    'error',
    { exemptedBy: [], requireSeparateTemplates: true },
  ],
  'require-throws': ['error', { contexts: ['any'], exemptedBy: [] }],
  'require-yields': [
    'error',
    {
      contexts: ['any'],
      exemptedBy: [],
      forceRequireNext: true,
      forceRequireYields: true,
      next: true,
      nextWithGeneratorTag: true,
      withGeneratorTag: true,
    },
  ],
  'require-yields-check': [
    'error',
    { checkGeneratorsOnly: false, contexts: ['any'], next: true },
  ],
  'ts-ban-ts-comment': [
    'error',
    {
      'ts-check': true,
      'ts-expect-error': true,
      'ts-ignore': true,
      'ts-nocheck': true,
    },
  ],
  'ts-no-unnecessary-template-expression': ['error', { enableFixer: true }],
  'ts-prefer-function-type': ['error', { enableFixer: true }],
  'valid-types': ['error', { allowEmptyNamepaths: false }],
}

export const pluginJsdocBaseline: Linter.Config = {
  files: [...fileCode],
  name: 'taut/baseline/jsdoc',
  plugins: { [pluginJsdocNamespace]: ensureEslintPlugin(plugin) },
  rules: {
    ...Object.fromEntries(
      withoutOption.map((rule) => [`${prefix}${rule}`, 'error'])
    ),
    ...Object.fromEntries(
      Object.entries(atStrictest).map(([rule, entry]) => [
        `${prefix}${rule}`,
        entry,
      ])
    ),
  },
  settings: {
    jsdoc: {
      augmentsExtendsReplacesDocs: false,
      exemptDestructuredRootsFromChecks: false,
      ignoreInternal: false,
      ignorePrivate: false,
      ignoreReplacesDocs: false,
      implementsReplacesDocs: false,
      mode: 'typescript',
      overrideReplacesDocs: false,
    },
  },
}
