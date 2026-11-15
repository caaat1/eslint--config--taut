import plugin from '@typescript-eslint/eslint-plugin';
import * as parser from '@typescript-eslint/parser';
import { patternNever } from "../../../(pattern)/never/const.js";
import { coreLayer } from "../../../core/layer/const.js";
import { ensureEslintPlugin } from "../../../eslint/plugin/ensure/function.js";
import { pluginTypescriptEslintFile } from "../file/const.js";
import { pluginTypescriptEslintHandover } from "../handover/const.js";
import { buildPluginTypescriptEslintReplacement } from "../replacement/build/function.js";
const prefix = '@typescript-eslint/';
const withoutOption = [
    'adjacent-overload-signatures',
    'ban-tslint-comment',
    'no-array-delete',
    'no-confusing-non-null-assertion',
    'no-duplicate-enum-values',
    'no-dynamic-delete',
    'no-extra-non-null-assertion',
    'no-for-in-array',
    'no-generated-empty-object-type',
    'no-import-type-side-effects',
    'no-misused-new',
    'no-mixed-enums',
    'no-non-null-asserted-nullish-coalescing',
    'no-non-null-asserted-optional-chain',
    'no-non-null-assertion',
    'no-redundant-type-constituents',
    'no-unnecessary-parameter-property-assignment',
    'no-unnecessary-qualifier',
    'no-unnecessary-template-expression',
    'no-unnecessary-type-arguments',
    'no-unnecessary-type-constraint',
    'no-unnecessary-type-conversion',
    'no-unnecessary-type-parameters',
    'no-unsafe-argument',
    'no-unsafe-assignment',
    'no-unsafe-call',
    'no-unsafe-declaration-merging',
    'no-unsafe-enum-assignment',
    'no-unsafe-enum-comparison',
    'no-unsafe-function-type',
    'no-unsafe-return',
    'no-unsafe-type-assertion',
    'no-unsafe-unary-minus',
    'no-useless-empty-export',
    'no-wrapper-object-types',
    'non-nullable-type-assertion-style',
    'prefer-as-const',
    'prefer-enum-initializers',
    'prefer-find',
    'prefer-for-of',
    'prefer-function-type',
    'prefer-includes',
    'prefer-namespace-keyword',
    'prefer-reduce-type-parameter',
    'prefer-regexp-exec',
    'prefer-return-this-type',
    'related-getter-setter-pairs',
    'use-unknown-in-catch-callback-variable',
];
const atStrictest = {
    'await-thenable': ['error', { allowMixedPromiseArrays: false }],
    'ban-ts-comment': [
        'error',
        {
            'ts-check': true,
            'ts-expect-error': true,
            'ts-ignore': true,
            'ts-nocheck': true,
        },
    ],
    'consistent-type-assertions': ['error', { assertionStyle: 'never' }],
    'explicit-function-return-type': [
        'error',
        {
            allowConciseArrowFunctionExpressionsStartingWithVoid: false,
            allowDirectConstAssertionInArrowFunctions: false,
            allowedNames: [],
            allowExpressions: false,
            allowFunctionsWithoutTypeParameters: false,
            allowHigherOrderFunctions: false,
            allowIIFEs: false,
            allowTypedFunctionExpressions: false,
        },
    ],
    'explicit-member-accessibility': [
        'error',
        { accessibility: 'explicit', ignoredMethodNames: [] },
    ],
    'explicit-module-boundary-types': [
        'error',
        {
            allowArgumentsExplicitlyTypedAsAny: false,
            allowDirectConstAssertionInArrowFunctions: false,
            allowedNames: [],
            allowHigherOrderFunctions: false,
            allowOverloadFunctions: false,
            allowTypedFunctionExpressions: false,
        },
    ],
    'method-signature-style': ['error', 'property'],
    'no-base-to-string': ['error', { checkUnknown: true, ignoredTypeNames: [] }],
    'no-confusing-void-expression': [
        'error',
        {
            ignoreArrowShorthand: false,
            ignoreVoidOperator: false,
            ignoreVoidReturningFunctions: false,
        },
    ],
    'no-deprecated': ['error', { allow: [] }],
    'no-duplicate-type-constituents': [
        'error',
        { ignoreIntersections: false, ignoreUnions: false },
    ],
    'no-empty-object-type': [
        'error',
        { allowInterfaces: 'never', allowObjectTypes: 'never' },
    ],
    'no-explicit-any': ['error', { fixToUnknown: false, ignoreRestArgs: false }],
    'no-extraneous-class': [
        'error',
        {
            allowConstructorOnly: false,
            allowEmpty: false,
            allowStaticOnly: false,
            allowWithDecorator: false,
        },
    ],
    'no-floating-promises': [
        'error',
        {
            allowForKnownSafeCalls: [],
            allowForKnownSafePromises: [],
            checkThenables: true,
            ignoreIIFE: false,
            ignoreVoid: false,
        },
    ],
    'no-inferrable-types': [
        'error',
        { ignoreParameters: false, ignoreProperties: false },
    ],
    'no-invalid-void-type': [
        'error',
        { allowAsThisParameter: false, allowInGenericTypeArguments: false },
    ],
    'no-meaningless-void-operator': ['error', { checkNever: true }],
    'no-misused-promises': [
        'error',
        { checksConditionals: true, checksSpreads: true, checksVoidReturn: true },
    ],
    'no-misused-spread': ['error', { allow: [] }],
    'no-namespace': [
        'error',
        { allowDeclarations: false, allowDefinitionFiles: false },
    ],
    'no-require-imports': ['error', { allow: [], allowAsImport: false }],
    'no-this-alias': ['error', { allowDestructuring: false, allowedNames: [] }],
    'no-unnecessary-boolean-literal-compare': [
        'error',
        {
            allowComparingNullableBooleansToFalse: false,
            allowComparingNullableBooleansToTrue: false,
        },
    ],
    'no-unnecessary-condition': [
        'error',
        { allowConstantLoopConditions: 'never', checkTypePredicates: true },
    ],
    'no-unnecessary-type-assertion': [
        'error',
        { checkLiteralConstAssertions: true, typesToIgnore: [] },
    ],
    'no-unsafe-member-access': ['error', { allowOptionalChaining: false }],
    'no-useless-default-assignment': ['error', {}],
    'prefer-literal-enum-member': ['error', { allowBitwiseExpressions: false }],
    'prefer-nullish-coalescing': [
        'error',
        {
            ignoreBooleanCoercion: false,
            ignoreConditionalTests: false,
            ignoreIfStatements: false,
            ignoreMixedLogicalExpressions: false,
            ignorePrimitives: {
                bigint: false,
                boolean: false,
                number: false,
                string: false,
            },
            ignoreTernaryTests: false,
        },
    ],
    'prefer-optional-chain': [
        'error',
        {
            checkAny: true,
            checkBigInt: true,
            checkBoolean: true,
            checkNumber: true,
            checkString: true,
            checkUnknown: true,
            requireNullish: false,
        },
    ],
    'prefer-readonly': ['error', { onlyInlineLambdas: false }],
    'prefer-readonly-parameter-types': [
        'error',
        {
            allow: [],
            checkParameterProperties: true,
            ignoreInferredTypes: false,
            treatMethodsAsReadonly: false,
        },
    ],
    'prefer-string-starts-ends-with': [
        'error',
        { allowSingleElementEquality: 'never' },
    ],
    'promise-function-async': [
        'error',
        {
            allowAny: false,
            allowedPromiseNames: [],
            checkArrowFunctions: true,
            checkFunctionDeclarations: true,
            checkFunctionExpressions: true,
            checkMethodDeclarations: true,
        },
    ],
    'require-array-sort-compare': ['error', { ignoreStringArrays: false }],
    'restrict-plus-operands': [
        'error',
        {
            allowAny: false,
            allowBoolean: false,
            allowNullish: false,
            allowNumberAndString: false,
            allowRegExp: false,
            skipCompoundAssignments: false,
        },
    ],
    'restrict-template-expressions': [
        'error',
        {
            allow: [],
            allowAny: false,
            allowArray: false,
            allowBoolean: false,
            allowNever: false,
            allowNullish: false,
            allowNumber: false,
            allowRegExp: false,
        },
    ],
    'strict-boolean-expressions': [
        'error',
        {
            allowAny: false,
            allowNullableBoolean: false,
            allowNullableEnum: false,
            allowNullableNumber: false,
            allowNullableObject: false,
            allowNullableString: false,
            allowNumber: false,
            allowString: false,
        },
    ],
    'strict-void-return': ['error', { allowReturnAny: false }],
    'switch-exhaustiveness-check': [
        'error',
        {
            allowDefaultCaseForExhaustiveSwitch: false,
            considerDefaultExhaustiveForUnions: false,
            defaultCaseCommentPattern: patternNever,
            requireDefaultForNonUnion: true,
        },
    ],
    'triple-slash-reference': [
        'error',
        { lib: 'never', path: 'never', types: 'never' },
    ],
    'unbound-method': ['error', { ignoreStatic: false }],
    'unified-signatures': [
        'error',
        {
            ignoreDifferentlyNamedParameters: false,
            ignoreOverloadsWithDifferentJSDoc: false,
        },
    ],
};
export const pluginTypescriptEslintBaseline = {
    files: [...pluginTypescriptEslintFile],
    languageOptions: { parser, parserOptions: { projectService: true } },
    name: 'taut/baseline/typescript-eslint',
    plugins: { '@typescript-eslint': ensureEslintPlugin(plugin) },
    rules: {
        ...Object.fromEntries(withoutOption.map((rule) => [`${prefix}${rule}`, 'error'])),
        ...Object.fromEntries(Object.entries(atStrictest).map(([rule, entry]) => [
            `${prefix}${rule}`,
            entry,
        ])),
        ...buildPluginTypescriptEslintReplacement(coreLayer),
        ...Object.fromEntries(Object.keys(pluginTypescriptEslintHandover).map((rule) => [rule, 'off'])),
    },
};
