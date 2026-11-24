import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import plugin from 'eslint-plugin-import-x';
import { fileCode } from "../../../(file)/code/const.js";
import { ensureEslintPlugin } from "../../../eslint/plugin/ensure/function.js";
import { pluginImportXNamespace } from "../namespace/const.js";
const prefix = `${pluginImportXNamespace}/`;
const withoutOption = [
    'avoid-re-export-all',
    'default',
    'export',
    'exports-last',
    'group-exports',
    'no-amd',
    'no-default-export',
    'no-deprecated',
    'no-empty-named-blocks',
    'no-mutable-exports',
    'no-named-as-default',
    'no-named-as-default-member',
    'no-named-default',
    'no-named-export',
    'no-self-import',
    'no-webpack-loader-syntax',
    'unambiguous',
];
const everyModuleSystem = { amd: true, commonjs: true, esmodule: true };
const atStrictest = {
    'avoid-namespace-import': ['error', { allowList: [] }],
    'dynamic-import-chunkname': [
        'error',
        { allowEmpty: false, importFunctions: [] },
    ],
    named: ['error', { commonjs: true }],
    namespace: ['error', { allowComputed: false }],
    'no-absolute-path': ['error', everyModuleSystem],
    'no-anonymous-default-export': [
        'error',
        {
            allowAnonymousClass: false,
            allowAnonymousFunction: false,
            allowArray: false,
            allowArrowFunction: false,
            allowCallExpression: false,
            allowLiteral: false,
            allowNew: false,
            allowObject: false,
        },
    ],
    'no-commonjs': [
        'error',
        {
            allowConditionalRequire: false,
            allowPrimitiveModules: false,
            allowRequire: false,
        },
    ],
    'no-cycle': [
        'error',
        {
            ...everyModuleSystem,
            allowUnsafeDynamicCyclicDependency: false,
            ignoreExternal: false,
        },
    ],
    'no-dynamic-require': ['error', { esmodule: true }],
    'no-extraneous-dependencies': [
        'error',
        {
            bundledDependencies: false,
            devDependencies: false,
            includeInternal: true,
            includeTypes: true,
            optionalDependencies: false,
            peerDependencies: false,
        },
    ],
    'no-import-module-exports': ['error', { exceptions: [] }],
    'no-internal-modules': 'error',
    'no-namespace': ['error', { ignore: [] }],
    'no-nodejs-modules': ['error', { allow: [] }],
    'no-relative-packages': ['error', everyModuleSystem],
    'no-relative-parent-imports': ['error', everyModuleSystem],
    'no-rename-default': [
        'error',
        { commonjs: true, preventRenamingBindings: true },
    ],
    'no-unassigned-import': ['error', { allow: [] }],
    'no-unresolved': [
        'error',
        {
            ...everyModuleSystem,
            caseSensitive: true,
            caseSensitiveStrict: true,
        },
    ],
    'no-unused-modules': ['error', { missingExports: true, unusedExports: true }],
    'no-useless-path-segments': [
        'error',
        { commonjs: true, noUselessIndex: true },
    ],
    'prefer-default-export': ['error', { target: 'any' }],
};
export const pluginImportXBaseline = {
    files: [...fileCode],
    name: 'taut/baseline/import-x',
    plugins: { [pluginImportXNamespace]: ensureEslintPlugin(plugin) },
    rules: {
        ...Object.fromEntries(withoutOption.map((rule) => [`${prefix}${rule}`, 'error'])),
        ...Object.fromEntries(Object.entries(atStrictest).map(([rule, entry]) => [
            `${prefix}${rule}`,
            entry,
        ])),
    },
    settings: {
        'import-x/resolver-next': [
            createTypeScriptImportResolver({ alwaysTryTypes: true }),
        ],
    },
};
