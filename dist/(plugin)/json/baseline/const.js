import { fileJsonLock } from "../../../(file)/(json)/lock/const.js";
import { fileJsoncTool } from "../../../(file)/(jsonc)/tool/const.js";
import { fileJson } from "../../../(file)/json/const.js";
import { fileJson5 } from "../../../(file)/json5/const.js";
import { fileJsonc } from "../../../(file)/jsonc/const.js";
import { buildPluginUnicornMirror } from "../../unicorn/mirror/build/function.js";
import { pluginJsonBaselinePlugin } from "./plugin/const.js";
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
            PascalCase: false,
            SCREAMING_SNAKE_CASE: false,
            camelCase: true,
            ignore: [],
            'kebab-case': false,
            snake_case: false,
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
        plugins: pluginJsonBaselinePlugin,
        rules: buildRule('json/json'),
    },
    {
        files: [...fileJsonc],
        language: 'json/jsonc',
        languageOptions: { allowTrailingCommas: false },
        name: 'taut/baseline/jsonc',
        plugins: pluginJsonBaselinePlugin,
        rules: buildRule('json/jsonc'),
    },
    {
        files: [...fileJson5],
        language: 'json/json5',
        name: 'taut/baseline/json5',
        plugins: pluginJsonBaselinePlugin,
        rules: buildRule('json/json5'),
    },
];
