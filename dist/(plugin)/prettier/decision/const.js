import { decisionConventionReasonStyle } from "../../../(decision)/convention/(reason)/index.js";
import { fileCode } from "../../../(file)/code/const.js";
import { pluginPrettierOption } from "../option/const.js";
export const pluginPrettierDecision = [
    {
        files: [...fileCode],
        kind: 'convention',
        options: [{ ...pluginPrettierOption }, { usePrettierrc: false }],
        rule: 'prettier/prettier',
        ...decisionConventionReasonStyle,
    },
];
