import plugin from 'eslint-plugin-promise';
import { fileCode } from "../../../(file)/code/const.js";
import { ensureEslintPlugin } from "../../../eslint/plugin/ensure/function.js";
import { pluginPromiseNamespace } from "../namespace/const.js";
const prefix = `${pluginPromiseNamespace}/`;
const withoutOption = [
    'avoid-new',
    'no-multiple-resolved',
    'no-native',
    'no-nesting',
    'no-new-statics',
    'no-return-in-finally',
    'prefer-await-to-callbacks',
    'prefer-catch',
];
const atStrictest = {
    'always-return': [
        'error',
        { ignoreAssignmentVariable: [], ignoreLastCallback: false },
    ],
    'catch-or-return': [
        'error',
        {
            allowFinally: false,
            allowThen: false,
            allowThenStrict: false,
            terminationMethod: 'catch',
        },
    ],
    'no-callback-in-promise': ['error', { exceptions: [], timeoutsErr: true }],
    'no-promise-in-callback': ['error', { exemptDeclarations: false }],
    'no-return-wrap': ['error', { allowReject: false }],
    'prefer-await-to-then': ['error', { strict: true }],
    'spec-only': ['error', { allowedMethods: [] }],
    'valid-params': ['error', { exclude: [] }],
};
export const pluginPromiseBaseline = {
    files: [...fileCode],
    name: 'taut/baseline/promise',
    plugins: { [pluginPromiseNamespace]: ensureEslintPlugin(plugin) },
    rules: {
        ...Object.fromEntries(withoutOption.map((rule) => [`${prefix}${rule}`, 'error'])),
        ...Object.fromEntries(Object.entries(atStrictest).map(([rule, entry]) => [
            `${prefix}${rule}`,
            entry,
        ])),
    },
};
