import { extendRuleEntry } from "../../../../rule/entry/extend/function.js";
import { pluginTypescriptEslintNamespace } from "../../namespace/const.js";
import { pluginTypescriptEslintReplacement } from "../const.js";
const prefix = `${pluginTypescriptEslintNamespace}/`;
function readCoreEntry(core, base) {
    for (const config of core.baseline) {
        const entry = config.rules?.[base];
        if (entry !== undefined) {
            return entry;
        }
    }
    const found = core.decision.find((decision) => decision.rule === base && 'options' in decision);
    if (found === undefined || !('options' in found)) {
        throw new Error(`${base}: in neither the core baseline nor its records`);
    }
    return ['error', ...found.options];
}
export function buildPluginTypescriptEslintReplacement(core) {
    const rules = {};
    for (const [name, { base, extra = {} }] of Object.entries(pluginTypescriptEslintReplacement)) {
        rules[base] = 'off';
        rules[`${prefix}${name}`] = extendRuleEntry(readCoreEntry(core, base), extra);
    }
    return rules;
}
