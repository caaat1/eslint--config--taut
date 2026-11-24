import plugin from '@stylistic/eslint-plugin';
import { fileCode } from "../../../(file)/code/const.js";
import { ensureEslintPlugin } from "../../../eslint/plugin/ensure/function.js";
import { pluginPrettierOption } from "../../prettier/option/const.js";
import { pluginStylisticNamespace } from "../namespace/const.js";
import { pluginStylisticPrettierRule } from "../prettier/rule/const.js";
const prefix = `${pluginStylisticNamespace}/`;
const withoutOption = [
    ...pluginStylisticPrettierRule,
    'exp-jsx-props-style',
    'jsx-shorthand-boolean',
    'jsx-shorthand-fragment',
];
const atStrictest = {
    'jsx-curly-brace-presence': [
        'error',
        { children: 'never', propElementValues: 'never', props: 'never' },
    ],
    'jsx-function-call-newline': ['error', 'multiline'],
    'jsx-pascal-case': [
        'error',
        {
            allowAllCaps: false,
            allowLeadingUnderscore: false,
            allowNamespace: false,
            ignore: [],
        },
    ],
    'jsx-self-closing-comp': ['error', { component: true, html: true }],
    'lines-around-comment': [
        'error',
        {
            afterBlockComment: true,
            afterHashbangComment: true,
            afterLineComment: true,
            allowArrayEnd: false,
            allowArrayStart: false,
            allowBlockEnd: false,
            allowBlockStart: false,
            allowClassEnd: false,
            allowClassStart: false,
            allowEnumEnd: false,
            allowEnumStart: false,
            allowInterfaceEnd: false,
            allowInterfaceStart: false,
            allowModuleEnd: false,
            allowModuleStart: false,
            allowObjectEnd: false,
            allowObjectStart: false,
            allowTypeEnd: false,
            allowTypeStart: false,
            applyDefaultIgnorePatterns: false,
            beforeBlockComment: true,
            beforeLineComment: true,
        },
    ],
    'max-len': [
        'error',
        {
            code: pluginPrettierOption.printWidth,
            comments: pluginPrettierOption.printWidth,
            ignoreComments: false,
            ignoreRegExpLiterals: false,
            ignoreStrings: false,
            ignoreTemplateLiterals: false,
            ignoreTrailingComments: false,
            ignoreUrls: false,
            tabWidth: pluginPrettierOption.tabWidth,
        },
    ],
    'multiline-comment-style': [
        'error',
        'separate-lines',
        { checkExclamation: true, checkJSDoc: true },
    ],
    'no-tabs': ['error', { allowIndentationTabs: false }],
    quotes: [
        'error',
        'single',
        {
            allowTemplateLiterals: 'never',
            avoidEscape: false,
            ignoreStringLiterals: false,
        },
    ],
};
export const pluginStylisticBaseline = {
    files: [...fileCode],
    name: 'taut/baseline/stylistic',
    plugins: { [pluginStylisticNamespace]: ensureEslintPlugin(plugin) },
    rules: {
        ...Object.fromEntries(withoutOption.map((rule) => [`${prefix}${rule}`, 'error'])),
        ...Object.fromEntries(Object.entries(atStrictest).map(([rule, entry]) => [
            `${prefix}${rule}`,
            entry,
        ])),
    },
};
