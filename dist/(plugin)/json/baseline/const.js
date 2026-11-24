import json from '@eslint/json';
import prettier from 'eslint-plugin-prettier';
import unicorn from 'eslint-plugin-unicorn';
import { fileJsonLock } from "../../../(file)/(json)/lock/const.js";
import { fileJsoncTool } from "../../../(file)/(jsonc)/tool/const.js";
import { fileJson } from "../../../(file)/json/const.js";
import { fileJson5 } from "../../../(file)/json5/const.js";
import { fileJsonc } from "../../../(file)/jsonc/const.js";
import { ensureEslintPlugin } from "../../../eslint/plugin/ensure/function.js";
import { pluginPrettierNamespace } from "../../prettier/namespace/const.js";
import { buildPluginUnicornMirror } from "../../unicorn/mirror/build/function.js";
import { pluginUnicornNamespace } from "../../unicorn/namespace/const.js";
import { pluginJsonNamespace } from "../namespace/const.js";
const plugins = {
    [pluginJsonNamespace]: ensureEslintPlugin(json),
    [pluginPrettierNamespace]: ensureEslintPlugin(prettier),
    [pluginUnicornNamespace]: ensureEslintPlugin(unicorn),
};
const ruleOwn = {
    'json/no-duplicate-keys': 'error',
    'json/no-empty-keys': 'error',
    'json/no-unsafe-values': 'error',
    'json/sort-keys': [
        'error',
        'asc',
        {
            allowLineSeparatedGroups: false,
            caseSensitive: true,
            minKeys: 2,
            natural: false,
        },
    ],
    'json/top-level-interop': 'error',
    'unicorn/comma-spacing': 'error',
    'unicorn/indent': 'error',
    'unicorn/key-name-casing': [
        'error',
        {
            camelCase: true,
            'kebab-case': false,
            PascalCase: false,
            SCREAMING_SNAKE_CASE: false,
            snake_case: false,
            ignore: [],
        },
    ],
    'unicorn/no-loss-of-precision': 'error',
};
function buildRule(language) {
    return { ...ruleOwn, ...buildPluginUnicornMirror({ language }) };
}
export const pluginJsonBaseline = [
    { ignores: [...fileJsonLock], name: 'taut/baseline/json/generated' },
    {
        files: [...fileJson],
        ignores: [...fileJsoncTool],
        language: 'json/json',
        name: 'taut/baseline/json',
        plugins,
        rules: buildRule('json/json'),
    },
    {
        files: [...fileJsonc],
        language: 'json/jsonc',
        languageOptions: { allowTrailingCommas: false },
        name: 'taut/baseline/jsonc',
        plugins,
        rules: buildRule('json/jsonc'),
    },
    {
        files: [...fileJson5],
        language: 'json/json5',
        name: 'taut/baseline/json5',
        plugins,
        rules: buildRule('json/json5'),
    },
];
