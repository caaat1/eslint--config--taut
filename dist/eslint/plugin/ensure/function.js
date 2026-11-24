import { isObject } from "../../../object/is/function.js";
function isEslintPlugin(value) {
    return isObject(value) && 'rules' in value && isObject(value.rules);
}
export function ensureEslintPlugin(value) {
    if (!isEslintPlugin(value)) {
        throw new TypeError('not an ESLint plugin: it has no rules object');
    }
    return value;
}
