import path from 'node:path';
import { ESLint } from 'eslint';
import { isObject } from "../../../object/is/function.js";
import { projectEslintFlag } from "../../eslint/flag/const.js";
import { projectDisableRule } from "../rule/const.js";
const plugin = 'taut-report';
const ruleId = `${plugin}/inline-disable`;
function isParsed(value) {
    return (isObject(value) &&
        'reason' in value &&
        typeof value.reason === 'string' &&
        'rule' in value &&
        Array.isArray(value.rule));
}
export async function listProjectDisable({ cwd, files, }) {
    const eslint = new ESLint({
        cwd,
        flags: [...projectEslintFlag],
        overrideConfig: [
            {
                plugins: {
                    [plugin]: { rules: { 'inline-disable': projectDisableRule } },
                },
                rules: { [ruleId]: 'error' },
            },
        ],
        ruleFilter: (rule) => rule.ruleId === ruleId,
    });
    const results = await eslint.lintFiles(files.map((file) => path.join(cwd, file)));
    return results.flatMap(({ filePath, messages }) => messages.flatMap(({ line, message, ruleId: from }) => {
        if (from !== ruleId) {
            return [];
        }
        const parsed = JSON.parse(message);
        if (!isParsed(parsed)) {
            return [];
        }
        return {
            file: path.relative(cwd, filePath).split(path.sep).join('/'),
            line,
            reason: parsed.reason,
            rule: parsed.rule,
        };
    }));
}
