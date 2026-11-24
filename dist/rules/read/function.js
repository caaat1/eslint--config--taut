import { isObject } from "../../object/is/function.js";
function isRulesRecord(value) {
    return isObject(value);
}
export async function readRules(eslint, file) {
    const config = await eslint.calculateConfigForFile(file);
    if (!isObject(config) || !('rules' in config)) {
        return {};
    }
    if (isRulesRecord(config.rules)) {
        return config.rules;
    }
    return {};
}
