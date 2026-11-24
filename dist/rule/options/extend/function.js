import { isObject } from "../../../object/is/function.js";
function isPlainObject(value) {
    return isObject(value) && !Array.isArray(value);
}
export function extendRuleOptions(options, extra) {
    if (Object.keys(extra).length === 0) {
        return [...options];
    }
    const last = options.at(-1);
    if (isPlainObject(last)) {
        return [...options.slice(0, -1), { ...last, ...extra }];
    }
    return [...options, extra];
}
