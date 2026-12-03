import { decisionConventionReasonStyle } from "../../../../(decision)/convention/(reason)/index.js";
import { pluginPrettierOption } from "../../../prettier/option/const.js";
import { pluginJsonFile } from "../../file/const.js";
import { pluginJsonPrettierOverride } from "../../prettier/override/const.js";
export const pluginJsonDecisionConvention = [
    {
        files: [...pluginJsonFile],
        kind: 'convention',
        options: [{ form: 'NFC' }],
        rule: 'json/no-unnormalized-keys',
    },
    {
        files: [...pluginJsonFile],
        kind: 'convention',
        options: [
            { ...pluginPrettierOption, ...pluginJsonPrettierOverride.options },
            { usePrettierrc: false },
        ],
        rule: 'prettier/prettier',
        ...decisionConventionReasonStyle,
    },
];
